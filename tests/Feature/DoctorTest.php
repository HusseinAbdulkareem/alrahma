<?php

namespace Tests\Feature;

use App\Models\Account;
use App\Models\Doctor;
use App\Models\FileAccess;
use App\Models\Invoice;
use App\Models\LabRequest;
use App\Models\Patient;
use App\Models\Service;
use App\Models\Ticket;
use App\Models\User;
use App\Models\Visit;
use App\Services\BookingService;
use Carbon\Carbon;
use Laravel\Sanctum\Sanctum;

class DoctorTest extends ApiTestCase
{
    private Doctor $doctor;

    protected function setUp(): void
    {
        parent::setUp();
        $this->doctor = Doctor::findOrFail(1);
        Ticket::query()->update(['status' => 'done']);
        Sanctum::actingAs(User::findOrFail($this->doctor->user_id));
    }

    private function waiting(string $name, int $doctorId = 1): array
    {
        $patient = Patient::create(['name' => $name, 'phone' => '07501112233', 'gender' => 'male', 'birth_date' => '1996-01-01']);
        $appointment = app(BookingService::class)->walkIn($patient, Doctor::findOrFail($doctorId));

        return [$patient, $appointment->id];
    }

    public function test_doctor_sees_only_his_own_dues_per_period(): void
    {
        $patient = Patient::create(['name' => 'مراجع الحسابات', 'phone' => '07507776666', 'gender' => 'male', 'birth_date' => '1990-01-01']);
        $mine = Visit::create(['patient_id' => $patient->id, 'doctor_id' => 1, 'date' => '2026-09-10', 'diagnosis' => 'x']);
        Visit::create(['patient_id' => $patient->id, 'doctor_id' => 2, 'date' => '2026-09-10', 'diagnosis' => 'x']);

        $data = $this->getJson('/api/doctor/account?period=2026-09')->assertOk()->json('data');

        $this->assertContains($mine->id, array_column($data['visits'], 'id'));
        $this->assertSame([1], array_unique(array_map(fn ($v) => Visit::findOrFail($v['id'])->doctor_id, $data['visits'])));
        $this->assertSame($data['summary']['doctorDue'], array_sum(array_column($data['visits'], 'doctorShare')));
        $this->assertTrue($data['ended']);
        $this->assertNotEmpty($data['periods']);

        $this->getJson('/api/doctor/account?period=nope')->assertUnprocessable();
        Sanctum::actingAs(User::where('role', 'reception')->firstOrFail());
        $this->getJson('/api/doctor/account')->assertForbidden();
    }

    public function test_doctor_can_issue_a_prescription_from_the_patient_file(): void
    {
        $patient = Patient::create(['name' => 'مريض الوصفة', 'phone' => '07507775555', 'gender' => 'male', 'birth_date' => '1990-01-01']);
        $url = "/api/doctor/patients/{$patient->id}/prescriptions";
        $items = [['medicineId' => 1, 'dose' => 'مرتين', 'qty' => 14]];

        $this->postJson($url, ['items' => $items])->assertNotFound();

        Visit::create(['patient_id' => $patient->id, 'doctor_id' => 1, 'date' => '2026-12-01', 'diagnosis' => 'التهاب']);
        $this->postJson($url, ['items' => []])->assertUnprocessable();
        $id = $this->postJson($url, ['items' => $items])->assertOk()->json('data.id');

        $this->assertDatabaseHas('prescriptions', ['id' => $id, 'patient_id' => $patient->id, 'doctor_id' => 1, 'dispensed_at' => null]);
        $this->assertDatabaseHas('prescription_items', ['prescription_id' => $id, 'name' => 'أموكسيسيلين 500 ملغم', 'medicine_id' => 1, 'qty' => 14]);

        Sanctum::actingAs(User::where('role', 'pharmacy')->firstOrFail());
        $this->getJson("/api/pharmacy/prescriptions/$id")->assertOk()->assertJsonPath('data.status', 'ready');
    }

    public function test_only_the_doctor_of_the_appointment_gets_in(): void
    {
        [, $other] = $this->waiting('مراجع طبيب آخر', 2);
        $this->postJson("/api/doctor/queue/$other/start")->assertNotFound();
        $this->postJson("/api/doctor/queue/$other/finish", ['diagnosis' => 'تشخيص'])->assertNotFound();

        Sanctum::actingAs(User::where('role', 'reception')->firstOrFail());
        $this->getJson('/api/doctor/queue')->assertForbidden();

        $unlinked = User::create(['name' => 'بدون ملف', 'phone' => '07500009999', 'role' => 'doctor', 'password' => 'x-test-only']);
        Sanctum::actingAs($unlinked->refresh());
        $this->getJson('/api/doctor/queue')->assertForbidden();
    }

