<?php

namespace Tests\Feature;

use App\Models\Appointment;
use App\Models\Doctor;
use App\Models\LabRequest;
use App\Models\Patient;
use App\Models\Prescription;
use App\Models\Service;
use App\Models\Ticket;
use App\Models\User;
use App\Models\Visit;
use App\Services\BookingService;
use App\Services\LabService;
use Carbon\Carbon;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Process;
use Laravel\Sanctum\Sanctum;

class CompletionTest extends ApiTestCase
{
    private Doctor $doctor;

    private Service $test;

    protected function setUp(): void
    {
        parent::setUp();
        $this->doctor = Doctor::findOrFail(1);
        $this->test = Service::where('result_kind', 'number')->where('is_active', true)->where('currency', 'IQD')->firstOrFail();
        Ticket::query()->update(['status' => 'done']);
    }

    private function actAs(string $role): User
    {
        $user = User::where('role', $role)->where('is_active', true)->firstOrFail();
        Sanctum::actingAs($user);

        return $user;
    }

    private function consulted(string $name = 'مراجع الإكمال'): array
    {
        $patient = Patient::create(['name' => $name, 'phone' => '07509990000', 'gender' => 'female', 'birth_date' => '1993-04-05']);
        $id = app(BookingService::class)->walkIn($patient, $this->doctor)->id;
        Sanctum::actingAs(User::findOrFail($this->doctor->user_id));
        $this->postJson("/api/doctor/queue/$id/start")->assertOk();
        $this->postJson("/api/doctor/queue/$id/finish", [
            'diagnosis' => 'التهاب', 'items' => [['medicineId' => 2, 'qty' => 2]], 'serviceIds' => [$this->test->id],
        ])->assertCreated();

        return [$patient, Appointment::findOrFail($id)];
    }

    public function test_accountant_discounts_and_removes_a_test_safely(): void
    {
        [, $appointment] = $this->consulted();
        $invoice = $appointment->invoice;
        $fee = $invoice->consultation_fee;
        $this->actAs('accountant');

        $line = collect($this->getJson("/api/accountant/invoices/{$invoice->id}")->json('data.items'))->firstWhere('type', 'service');
        $this->assertTrue($line['removable']);
        $start = $this->getJson('/api/accountant/cashbox')->json('data');

        $this->postJson("/api/accountant/invoices/{$invoice->id}/payments", ['amount' => $fee + $line['amount']])->assertCreated();
        $this->deleteJson("/api/accountant/invoices/{$invoice->id}/services/{$line['id']}")->assertUnprocessable();
        $this->postJson("/api/accountant/invoices/{$invoice->id}/refunds", ['amount' => $line['amount'], 'note' => 'تحليل ملغي'])->assertCreated();
        $this->deleteJson("/api/accountant/invoices/{$invoice->id}/services/{$line['id']}")->assertOk()
            ->assertJsonPath('data.total', $fee)->assertJsonPath('data.remaining', 0);
        $this->assertSame('cancelled', LabRequest::where('patient_id', $appointment->patient_id)->firstOrFail()->status->value);

        $this->putJson("/api/accountant/invoices/{$invoice->id}/discount", ['amount' => 5000, 'reason' => 'خصم'])->assertUnprocessable();
        $this->putJson("/api/accountant/invoices/{$invoice->id}/discount", ['amount' => $fee + 1, 'reason' => 'خصم'])->assertUnprocessable();
        $this->putJson("/api/accountant/invoices/{$invoice->id}/discount", ['amount' => 5000])->assertUnprocessable();

        $box = $this->getJson('/api/accountant/cashbox')->assertOk()->json('data');
        $this->assertSame(
            [$fee + $line['amount'], $line['amount'], $fee],
            [$box['received'] - $start['received'], $box['refunded'] - $start['refunded'], $box['net'] - $start['net']],
        );
    }

