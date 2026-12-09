<?php

namespace Tests\Feature;

use App\Models\Medicine;
use App\Models\Patient;
use App\Models\Prescription;
use App\Models\User;
use App\Models\Visit;
use Laravel\Sanctum\Sanctum;

class MedicineTest extends ApiTestCase
{
    private function as(string $role): void
    {
        Sanctum::actingAs(User::where('role', $role)->where('is_active', true)->firstOrFail());
    }

    public function test_pharmacy_manages_the_catalog_and_others_cannot(): void
    {
        $this->as('pharmacy');
        $body = ['name' => 'دواء جديد', 'unitPrice' => 1200, 'stock' => 50, 'expiresAt' => '2027-06-30'];

        $id = $this->postJson('/api/pharmacy/medicines', $body)->assertCreated()->assertJsonPath('data.status', 'ok')->json('data.id');
        $this->postJson('/api/pharmacy/medicines', $body)->assertUnprocessable();
        $this->postJson('/api/pharmacy/medicines', ['name' => 'س'] + $body)->assertUnprocessable();
        $this->putJson("/api/pharmacy/medicines/$id", ['stock' => 5, 'unitPrice' => 1300] + $body)->assertOk()->assertJsonPath('data.status', 'low');
        $this->putJson("/api/pharmacy/medicines/$id", ['expiresAt' => '2026-01-01'] + $body)->assertOk()->assertJsonPath('data.status', 'expired');

        $list = $this->getJson('/api/pharmacy/medicines?status=expired')->assertOk()->json('data');
        $this->assertContains($id, array_column($list['items'], 'id'));
        $this->assertGreaterThanOrEqual(1, $list['stats']['expired']);

        $this->as('doctor');
        $this->postJson('/api/pharmacy/medicines', ['name' => 'آخر'] + $body)->assertForbidden();
        $this->as('reception');
        $this->getJson('/api/doctor/medicines')->assertForbidden();
    }

    public function test_doctor_only_sees_drugs_that_are_really_available(): void
    {
        Medicine::whereKey(1)->update(['stock' => 0]);
        Medicine::whereKey(2)->update(['expires_at' => '2026-12-01']);
        Medicine::whereKey(3)->update(['is_active' => false]);

        $this->as('doctor');
        $ids = array_column($this->getJson('/api/doctor/medicines')->assertOk()->json('data'), 'id');

        $this->assertNotContains(1, $ids);
        $this->assertNotContains(2, $ids);
        $this->assertNotContains(3, $ids);
        $this->assertContains(4, $ids);

        Visit::create(['patient_id' => 3, 'doctor_id' => 1, 'date' => '2026-12-01', 'diagnosis' => 'x']);
        $this->postJson('/api/doctor/patients/3/prescriptions', ['items' => [['medicineId' => 1, 'qty' => 1]]])->assertUnprocessable();
        $this->postJson('/api/doctor/patients/3/prescriptions', ['items' => [['medicineId' => 4, 'qty' => 1]]])->assertOk();
    }

    public function test_dispensing_takes_price_from_the_catalog_and_reduces_stock(): void
    {
        $patient = Patient::findOrFail(3);
        Visit::create(['patient_id' => $patient->id, 'doctor_id' => 1, 'date' => '2026-12-01', 'diagnosis' => 'x']);
        $this->as('doctor');
        $id = $this->postJson("/api/doctor/patients/{$patient->id}/prescriptions", ['items' => [['medicineId' => 4, 'qty' => 5], ['medicineId' => 10, 'qty' => 10]]])->json('data.id');

        $this->as('pharmacy');
        $items = Prescription::with('items')->findOrFail($id)->items;
        $url = "/api/pharmacy/prescriptions/$id/dispense";

        $this->postJson($url, ['items' => [['id' => $items[0]->id, 'qty' => 5], ['id' => $items[1]->id, 'qty' => 10]]])->assertUnprocessable();
        $this->assertSame(300, Medicine::findOrFail(4)->stock);

        $this->postJson($url, ['items' => [['id' => $items[0]->id, 'qty' => 5], ['id' => $items[1]->id, 'qty' => 6]]])->assertOk()
            ->assertJsonPath('data.items.0.unitPrice', 400)
            ->assertJsonPath('data.items.1.unitPrice', 350)
            ->assertJsonPath('data.total', 5 * 400 + 6 * 350);
        $this->assertSame([295, 0], [Medicine::findOrFail(4)->stock, Medicine::findOrFail(10)->stock]);
    }

    public function test_an_expired_drug_cannot_be_dispensed(): void
    {
        Visit::create(['patient_id' => 3, 'doctor_id' => 1, 'date' => '2026-12-01', 'diagnosis' => 'x']);
        $this->as('doctor');
        $id = $this->postJson('/api/doctor/patients/3/prescriptions', ['items' => [['medicineId' => 4, 'qty' => 1]]])->json('data.id');

        Medicine::whereKey(4)->update(['expires_at' => '2026-12-06']);
        $this->as('pharmacy');
        $item = Prescription::with('items')->findOrFail($id)->items[0];
        $this->postJson("/api/pharmacy/prescriptions/$id/dispense", ['items' => [['id' => $item->id, 'qty' => 1]]])->assertUnprocessable();
        $this->assertSame(300, Medicine::findOrFail(4)->stock);
    }
}
