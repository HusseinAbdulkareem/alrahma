<?php

namespace Tests\Feature;

use App\Models\Account;
use App\Models\Appointment;
use App\Models\Patient;
use App\Models\User;
use Carbon\Carbon;
use Laravel\Sanctum\Sanctum;

class ReceptionTest extends ApiTestCase
{
    private const SATURDAY = '2026-12-12';

    protected function setUp(): void
    {
        parent::setUp();
        Sanctum::actingAs(User::where('role', 'reception')->where('is_active', true)->firstOrFail());
    }

    private function newPatient(string $name = 'مراجع الاستقبال'): Patient
    {
        return Patient::create(['name' => $name, 'phone' => '07501234567', 'gender' => 'male', 'birth_date' => '1990-01-01']);
    }

    private function freeSlot(string $date = self::SATURDAY, int $skip = 0): string
    {
        $slots = $this->getJson("/api/reception/doctors/1/slots?date=$date&visitType=new")->assertOk()->json('data.slots');

        return collect($slots)->where('taken', false)->values()[$skip]['time'];
    }

    private function book(Patient $patient, string $date = self::SATURDAY, int $skip = 0): int
    {
        return $this->postJson('/api/reception/appointments', [
            'patientId' => $patient->id, 'doctorId' => 1, 'visitType' => 'new',
            'date' => $date, 'time' => $this->freeSlot($date, $skip),
        ])->assertCreated()->json('data.id');
    }

    private function row(int $appointmentId): ?array
    {
        return collect($this->getJson('/api/reception/queue')->assertOk()->json('data.rows'))
            ->firstWhere('appointmentId', $appointmentId);
    }

    public function test_upcoming_list_hides_past_appointments(): void
    {
        $all = $this->getJson('/api/reception/appointments?perPage=100')->assertOk()->json('data.items');
        $upcoming = $this->getJson('/api/reception/appointments?upcoming=1&perPage=100')->assertOk()->json('data.items');

        $this->assertTrue(collect($upcoming)->every(fn ($a) => $a['date'] >= '2026-12-07' || $a['status'] === 'needsRebook'));
        $this->assertLessThanOrEqual(count($all), count($upcoming));
    }

    public function test_only_an_active_receptionist_gets_in(): void
    {
        foreach (['admin', 'doctor', 'accountant', 'lab', 'pharmacy'] as $role) {
            Sanctum::actingAs(User::where('role', $role)->firstOrFail());
            $this->getJson('/api/reception/queue')->assertForbidden();
        }

        Sanctum::actingAs(Account::firstOrFail());
        $this->getJson('/api/reception/patients')->assertForbidden();

        $user = User::where('role', 'reception')->firstOrFail();
        $user->update(['is_active' => false]);
        Sanctum::actingAs($user);
        $this->getJson('/api/reception/queue')->assertForbidden();
    }

    public function test_check_in_and_no_show(): void
    {
        $first = $this->book($this->newPatient(), '2026-12-07');
        $second = $this->book($other = $this->newPatient('مراجع آخر'), '2026-12-07');
        $this->assertSame('booked', $this->row($first)['status']);

        $this->postJson("/api/reception/queue/$first/check-in")->assertOk();
        $this->postJson("/api/reception/queue/$first/check-in")->assertUnprocessable();
        $this->postJson("/api/reception/queue/$first/no-show")->assertUnprocessable();
        $row = $this->row($first);
        $this->assertSame('waiting', $row['status']);
        $this->assertSame('08:00', $row['arrivedAt']);
        $this->assertFalse($row['paid']);

        $this->postJson("/api/reception/queue/$second/no-show")->assertOk();
        $this->postJson("/api/reception/queue/$second/no-show")->assertUnprocessable();
        $this->assertSame(1, $other->fresh()->no_show_count);

        $later = $this->book($this->newPatient('مراجع ثالث'));
        $this->postJson("/api/reception/queue/$later/check-in")->assertUnprocessable();
    }

    public function test_walk_in_waits_behind_appointment_holders_and_blocks_no_slot(): void
    {
        $before = $this->getJson('/api/reception/doctors/1/slots?date=2026-12-07&visitType=new')->json('data.slots');

        $walker = $this->newPatient();
        $walkIn = $this->postJson('/api/reception/queue/walk-in', ['patientId' => $walker->id, 'doctorId' => 1])
            ->assertCreated()->json('data.appointmentId');
        $this->postJson('/api/reception/queue/walk-in', ['patientId' => $walker->id, 'doctorId' => 1])->assertUnprocessable();

        $this->assertSame($before, $this->getJson('/api/reception/doctors/1/slots?date=2026-12-07&visitType=new')->json('data.slots'));

        $booked = $this->book($this->newPatient('صاحب موعد'), '2026-12-07');
        $this->postJson("/api/reception/queue/$booked/check-in")->assertOk();

        $this->assertNull($this->row($walkIn)['time']);
        $this->assertGreaterThan($this->row($booked)['position'], $this->row($walkIn)['position']);
        $this->assertDatabaseHas('invoices', ['appointment_id' => $walkIn]);

        $list = $this->getJson('/api/reception/appointments?date=2026-12-07&perPage=100')->json('data.items');
        $this->assertNotContains($walkIn, array_column($list, 'id'));
    }

