<?php

namespace Tests\Feature;

use App\Enums\VisitType;
use App\Exceptions\ClinicException;
use App\Models\Appointment;
use App\Models\Doctor;
use App\Models\Patient;
use App\Models\Payment;
use App\Models\User;
use App\Models\Visit;
use App\Services\BookingService;
use Carbon\Carbon;
use Laravel\Sanctum\Sanctum;

class DailyRulesTest extends ApiTestCase
{
    private function actAs(string $role): void
    {
        Sanctum::actingAs(User::where('role', $role)->where('is_active', true)->firstOrFail());
    }

    private function patient(string $name = 'مراجع القواعد'): Patient
    {
        return Patient::create(['name' => $name, 'phone' => '07507778888', 'gender' => 'male', 'birth_date' => '1991-02-03']);
    }

    private function today(Patient $patient, string $time = '16:00'): int
    {
        $this->actAs('reception');

        return $this->postJson('/api/reception/appointments', [
            'patientId' => $patient->id, 'doctorId' => 1, 'visitType' => 'new', 'date' => '2026-12-07', 'time' => $time,
        ])->assertCreated()->json('data.id');
    }

    private function stateOf(int $id): string
    {
        return Appointment::with('ticket')->findOrFail($id)->displayStatus();
    }

    public function test_one_upcoming_appointment_per_doctor_from_the_website(): void
    {
        $this->freeToBook();
        $this->demoAccount();
        $days = $this->getJson('/api/patient/doctors/1/availability?patientId=3')->json('data.days');
        $book = fn (int $day, string $payMode = 'clinic') => $this->postJson('/api/patient/appointments', [
            'patientId' => 3, 'doctorId' => 1, 'payMode' => $payMode, 'date' => $days[$day]['date'], 'time' => $days[$day]['slots'][0],
        ]);

        $book(0, 'online')->assertCreated();
        $id = $book(1)->assertCreated()->json('data.id');

        $book(2)->assertUnprocessable();
        $book(2, 'online')->assertUnprocessable();

        $this->deleteJson("/api/patient/appointments/$id")->assertOk();
        $book(2)->assertCreated();
    }

    public function test_no_show_restriction_ends_after_the_period(): void
    {
        $patient = $this->patient();
        $patient->addNoShow();
        $patient->addNoShow();
        $patient->addNoShow();
        $this->assertSame(3, $patient->noShows());

        Carbon::setTestNow(now()->addDays(31));
        $this->assertSame(0, $patient->noShows());
        $patient->addNoShow();
        $this->assertSame(1, $patient->fresh()->noShows());
    }

    public function test_reception_can_undo_arrival_and_no_show(): void
    {
        $patient = $this->patient();
        $id = $this->today($patient);
        $this->postJson("/api/reception/queue/$id/undo")->assertUnprocessable();

        $this->postJson("/api/reception/queue/$id/check-in")->assertOk();
        $this->postJson("/api/reception/queue/$id/undo")->assertOk();
        $this->assertSame('booked', $this->stateOf($id));

        $this->postJson("/api/reception/queue/$id/no-show")->assertOk();
        $this->assertSame(1, $patient->fresh()->noShows());
        $this->postJson("/api/reception/queue/$id/undo")->assertOk();
        $this->assertSame([0, 'booked'], [$patient->fresh()->noShows(), $this->stateOf($id)]);

        $this->postJson("/api/reception/queue/$id/check-in")->assertOk();
        Appointment::findOrFail($id)->ticket->update(['status' => 'inConsult']);
        $this->postJson("/api/reception/queue/$id/undo")->assertUnprocessable();
    }

    public function test_undoing_a_walk_in_cancels_it(): void
    {
        $patient = $this->patient();
        $this->actAs('reception');
        $id = $this->postJson('/api/reception/queue/walk-in', ['patientId' => $patient->id, 'doctorId' => 1])
            ->assertCreated()->json('data.appointmentId');

        $this->postJson("/api/reception/queue/$id/undo")->assertOk();
        $this->assertSame('cancelled', $this->stateOf($id));
        $this->assertNotContains($id, array_column($this->getJson('/api/reception/queue')->json('data.rows'), 'appointmentId'));
    }

    public function test_past_days_get_closed(): void
    {
        $absent = $this->patient();
        $waited = $this->patient('مراجع انتظر');
        $missed = $this->today($absent);
        $unseen = $this->today($waited, '16:30');
        $this->postJson("/api/reception/queue/$unseen/check-in")->assertOk();
        Appointment::findOrFail($unseen)->invoice->payments()->create([
            'kind' => 'payment', 'amount' => 5000, 'paid_at' => now(), 'by_name' => 'اختبار',
        ]);
        $payments = Payment::count();

        Carbon::setTestNow('2026-12-08 08:00:00');
        $this->actAs('accountant');
        $refunds = $this->getJson('/api/accountant/refunds-due')->assertOk()->json('data');

        $this->assertSame(['noShow', 'cancelled'], [$this->stateOf($missed), $this->stateOf($unseen)]);
        $this->assertSame(0, $absent->fresh()->noShows());
        $this->assertContains('مراجع انتظر', array_column($refunds, 'patient'));
        $this->assertSame($payments, Payment::count());
    }

    public function test_a_consultation_left_open_stays_with_the_doctor(): void
    {
        $doctor = Doctor::findOrFail(1);
        $patient = $this->patient();
        $id = app(BookingService::class)->walkIn($patient, $doctor)->id;
        Appointment::findOrFail($id)->ticket->update(['status' => 'inConsult']);

        Carbon::setTestNow('2026-12-16 08:00:00');
        Sanctum::actingAs(User::findOrFail($doctor->user_id));
        $row = collect($this->getJson('/api/doctor/queue')->assertOk()->json('data.rows'))->firstWhere('appointmentId', $id);
        $this->assertSame(['inConsult', true, '2026-12-07'], [$row['status'], $row['carriedOver'], $row['date']]);

        $this->postJson("/api/doctor/queue/$id/finish", ['diagnosis' => 'تشخيص متأخر'])->assertCreated();
        $this->assertSame('2026-12-07', Visit::where('patient_id', $patient->id)->firstOrFail()->date->format('Y-m-d'));
    }

    public function test_a_patient_cannot_be_booked_with_two_doctors_at_the_same_time(): void
    {
        $patient = $this->patient();
        $booking = app(BookingService::class);
        $first = $booking->bookAtDesk($patient, Doctor::findOrFail(1), '2026-12-16', '09:00', VisitType::New);

        foreach (['09:00', '09:20'] as $time) {
            try {
                $booking->bookAtDesk($patient, Doctor::findOrFail(2), '2026-12-16', $time, VisitType::New);
                $this->fail("$time should clash");
            } catch (ClinicException $e) {
                $this->assertSame(__('clinic.patientBusy'), $e->getMessage());
            }
        }
        $this->assertNotNull($booking->bookAtDesk($patient, Doctor::findOrFail(2), '2026-12-16', '09:40', VisitType::New));

        $this->expectException(ClinicException::class);
        $booking->reschedule($first, '2026-12-16', '09:30');
    }
}