    public function test_debts_skip_patients_who_did_not_come(): void
    {
        [$owing] = $this->consulted('مراجع مديون');
        $this->actAs('reception');
        $missed = $this->postJson('/api/reception/appointments', [
            'patientId' => Patient::create(['name' => 'مراجع غايب', 'phone' => '07509990001', 'gender' => 'male', 'birth_date' => '1990-01-01'])->id,
            'doctorId' => 1, 'visitType' => 'new', 'date' => '2026-12-07', 'time' => '19:00',
        ])->assertCreated()->json('data.id');
        $this->postJson("/api/reception/queue/$missed/no-show")->assertOk();

        Carbon::setTestNow('2026-12-08 09:00:00');
        $this->actAs('accountant');
        $names = array_column($this->getJson('/api/accountant/debts')->assertOk()->json('data.items'), 'patient');
        $this->assertContains($owing->name, $names);
        $this->assertNotContains('مراجع غايب', $names);
    }

    public function test_old_results_keep_their_reference_range(): void
    {
        $request = app(LabService::class)->create(3, $this->test, null);
        $request->update(['result_value' => (string) ($this->test->result_max + 1)]);
        $this->test->update(['result_max' => $this->test->result_max + 100, 'result_unit' => 'x']);

        $fresh = $request->fresh();
        $this->assertTrue($fresh->isAbnormal());
        $this->assertNotSame('x', $fresh->reference()['unit']);
    }

    public function test_doctor_corrects_own_records_only(): void
    {
        [$patient, $appointment] = $this->consulted();
        $visit = Visit::where('appointment_id', $appointment->id)->firstOrFail();
        $prescription = Prescription::where('patient_id', $patient->id)->firstOrFail();
        $lab = LabRequest::where('patient_id', $patient->id)->firstOrFail();

        $this->putJson("/api/doctor/visits/{$visit->id}", ['diagnosis' => 'تشخيص مصحح'])->assertUnprocessable();
        $this->putJson("/api/doctor/visits/{$visit->id}", ['diagnosis' => 'تشخيص مصحح', 'reason' => 'خطأ في الكتابة'])->assertOk();
        $file = $this->getJson("/api/doctor/patients/{$patient->id}")->assertOk()->json('data');
        $this->assertSame(['تشخيص مصحح', 'التهاب'], [$file['visits'][0]['diagnosis'], $file['visits'][0]['history'][0]['previous']['diagnosis']]);

        $this->putJson("/api/doctor/prescriptions/{$prescription->id}", ['items' => [['medicineId' => 1, 'qty' => 1]]])->assertOk();
        $this->assertSame(['أموكسيسيلين 500 ملغم'], $prescription->items()->pluck('name')->all());
        $this->postJson("/api/doctor/lab-requests/{$lab->id}/cancel")->assertOk();
        $this->assertSame($appointment->invoice->consultation_fee, $appointment->invoice->fresh(['services'])->total());
        $this->deleteJson("/api/doctor/prescriptions/{$prescription->id}")->assertOk();

        $this->actAs('pharmacy');
        $item = $prescription->items()->firstOrFail();
        $this->postJson("/api/pharmacy/prescriptions/{$prescription->id}/dispense", ['items' => [['id' => $item->id, 'qty' => 1]]])->assertUnprocessable();

        Sanctum::actingAs(User::findOrFail(Doctor::findOrFail(2)->user_id));
        $this->putJson("/api/doctor/visits/{$visit->id}", ['diagnosis' => 'تعديل غريب', 'reason' => 'محاولة'])->assertNotFound();
    }

    public function test_stopping_a_doctor_or_a_shift_asks_patients_to_rebook(): void
    {
        $this->actAs('reception');
        $patient = Patient::create(['name' => 'مراجع الدوام', 'phone' => '07509990002', 'gender' => 'male', 'birth_date' => '1988-01-01']);
        $monday = $this->postJson('/api/reception/appointments', [
            'patientId' => $patient->id, 'doctorId' => 1, 'visitType' => 'new', 'date' => '2026-12-14', 'time' => '16:00',
        ])->assertCreated()->json('data.id');

        $this->actAs('admin');
        $shift = collect($this->getJson('/api/admin/doctors/1/schedules')->json('data'))->firstWhere('day', 'mon');
        $affected = $this->deleteJson("/api/admin/schedules/{$shift['id']}")->assertOk()->json('data.affected');
        $this->assertContains($monday, array_column($affected, 'appointmentId'));
        $this->assertSame('needsRebook', Appointment::findOrFail($monday)->status->value);

        $body = collect($this->getJson('/api/admin/doctors')->json('data'))->firstWhere('id', 2);
        $this->putJson('/api/admin/doctors/2', ['isActive' => false] + $body)->assertOk();
        $this->assertSame(0, Appointment::where('doctor_id', 2)->where('status', 'booked')->whereDate('date', '>', '2026-12-07')->count());
    }

