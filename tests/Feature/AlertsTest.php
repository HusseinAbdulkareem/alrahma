<?php

namespace Tests\Feature;

use App\Models\Account;
use App\Models\Appointment;
use App\Models\Medicine;
use App\Models\Prescription;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Support\Facades\Artisan;
use Laravel\Sanctum\Sanctum;

class AlertsTest extends ApiTestCase
{
    private function as(string $role): User
    {
        $user = User::where('role', $role)->where('is_active', true)->firstOrFail();
        Sanctum::actingAs($user);

        return $user;
    }

    private function dispense(int $medicineId, int $qty): void
    {
        $this->as('pharmacy');
        $p = Prescription::create(['patient_id' => 3, 'doctor_id' => 1, 'issued_at' => now()]);
        $item = $p->items()->create(['name' => 'دواء', 'qty' => $qty, 'medicine_id' => $medicineId]);
        $this->postJson("/api/pharmacy/prescriptions/{$p->id}/dispense", ['items' => [['id' => $item->id, 'qty' => $qty]]])->assertOk();
    }

    private function kinds(User|Account $who): array
    {
        return $who->notifications()->pluck('data')->map(fn ($d) => $d['kind'])->all();
    }

    private function remindersFor(Appointment $a): int
    {
        return Account::where('phone', '07903334455')->firstOrFail()->notifications->filter(
            fn ($n) => $n->data['kind'] === 'appointmentReminder' && $n->data['params']['appointmentId'] === $a->id
        )->count();
    }

    private function appointmentAt(string $time): Appointment
    {
        $this->freeToBook();

        return Appointment::create([
            'patient_id' => 3, 'doctor_id' => 1, 'date' => '2026-12-07', 'time' => $time, 'visit_type' => 'new', 'status' => 'booked',
        ]);
    }

    public function test_pharmacy_sales_appear_in_revenue_and_the_manager_home(): void
    {
        $this->dispense(4, 5);

        $this->as('accountant');
        $revenue = $this->getJson('/api/accountant/revenue?period=7')->assertOk()->json('data');
        $this->assertSame(5 * 400, $revenue['pharmacy']);
        $this->assertSame(5 * 400, collect($revenue['series'])->firstWhere('date', '2026-12-07')['pharmacy']);

        $this->as('admin');
        $this->getJson('/api/admin/home')->assertOk()->assertJsonPath('data.stats.pharmacy', 2000);
    }

    public function test_the_pharmacy_is_alerted_when_a_drug_gets_low_or_runs_out(): void
    {
        $pharmacy = $this->as('pharmacy');
        Medicine::whereKey(4)->update(['stock' => 12]);

        $this->dispense(4, 1);
        $this->assertNotContains('medicineLow', $this->kinds($pharmacy));

        $this->dispense(4, 2);
        $this->assertSame(['medicineLow'], $this->kinds($pharmacy));

        $this->dispense(4, 1);
        $this->assertSame(['medicineLow'], $this->kinds($pharmacy));

        Medicine::whereKey(4)->update(['stock' => 3]);
        $this->dispense(4, 3);
        $this->assertEqualsCanonicalizing(['medicineLow', 'medicineOut'], $this->kinds($pharmacy));
    }

    public function test_the_daily_digest_counts_low_expiring_and_expired_drugs(): void
    {
        $pharmacy = $this->as('pharmacy');
        Medicine::whereKey(1)->update(['stock' => 0]);
        Medicine::whereKey(2)->update(['expires_at' => '2026-12-20']);
        Medicine::whereKey(3)->update(['expires_at' => '2026-12-01']);

        Artisan::call('clinic:medicine-alerts');

        $note = $pharmacy->notifications()->firstOrFail();
        $this->assertSame('medicineDigest', $note->data['kind']);
        $this->assertSame([2, 1, 1], [$note->data['params']['low'], $note->data['params']['expiring'], $note->data['params']['expired']]);
    }

    public function test_no_digest_when_everything_is_fine(): void
    {
        $pharmacy = $this->as('pharmacy');
        Medicine::query()->update(['stock' => 100]);
        Medicine::whereKey(10)->update(['stock' => 100]);

        Artisan::call('clinic:medicine-alerts');

        $this->assertSame([], $this->kinds($pharmacy));
    }

    public function test_patients_are_reminded_once_before_their_appointment(): void
    {
        $soon = $this->appointmentAt('08:50');

        Artisan::call('clinic:send-reminders');
        $this->assertSame(1, $this->remindersFor($soon));
        $this->assertNotNull($soon->fresh()->reminded_at);

        Artisan::call('clinic:send-reminders');
        $this->assertSame(1, $this->remindersFor($soon));
    }

    public function test_far_past_or_disabled_appointments_are_not_reminded(): void
    {
        $far = $this->appointmentAt('15:10');

        Artisan::call('clinic:send-reminders');
        $this->assertSame(0, $this->remindersFor($far));
        $this->assertNull($far->fresh()->reminded_at);

        $far->update(['time' => '07:10']);
        Artisan::call('clinic:send-reminders');
        $this->assertSame(0, $this->remindersFor($far));

        $far->update(['time' => '08:40']);
        Setting::updateOrCreate(['key' => 'reminderHours'], ['value' => 0]);
        Artisan::call('clinic:send-reminders');
        $this->assertSame(0, $this->remindersFor($far));
    }

    public function test_rescheduling_resets_the_reminder(): void
    {
        $soon = $this->appointmentAt('08:50');
        $soon->update(['reminded_at' => now()]);

        $this->as('reception');
        $this->patchJson("/api/reception/appointments/{$soon->id}", ['date' => '2026-12-08', 'time' => '10:00'])->assertOk();

        $this->assertNull($soon->fresh()->reminded_at);
    }

    public function test_the_manager_can_set_the_reminder_time(): void
    {
        $this->as('admin');
        $this->putJson('/api/admin/settings', ['reminderHours' => 5])->assertOk()->assertJsonPath('data.reminderHours', 5);
        $this->putJson('/api/admin/settings', ['reminderHours' => 49])->assertUnprocessable();
        $this->putJson('/api/admin/settings', ['reminderHours' => -1])->assertUnprocessable();
    }
}
