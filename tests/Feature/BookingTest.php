<?php

namespace Tests\Feature;

use App\Models\Appointment;
use App\Models\Patient;
use Carbon\Carbon;

class BookingTest extends ApiTestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        $this->freeToBook();
    }

    private function firstSlot(int $patientId): array
    {
        $day = $this->getJson("/api/patient/doctors/1/availability?patientId=$patientId")->assertOk()->json('data.days.0');

        return ['date' => $day['date'], 'time' => $day['slots'][0]];
    }

    public function test_book_move_and_cancel(): void
    {
        $this->demoAccount();
        $slot = $this->firstSlot(3);

        $held = $this->postJson('/api/patient/appointments', ['patientId' => 3, 'doctorId' => 1, 'payMode' => 'online'] + $slot)
            ->assertCreated()->assertJsonPath('data.paid', 0)->assertJsonPath('data.status', 'pendingPayment')->json('data');
        $this->payAt($held['paymentUrl'])->assertRedirect();
        $id = $held['id'];
        $paid = collect($this->getJson('/api/patient/appointments')->json('data'))->firstWhere('id', $id);
        $this->assertSame(['booked', 5000], [$paid['status'], $paid['paid']]);

        $this->postJson('/api/patient/appointments', ['patientId' => 4, 'doctorId' => 1, 'payMode' => 'clinic'] + $slot)
            ->assertUnprocessable();

        $days = $this->getJson('/api/patient/doctors/1/availability?patientId=3')->json('data.days');
        $next = end($days);
        $this->patchJson("/api/patient/appointments/$id", ['date' => $next['date'], 'time' => $next['slots'][0]])
            ->assertOk()->assertJsonPath('data.id', $id)->assertJsonPath('data.paid', 5000);

        $this->deleteJson("/api/patient/appointments/$id")->assertOk()->assertJsonPath('data.status', 'cancelled');
        $this->deleteJson("/api/patient/appointments/$id")->assertUnprocessable();
    }

    public function test_times_outside_the_rules_are_rejected(): void
    {
        $this->demoAccount();
        $base = ['patientId' => 3, 'doctorId' => 1, 'payMode' => 'clinic'];

        foreach ([['2026-12-01', '09:00'], ['2027-03-01', '09:00'], ['2026-12-08', '09:07'], ['2026-12-10', '09:00']] as [$date, $time]) {
            $this->postJson('/api/patient/appointments', $base + compact('date', 'time'))->assertUnprocessable();
        }
    }

    public function test_cannot_cancel_close_to_the_appointment(): void
    {
        $this->demoAccount();
        $slot = $this->firstSlot(3);
        $id = $this->postJson('/api/patient/appointments', ['patientId' => 3, 'doctorId' => 1, 'payMode' => 'clinic'] + $slot)->json('data.id');

        Carbon::setTestNow(Appointment::findOrFail($id)->startsAt()->subHour()->toDateTimeString());

        $this->deleteJson("/api/patient/appointments/$id")->assertUnprocessable();
    }

    public function test_repeated_no_show_must_pay_online(): void
    {
        $this->demoAccount();
        Patient::whereKey(3)->update(['no_show_count' => 3]);
        $body = ['patientId' => 3, 'doctorId' => 1] + $this->firstSlot(3);

        $this->postJson('/api/patient/appointments', $body + ['payMode' => 'clinic'])->assertUnprocessable();

        $url = $this->postJson('/api/patient/appointments', $body + ['payMode' => 'online'])->assertCreated()->json('data.paymentUrl');
        $this->payAt($url);
        $this->get($url)->assertSee('تم الدفع وتأكد الحجز');

        config(['clinic.fake_payment' => false]);
        $this->postJson('/api/patient/appointments', $body + ['payMode' => 'online'])->assertUnprocessable();
    }

    public function test_another_accounts_data_is_hidden(): void
    {
        $this->demoAccount();
        $foreign = Appointment::whereNotIn('patient_id', [3, 4, 5])->firstOrFail();
        $slot = $this->firstSlot(3);

        $this->getJson('/api/patient/file/6')->assertNotFound();
        $this->getJson('/api/patient/file/abc')->assertNotFound();
        $this->deleteJson("/api/patient/appointments/{$foreign->id}")->assertNotFound();
        $this->deleteJson('/api/patient/family/6')->assertNotFound();
        $this->postJson('/api/patient/appointments', ['patientId' => 6, 'doctorId' => 1, 'payMode' => 'clinic'] + $slot)->assertNotFound();

        $ids = collect($this->getJson('/api/patient/appointments')->assertOk()->json('data'))->pluck('patientId')->unique();
        $this->assertEmpty($ids->diff([3, 4, 5]));
    }
}
