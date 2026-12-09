<?php

namespace Tests\Feature;

use App\Models\Medicine;
use App\Models\Prescription;
use App\Models\User;
use Laravel\Sanctum\Sanctum;

class PharmacyTest extends ApiTestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        $this->asPharmacy();
    }

    private function asPharmacy(): void
    {
        Sanctum::actingAs(User::where('role', 'pharmacy')->firstOrFail());
    }

    private function prescription(int $daysAgo = 0): Prescription
    {
        $prescription = Prescription::create(['patient_id' => 3, 'doctor_id' => 1, 'issued_at' => now()->subDays($daysAgo)]);
        $prescription->items()->create(['name' => 'دواء أول', 'dose' => 'مرتين', 'qty' => 10]);
        $prescription->items()->create(['name' => 'دواء آخر', 'qty' => 2]);

        return $prescription->load('items');
    }

    private function quantities(Prescription $p, int ...$qty): array
    {
        return ['items' => $p->items->values()->map(fn ($item, $i) => ['id' => $item->id, 'qty' => $qty[$i], 'price' => 1500])->all()];
    }

    public function test_only_the_pharmacy_gets_in_and_sees_no_diagnosis(): void
    {
        $response = $this->getJson('/api/pharmacy/prescriptions?perPage=100')->assertOk();
        $this->assertStringNotContainsString('diagnosis', $response->getContent());
        $this->assertSame(Prescription::count(), array_sum($response->json('data.stats')));

        Sanctum::actingAs(User::where('role', 'doctor')->firstOrFail());
        $this->getJson('/api/pharmacy/prescriptions')->assertForbidden();
        $this->demoAccount();
        $this->getJson('/api/pharmacy/prescriptions')->assertForbidden();
    }

    public function test_dispensing_happens_once_with_valid_quantities(): void
    {
        $p = $this->prescription();
        $url = "/api/pharmacy/prescriptions/{$p->id}/dispense";

        $this->postJson($url, ['items' => [['id' => $p->items[0]->id, 'qty' => 1]]])->assertUnprocessable();
        $this->postJson($url, $this->quantities($p, 11, 1))->assertUnprocessable();
        $this->postJson($url, $this->quantities($p, 0, 0))->assertUnprocessable();
        $this->postJson($url, $this->quantities($p, -1, 1))->assertUnprocessable();
        $this->assertNull($p->fresh()->dispensed_at);

        $this->postJson($url, $this->quantities($p, 10, 0))->assertOk()->assertJsonPath('data.status', 'partial');
        $this->postJson($url, $this->quantities($p, 0, 0) + ['close' => true])->assertUnprocessable();
        $this->postJson($url, ['items' => [['id' => $p->items[1]->id, 'qty' => 0]], 'close' => true])->assertUnprocessable();
        $this->assertSame('partial', $p->fresh()->load('items')->status());
        $this->postJson($url, ['items' => [['id' => $p->items[1]->id, 'qty' => 0]]])->assertUnprocessable();
        $this->assertSame('ready', $this->prescription()->status());

        $p2 = $this->prescription();
        $url2 = "/api/pharmacy/prescriptions/{$p2->id}/dispense";
        $this->postJson($url2, $this->quantities($p2, 10, 0) + ['close' => true])->assertOk()
            ->assertJsonPath('data.status', 'dispensed')
            ->assertJsonPath('data.items.0.dispensedQty', 10)
            ->assertJsonPath('data.items.1.dispensedQty', 0)
            ->assertJsonPath('data.dispensedBy', User::where('role', 'pharmacy')->value('name'));
        $this->postJson($url2, $this->quantities($p2, 1, 1))->assertUnprocessable();

        $this->demoAccount();
        $seen = collect($this->getJson('/api/patient/file/3')->json('data.prescriptions'))->firstWhere('id', $p2->id);
        $this->assertNotNull($seen['dispensedAt']);
    }

    public function test_sales_are_priced_and_only_accountant_and_manager_see_the_accounts(): void
    {
        $p = $this->prescription();
        $url = "/api/pharmacy/prescriptions/{$p->id}/dispense";

        $this->postJson($url, ['items' => [['id' => $p->items[0]->id, 'qty' => 2], ['id' => $p->items[1]->id, 'qty' => 0]]])->assertUnprocessable();
        $this->postJson($url, ['items' => [['id' => $p->items[0]->id, 'qty' => 2, 'price' => 2500], ['id' => $p->items[1]->id, 'qty' => 0]], 'close' => true])->assertOk()
            ->assertJsonPath('data.total', 5000)
            ->assertJsonPath('data.items.0.lineTotal', 5000)
            ->assertJsonPath('data.items.1.unitPrice', null);

        $this->getJson('/api/pharmacy-accounts')->assertForbidden();

        Sanctum::actingAs(User::where('role', 'accountant')->firstOrFail());
        $accounts = $this->getJson('/api/pharmacy-accounts')->assertOk()->json('data');
        $mine = collect($accounts['items'])->firstWhere('prescriptionId', $p->id);
        $this->assertSame([5000, 'دواء أول'], [$mine['total'], $mine['items'][0]['name']]);
        $this->assertGreaterThanOrEqual(5000, $accounts['stats']['sales']);
        $this->assertLessThanOrEqual($accounts['stats']['sales'], array_sum(array_column($accounts['items'], 'total')));

        Sanctum::actingAs(User::where('role', 'admin')->firstOrFail());
        $this->getJson('/api/pharmacy-accounts?month=2026-12')->assertOk();
        $this->getJson('/api/pharmacy-accounts?month=nope')->assertUnprocessable();
    }

    public function test_a_prescription_can_be_dispensed_in_batches_at_their_own_prices(): void
    {
        $p = $this->prescription();
        $url = "/api/pharmacy/prescriptions/{$p->id}/dispense";
        [$a, $b] = [$p->items[0]->id, $p->items[1]->id];

        $this->postJson($url, ['items' => [['id' => $a, 'qty' => 4, 'price' => 1000], ['id' => $b, 'qty' => 0]]])->assertOk()
            ->assertJsonPath('data.status', 'partial')
            ->assertJsonPath('data.items.0.remaining', 6)
            ->assertJsonPath('data.total', 4000);

        $this->postJson($url, ['items' => [['id' => $a, 'qty' => 7, 'price' => 1000], ['id' => $b, 'qty' => 0]]])->assertUnprocessable();
        $this->postJson($url, ['items' => [['id' => $a, 'qty' => 6, 'price' => 1200]]])->assertUnprocessable();

        $this->postJson($url, ['items' => [['id' => $a, 'qty' => 6, 'price' => 1200], ['id' => $b, 'qty' => 0]]])->assertOk()
            ->assertJsonPath('data.status', 'partial')
            ->assertJsonPath('data.items.0.dispensedQty', 10)
            ->assertJsonPath('data.items.0.lineTotal', 4000 + 7200)
            ->assertJsonPath('data.total', 11200);

        $this->postJson($url, ['items' => [['id' => $b, 'qty' => 2, 'price' => 500]]])->assertOk()
            ->assertJsonPath('data.status', 'dispensed')
            ->assertJsonPath('data.total', 12200);
        $this->assertCount(3, $this->getJson("/api/pharmacy/prescriptions/{$p->id}")->json('data.dispenses'));

        Sanctum::actingAs(User::where('role', 'accountant')->firstOrFail());
        $sales = collect($this->getJson('/api/pharmacy-accounts?perPage=100')->json('data.items'))->where('prescriptionId', $p->id);
        $this->assertSame([1000, 4000, 7200], $sales->pluck('total')->sort()->values()->all());
    }

    public function test_the_last_batch_can_be_reverted_with_a_reason_and_stock_returns(): void
    {
        $p = $this->prescription();
        $p->items()->update(['medicine_id' => 4]);
        $url = "/api/pharmacy/prescriptions/{$p->id}";
        [$a, $b] = [$p->items[0]->id, $p->items[1]->id];

        $this->postJson("$url/dispense", ['items' => [['id' => $a, 'qty' => 4, 'price' => 1000], ['id' => $b, 'qty' => 0]]])->assertOk();
        $this->postJson("$url/dispense", ['items' => [['id' => $a, 'qty' => 6, 'price' => 1200], ['id' => $b, 'qty' => 2, 'price' => 500]]])->assertOk()
            ->assertJsonPath('data.status', 'dispensed');
        $this->assertSame(300 - 12, Medicine::findOrFail(4)->stock);

        [$first, $last] = collect($this->getJson($url)->json('data.dispenses'))->all();
        $this->assertSame([false, true], [$first['canRevert'], $last['canRevert']]);

        $this->postJson("$url/dispenses/{$last['id']}/revert", [])->assertUnprocessable();
        $this->postJson("$url/dispenses/{$first['id']}/revert", ['reason' => 'خطأ بالكمية'])->assertUnprocessable();

        $this->postJson("$url/dispenses/{$last['id']}/revert", ['reason' => 'خطأ بالسعر'])->assertOk()
            ->assertJsonPath('data.status', 'partial')
            ->assertJsonPath('data.total', 4000)
            ->assertJsonPath('data.items.0.dispensedQty', 4)
            ->assertJsonPath('data.items.0.unitPrice', 1000)
            ->assertJsonPath('data.items.1.dispensedQty', 0);
        $this->assertSame(300 - 4, Medicine::findOrFail(4)->stock);
        $this->assertDatabaseHas('audit_logs', ['action' => 'update']);

        $this->postJson("$url/dispense", ['items' => [['id' => $a, 'qty' => 6, 'price' => 1100], ['id' => $b, 'qty' => 2, 'price' => 500]]])->assertOk()
            ->assertJsonPath('data.status', 'dispensed')
            ->assertJsonPath('data.total', 4000 + 6600 + 1000);

        $old = $this->prescription();
        $this->postJson("/api/pharmacy/prescriptions/{$old->id}/dispense", $this->quantities($old, 1, 1))->assertOk();
        $batch = $old->dispenses()->first();
        $batch->update(['dispensed_at' => now()->subMonth()]);
        $this->postJson("/api/pharmacy/prescriptions/{$old->id}/dispenses/{$batch->id}/revert", ['reason' => 'خطأ'])->assertUnprocessable();

        Sanctum::actingAs(User::where('role', 'accountant')->firstOrFail());
        $this->postJson("$url/dispenses/{$last['id']}/revert", ['reason' => 'خطأ'])->assertForbidden();
    }

    public function test_expiry_follows_the_policy(): void
    {
        $lastDay = $this->prescription(30);
        $expired = $this->prescription(31);

        $this->getJson("/api/pharmacy/prescriptions/{$lastDay->id}")->assertJsonPath('data.status', 'ready');
        $this->getJson("/api/pharmacy/prescriptions/{$expired->id}")->assertJsonPath('data.status', 'expired');
        $this->postJson("/api/pharmacy/prescriptions/{$expired->id}/dispense", $this->quantities($expired, 1, 1))->assertUnprocessable();

        $ids = fn (string $status) => array_column($this->getJson("/api/pharmacy/prescriptions?status=$status&perPage=100")->json('data.items'), 'id');
        $this->assertContains($lastDay->id, $ids('ready'));
        $this->assertNotContains($expired->id, $ids('ready'));
        $this->assertContains($expired->id, $ids('expired'));

        $this->getJson('/api/pharmacy/prescriptions?search='.$expired->id)->assertJsonPath('data.items.0.id', $expired->id);
    }
}