    public function test_consultation_reaches_pharmacy_lab_and_patient_file(): void
    {
        [$patient, $first] = $this->waiting('مراجع أول');
        [, $second] = $this->waiting('مراجع آخر');

        $row = collect($this->getJson('/api/doctor/queue')->assertOk()->json('data.rows'))->firstWhere('appointmentId', $first);
        $this->assertSame(['waiting', 30], [$row['status'], $row['age']]);

        $this->postJson("/api/doctor/queue/$first/finish", ['diagnosis' => 'قبل البدء'])->assertUnprocessable();
        $this->postJson("/api/doctor/queue/$first/start")->assertOk();
        $this->postJson("/api/doctor/queue/$second/start")->assertUnprocessable();

        $test = $this->getJson('/api/doctor/tests')->assertOk()->json('data.0.id');
        $notATest = Service::whereNull('result_kind')->value('id');

        $this->postJson("/api/doctor/queue/$first/finish", [])->assertUnprocessable();
        $this->postJson("/api/doctor/queue/$first/finish", ['diagnosis' => 'التهاب', 'items' => [['medicineId' => 1, 'qty' => 0]]])->assertUnprocessable();
        if ($notATest) {
            $this->postJson("/api/doctor/queue/$first/finish", ['diagnosis' => 'التهاب', 'serviceIds' => [$notATest]])->assertUnprocessable();
        }

        $this->postJson("/api/doctor/queue/$first/finish", [
            'complaint' => 'SECRET-COMPLAINT',
            'diagnosis' => 'التهاب القصبات',
            'notes' => 'SECRET-NOTE',
            'items' => [['medicineId' => 1, 'dose' => 'مرتين', 'qty' => 2]],
            'serviceIds' => [$test],
        ])->assertCreated();
        $this->postJson("/api/doctor/queue/$first/finish", ['diagnosis' => 'مرة ثانية'])->assertUnprocessable();

        $this->assertDatabaseHas('prescriptions', ['patient_id' => $patient->id, 'dispensed_at' => null]);
        $this->assertDatabaseHas('lab_requests', ['patient_id' => $patient->id, 'status' => 'pending', 'service_id' => $test]);
        $this->assertDatabaseHas('tickets', ['appointment_id' => $first, 'status' => 'done']);
        $this->postJson("/api/doctor/queue/$second/start")->assertOk();

        $invoice = Invoice::where('appointment_id', $first)->firstOrFail();
        $this->assertSame([[$test, Service::findOrFail($test)->price]], $invoice->services->map(fn ($s) => [$s->service_id, $s->price])->all());

        Sanctum::actingAs(User::where('role', 'reception')->firstOrFail());
        $queueRow = collect($this->getJson('/api/reception/queue')->assertOk()->json('data.rows'))->firstWhere('appointmentId', $first);
        $this->assertSame([1, false], [$queueRow['labsPending'], $queueRow['paid']]);

        $account = Account::create(['phone' => '07501112233']);
        $patient->update(['account_id' => $account->id, 'relation' => 'self']);
        Sanctum::actingAs($account);
        $seen = $this->getJson("/api/patient/file/{$patient->id}")->assertOk()->assertJsonPath('data.visits.0.diagnosis', 'التهاب القصبات');
        $this->assertStringNotContainsString('SECRET', $seen->getContent());
    }

    public function test_file_is_only_for_my_patients_and_every_open_is_logged(): void
    {
        $stranger = Patient::create(['name' => 'غريب', 'phone' => '07500000011', 'gender' => 'female', 'birth_date' => '1980-01-01']);
        $this->getJson("/api/doctor/patients/{$stranger->id}")->assertNotFound();
        $this->assertDatabaseMissing('file_accesses', ['patient_id' => $stranger->id]);

        [$patient] = $this->waiting('مراجع اليوم');
        Visit::create(['patient_id' => $patient->id, 'doctor_id' => 2, 'date' => today()->subDay(), 'diagnosis' => 'من طبيب آخر', 'notes' => 'ملاحظة']);
        $lab = LabRequest::create([
            'patient_id' => $patient->id, 'doctor_id' => 1, 'service_id' => LabRequest::firstOrFail()->service_id,
            'requested_at' => now(), 'status' => 'draft', 'result_value' => 'SECRET-DRAFT',
        ]);

        $file = $this->getJson("/api/doctor/patients/{$patient->id}")->assertOk()->assertJsonPath('data.visits.0.notes', 'ملاحظة');
        $this->assertNull(collect($file->json('data.labs'))->firstWhere('id', $lab->id)['result']);
        $this->assertDatabaseHas('file_accesses', ['patient_id' => $patient->id, 'basis' => 'appointment', 'role' => 'طبيب']);
        $this->getJson("/api/doctor/patients/{$patient->id}")->assertOk();
        $this->assertSame(1, FileAccess::where('patient_id', $patient->id)->count());

        $this->getJson('/api/doctor/patients?search='.urlencode('مراجع اليوم'))->assertOk()
            ->assertJsonPath('data.total', 1)->assertJsonPath('data.items.0.visitsCount', 1);
        $this->getJson('/api/doctor/patients?search=07500000011')->assertJsonPath('data.total', 0);

        Carbon::setTestNow('2026-12-08 08:00:00');
        $this->getJson("/api/doctor/patients/{$patient->id}")->assertNotFound();
    }

    public function test_an_open_consultation_from_yesterday_keeps_the_file_reachable(): void
    {
        [$patient, $appointment] = $this->waiting('كشف لم يُغلق');
        $this->postJson("/api/doctor/queue/{$appointment}/start")->assertOk();

        Carbon::setTestNow('2026-12-08 08:00:00');

        $this->getJson('/api/doctor/queue')->assertOk()->assertJsonPath('data.rows.0.carriedOver', true);
        $this->getJson("/api/doctor/patients/{$patient->id}")->assertOk();
    }
}