    public function test_login_locks_after_wrong_passwords_and_password_changes(): void
    {
        $password = env('SEED_STAFF_PASSWORD') ?: 'password';
        foreach (range(1, 5) as $try) {
            $this->postJson('/api/auth/login', ['username' => '07711112222', 'password' => 'wrong-'.$try])->assertUnauthorized();
        }
        $this->postJson('/api/auth/login', ['username' => '07711112222', 'password' => $password])->assertStatus(429);

        $user = User::where('phone', '07722223333')->firstOrFail();
        $other = $user->createToken('other')->plainTextToken;
        $mine = $user->createToken('mine')->plainTextToken;
        $as = fn (string $token) => $this->withHeader('Authorization', "Bearer $token");

        $as($mine)->postJson('/api/auth/password', ['currentPassword' => 'nope', 'password' => 'new-pass-123', 'password_confirmation' => 'new-pass-123'])->assertUnprocessable();
        $as($mine)->postJson('/api/auth/password', ['currentPassword' => $password, 'password' => 'new-pass-123', 'password_confirmation' => 'new-pass-123'])->assertOk();
        $this->assertTrue(Hash::check('new-pass-123', $user->fresh()->password));
        $this->assertSame(1, $user->tokens()->count());
        $this->app['auth']->forgetGuards();
        $as($other)->getJson('/api/auth/me')->assertUnauthorized();
    }

    public function test_admin_command_and_backup(): void
    {
        $this->artisan('clinic:admin', ['phone' => '07800000001', 'name' => 'مدير آخر'])
            ->expectsQuestion('كلمة المرور (8 أحرف على الأقل)', 'admin-pass-1')
            ->expectsQuestion('أعد كتابة كلمة المرور', 'admin-pass-1')
            ->assertSuccessful();
        $this->assertTrue(Hash::check('admin-pass-1', User::where('phone', '07800000001')->where('role', 'admin')->firstOrFail()->password));
        $this->artisan('clinic:admin', ['phone' => '07711112222'])->assertFailed();

        Process::fake();
        $this->artisan('clinic:backup')->assertSuccessful();
        Process::assertRan(fn ($process) => in_array('-Fc', (array) $process->command, true));
    }

    public function test_codes_go_through_the_sms_driver(): void
    {
        $log = tempnam(sys_get_temp_dir(), 'sms');
        config(['clinic.sms_driver' => 'log', 'clinic.debug_otp' => false, 'clinic.sms_log' => $log]);

        $this->postJson('/api/patient/auth/code', ['phone' => '07801112233'])->assertOk()->assertJsonPath('data.debugCode', null);
        $this->assertStringContainsString('07801112233', file_get_contents($log));
        unlink($log);
    }

    public function test_settlements_count_only_collected_fees(): void
    {
        Visit::whereNull('appointment_id')->delete();
        [, $appointment] = $this->consulted();
        $this->actAs('accountant');
        $row = fn () => collect($this->getJson('/api/settlements?period=2026-12')->assertOk()->json('data.rows'))->firstWhere('doctorId', 1);
        $before = $row();
        $this->assertGreaterThanOrEqual(1, $before['unpaidVisits']);

        $fee = $appointment->invoice->consultation_fee;
        $this->postJson("/api/accountant/invoices/{$appointment->invoice->id}/payments", ['amount' => $fee])->assertCreated();
        Doctor::whereKey(1)->update(['consultation_fee' => $fee * 3]);
        $this->assertSame($before['collected'] + $fee, $row()['collected']);
    }

    public function test_only_clinic_websites_may_call_the_api(): void
    {
        $this->withHeader('Origin', 'http://localhost:5173')->getJson('/api/policies')
            ->assertHeader('Access-Control-Allow-Origin', 'http://localhost:5173');
        $this->withHeader('Origin', 'https://evil.example')->getJson('/api/policies')
            ->assertHeaderMissing('Access-Control-Allow-Origin');
    }
}