    public function test_booking_moving_and_cancelling_with_refund(): void
    {
        $patient = $this->newPatient();
        $id = $this->book($patient);
        $time = substr(Appointment::findOrFail($id)->time, 0, 5);

        $this->postJson('/api/reception/appointments', [
            'patientId' => $this->newPatient('مراجع آخر')->id, 'doctorId' => 1, 'visitType' => 'new',
            'date' => self::SATURDAY, 'time' => $time,
        ])->assertUnprocessable();

        $this->patchJson("/api/reception/appointments/$id", ['date' => self::SATURDAY, 'time' => $this->freeSlot()])
            ->assertOk()->assertJsonPath('data.id', $id);

        Appointment::findOrFail($id)->invoice->payments()->create([
            'kind' => 'payment', 'amount' => 5000, 'paid_at' => now(), 'by_name' => 'اختبار',
        ]);

        $this->deleteJson("/api/reception/appointments/$id")->assertOk()
            ->assertJsonPath('data.late', false)->assertJsonPath('data.refundDue', 5000);
        $this->deleteJson("/api/reception/appointments/$id")->assertUnprocessable();
        $this->assertSame(0, $patient->fresh()->no_show_count);
    }

    public function test_late_cancel_counts_as_no_show(): void
    {
        $patient = $this->newPatient();
        $id = $this->book($patient, '2026-12-07');
        Carbon::setTestNow(Appointment::findOrFail($id)->startsAt()->subHour()->toDateTimeString());

        $this->deleteJson("/api/reception/appointments/$id")->assertOk()
            ->assertJsonPath('data.late', true)->assertJsonPath('data.refundDue', 0);
        $this->assertSame(1, $patient->fresh()->no_show_count);
    }

    public function test_doctor_absence(): void
    {
        $patient = $this->newPatient();
        $id = $this->book($patient);
        $time = $this->freeSlot();
        $body = ['doctorId' => 1, 'date' => self::SATURDAY];

        $this->postJson('/api/reception/absences', $body + ['kind' => 'delay'])->assertUnprocessable();
        $this->postJson('/api/reception/absences', $body + ['kind' => 'delay', 'minutes' => 30])->assertOk();
        $this->assertSame('booked', Appointment::findOrFail($id)->status->value);

        $this->postJson('/api/reception/absences', $body + ['kind' => 'absent'])->assertOk()
            ->assertJsonFragment(['appointmentId' => $id]);
        $this->assertSame('needsRebook', Appointment::findOrFail($id)->status->value);

        $this->postJson('/api/reception/appointments', $body + ['patientId' => $patient->id, 'visitType' => 'new', 'time' => $time])
            ->assertUnprocessable();
        $this->getJson('/api/reception/doctors/1/slots?date='.self::SATURDAY.'&visitType=new')
            ->assertJsonPath('data.absent', true);

        $this->patchJson("/api/reception/appointments/$id", ['date' => '2026-12-19', 'time' => $this->freeSlot('2026-12-19')])
            ->assertOk()->assertJsonPath('data.status', 'booked');

        $this->deleteJson('/api/reception/absences', $body)->assertOk();
        $this->getJson('/api/reception/doctors/1/slots?date='.self::SATURDAY.'&visitType=new')
            ->assertJsonPath('data.absent', false);
    }

    public function test_online_patient_sees_the_absence(): void
    {
        $this->book($this->newPatient());
        $this->postJson('/api/reception/absences', ['doctorId' => 1, 'date' => self::SATURDAY, 'kind' => 'absent'])->assertOk();

        $this->demoAccount();
        $days = $this->getJson('/api/patient/doctors/1/availability?patientId=3')->assertOk()->json('data.days');
        $this->assertNotContains(self::SATURDAY, array_column($days, 'date'));
    }

    public function test_patient_register(): void
    {
        $body = ['name' => 'سارة   علي', 'phone' => '٠٧٥٠٩٩٩٨٨٧٧', 'gender' => 'female', 'birthDate' => '1995-03-04'];

        $id = $this->postJson('/api/reception/patients', $body)->assertCreated()
            ->assertJsonPath('data.name', 'سارة علي')->json('data.id');
        $this->postJson('/api/reception/patients', $body)->assertUnprocessable();
        $this->putJson("/api/reception/patients/$id", ['phone' => '07500000009'] + $body)->assertOk();

        $this->getJson('/api/reception/patients?search='.urlencode('07500000009'))->assertOk()->assertJsonPath('data.total', 1);
        $this->getJson('/api/reception/patients?search='.urlencode('%'))->assertJsonPath('data.total', 0);
        $this->deleteJson("/api/reception/patients/$id")->assertStatus(405);
    }
}
