<?php

namespace Tests\Feature;

use App\Models\Doctor;
use App\Models\Prescription;
use App\Models\User;
use App\Models\Visit;
use Laravel\Sanctum\Sanctum;

class AdminTest extends ApiTestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        $this->asAdmin();
    }

    private function asAdmin(): void
    {
        Sanctum::actingAs(User::where('role', 'admin')->firstOrFail());
    }

    private function doctorBody(array $changes = []): array
    {
        return $changes + [
            'name' => 'د. طبيب جديد', 'specialty' => 'باطنية', 'phone' => '07500002222',
            'newVisitMinutes' => 20, 'followUpMinutes' => 10, 'consultationFee' => 25000, 'clinicShare' => 5000, 'isActive' => true,
        ];
    }

    private function staffBody(array $changes = []): array
    {
        return $changes + ['name' => 'موظف جديد', 'phone' => '07500002222', 'role' => 'doctor', 'isActive' => true, 'password' => 'test-pass-123'];
    }

    public function test_only_the_admin_gets_in(): void
    {
        foreach (['reception', 'doctor', 'accountant', 'lab', 'pharmacy'] as $role) {
            Sanctum::actingAs(User::where('role', $role)->firstOrFail());
            foreach (['home', 'staff', 'audit', 'file-access'] as $page) {
                $this->getJson("/api/admin/$page")->assertForbidden();
            }
        }
    }

    public function test_doctor_and_login_are_linked_by_phone(): void
    {
        $this->postJson('/api/admin/doctors', $this->doctorBody(['clinicShare' => 30000]))->assertUnprocessable();
        $doctorId = $this->postJson('/api/admin/doctors', $this->doctorBody())->assertCreated()
            ->assertJsonPath('data.hasLogin', false)->json('data.id');
        $this->postJson('/api/admin/doctors', $this->doctorBody(['name' => 'طبيب آخر']))->assertUnprocessable();

        $this->postJson('/api/admin/staff', $this->staffBody(['password' => 'short']))->assertUnprocessable();
        $userId = $this->postJson('/api/admin/staff', $this->staffBody())->assertCreated()
            ->assertJsonPath('data.doctorId', $doctorId)->json('data.id');

        $this->postJson('/api/auth/login', ['username' => '07500002222', 'password' => 'test-pass-123'])
            ->assertOk()->assertJsonPath('data.user.doctorId', $doctorId);

        $this->asAdmin();
        $this->putJson("/api/admin/staff/$userId", $this->staffBody(['isActive' => false, 'password' => '']))->assertOk();
        $this->assertDatabaseMissing('personal_access_tokens', ['tokenable_type' => User::class, 'tokenable_id' => $userId]);
        $this->putJson("/api/admin/staff/$userId", $this->staffBody(['role' => 'lab', 'password' => '']))->assertOk()
            ->assertJsonPath('data.doctorId', null);

        $this->deleteJson("/api/admin/staff/$userId")->assertOk();
        $this->deleteJson("/api/admin/doctors/$doctorId")->assertOk();
    }

    public function test_records_with_history_are_not_deleted_and_the_admin_account_is_protected(): void
    {
        $this->deleteJson('/api/admin/doctors/1')->assertUnprocessable();
        $this->deleteJson('/api/admin/services/1')->assertUnprocessable();

        $pharmacist = User::where('role', 'pharmacy')->firstOrFail();
        Prescription::firstOrFail()->update(['dispensed_at' => now(), 'dispensed_by' => $pharmacist->id]);
        $this->deleteJson("/api/admin/staff/{$pharmacist->id}")->assertUnprocessable();

        $admin = User::where('role', 'admin')->value('id');
        $this->deleteJson("/api/admin/staff/$admin")->assertNotFound();
        $this->postJson('/api/admin/staff', $this->staffBody(['role' => 'admin']))->assertUnprocessable();
        $this->assertNotContains($admin, array_column($this->getJson('/api/admin/staff')->json('data'), 'id'));
    }

    public function test_inactive_doctor_disappears_from_booking(): void
    {
        $doctor = Doctor::findOrFail(1);
        $this->putJson('/api/admin/doctors/1', $this->doctorBody([
            'name' => $doctor->name, 'phone' => $doctor->phone, 'isActive' => false,
        ]))->assertOk();

        $this->assertNotContains(1, array_column($this->getJson('/api/doctors')->json('data'), 'id'));
    }

    public function test_schedules_cannot_overlap(): void
    {
        $id = $this->postJson('/api/admin/doctors', $this->doctorBody())->json('data.id');
        $url = "/api/admin/doctors/$id/schedules";

        $first = $this->postJson($url, ['day' => 'mon', 'from' => '09:00', 'to' => '12:00'])->assertCreated()->json('data.id');
        $this->postJson($url, ['day' => 'mon', 'from' => '11:00', 'to' => '13:00'])->assertUnprocessable();
        $this->postJson($url, ['day' => 'mon', 'from' => '14:00', 'to' => '13:00'])->assertUnprocessable();
        $this->postJson($url, ['day' => 'mon', 'from' => '12:00', 'to' => '13:00'])->assertCreated();
        $this->putJson("/api/admin/schedules/$first", ['day' => 'mon', 'from' => '09:30', 'to' => '12:00'])->assertOk();
        $this->getJson($url)->assertJsonCount(2, 'data')->assertJsonPath('data.0.from', '09:30');
        $this->deleteJson("/api/admin/schedules/$first")->assertOk();
    }

    public function test_one_request_can_add_several_days_all_or_nothing(): void
    {
        $id = $this->postJson('/api/admin/doctors', $this->doctorBody())->json('data.id');
        $url = "/api/admin/doctors/$id/schedules";

        $this->postJson($url, ['days' => ['sat', 'mon', 'wed'], 'from' => '09:00', 'to' => '12:00'])
            ->assertCreated()->assertJsonCount(3, 'data');
        $this->getJson($url)->assertJsonCount(3, 'data');

        $this->postJson($url, ['days' => ['sun', 'mon'], 'from' => '10:00', 'to' => '11:00'])->assertUnprocessable();
        $this->getJson($url)->assertJsonCount(3, 'data');

        $this->postJson($url, ['days' => ['sun', 'sun'], 'from' => '10:00', 'to' => '11:00'])->assertUnprocessable();
        $this->postJson($url, ['days' => [], 'from' => '10:00', 'to' => '11:00'])->assertUnprocessable();
    }

    public function test_new_tests_can_be_requested(): void
    {
        $body = ['name' => 'تحليل جديد', 'category' => 'analysis', 'price' => 7000, 'currency' => 'IQD', 'isActive' => true];

        $id = $this->postJson('/api/admin/services', $body)->assertCreated()->assertJsonPath('data.resultKind', 'file')->json('data.id');
        $this->putJson("/api/admin/services/$id", $body + ['resultKind' => 'number', 'resultUnit' => 'mg', 'resultMin' => 1, 'resultMax' => 5])
            ->assertOk()->assertJsonPath('data.resultUnit', 'mg');
        $this->putJson("/api/admin/services/$id", ['price' => 9000] + $body)->assertOk()
            ->assertJsonPath('data.resultKind', 'number')->assertJsonPath('data.resultMax', 5);
        $this->postJson('/api/admin/services', ['category' => 'procedure'] + $body)->assertJsonPath('data.resultKind', null);

        Sanctum::actingAs(User::findOrFail(Doctor::findOrFail(1)->user_id));
        $this->assertContains($id, array_column($this->getJson('/api/doctor/tests')->json('data'), 'id'));
    }

    public function test_settlements_are_paid_once_after_the_month_ends(): void
    {
        $id = $this->postJson('/api/admin/doctors', $this->doctorBody())->json('data.id');
        foreach (['2026-11-03', '2026-11-20', '2026-12-01'] as $date) {
            Visit::create(['patient_id' => 3, 'doctor_id' => $id, 'date' => $date, 'diagnosis' => 'كشف']);
        }
        $row = fn (string $month) => collect($this->getJson("/api/settlements?period=$month")->assertOk()->json('data.rows'))
            ->firstWhere('doctorId', $id);

        $this->assertSame([2, 50000, 10000, 40000, false], array_values(array_intersect_key(
            $row('2026-11'), array_flip(['visits', 'collected', 'clinicShare', 'doctorDue', 'isPaid']),
        )));

        $this->postJson('/api/settlements/pay', ['doctorId' => $id, 'period' => '2026-12'])->assertUnprocessable();
        $this->postJson('/api/settlements/pay', ['doctorId' => $id, 'period' => '2026-09'])->assertUnprocessable();
        $this->postJson('/api/settlements/pay', ['doctorId' => $id, 'period' => '2026-11'])->assertOk();
        $this->postJson('/api/settlements/pay', ['doctorId' => $id, 'period' => '2026-11'])->assertUnprocessable();

        Doctor::whereKey($id)->update(['consultation_fee' => 90000]);
        $this->assertSame(40000, $row('2026-11')['doctorDue']);

        $old = collect($this->getJson('/api/settlements?period=2026-11')->json('data.rows'))->firstWhere('doctorId', 1);
        $this->assertSame([96, 1920000, true], [$old['visits'], $old['doctorDue'], $old['isPaid']]);
    }

    public function test_manager_chooses_how_often_doctors_are_paid(): void
    {
        $id = $this->postJson('/api/admin/doctors', $this->doctorBody())->json('data.id');
        foreach (['2026-11-03', '2026-11-20'] as $date) {
            Visit::create(['patient_id' => 3, 'doctor_id' => $id, 'date' => $date, 'diagnosis' => 'كشف']);
        }
        $rows = fn (string $period) => collect($this->getJson("/api/settlements?period=$period")->assertOk()->json('data.rows'))->firstWhere('doctorId', $id);

        $now = $this->getJson('/api/settlements')->json('data');
        $this->assertSame(['2027-01-01', 25], [$now['payableFrom'], $now['daysLeft']]);
        $this->assertSame(0, $this->getJson('/api/settlements?period=2026-11')->json('data.daysLeft'));

        $this->assertSame(['monthly', '2026-12'], [$this->getJson('/api/settlements')->json('data.type'), $this->getJson('/api/settlements')->json('data.period')]);

        $this->putJson('/api/admin/settings', ['settlementPeriod' => 'biweekly'])->assertOk();
        $current = $this->getJson('/api/settlements')->json('data');
        $this->assertSame(['biweekly', '2026-12-1', '2026-12-01', '2026-12-15'], [$current['type'], $current['period'], $current['periods'][0]['from'], $current['periods'][0]['to']]);
        $this->assertSame(1, $rows('2026-11-1')['visits']);
        $this->assertSame(1, $rows('2026-11-2')['visits']);

        $this->putJson('/api/admin/settings', ['settlementPeriod' => 'weekly'])->assertOk();
        $this->assertSame('2026-12-05', $this->getJson('/api/settlements')->json('data.period'));
        $this->assertSame(1, $rows('2026-11-14')['visits']);

        $this->putJson('/api/admin/settings', ['settlementPeriod' => 'yearly'])->assertUnprocessable();
        $this->getJson('/api/settlements?period=garbage')->assertUnprocessable();

        $this->postJson('/api/settlements/pay', ['doctorId' => $id, 'period' => '2026-11-2'])->assertOk();
        $this->postJson('/api/settlements/pay', ['doctorId' => $id, 'period' => '2026-11-14'])->assertUnprocessable();
    }

    public function test_audit_log_and_home(): void
    {
        $this->putJson('/api/admin/settings', ['cancelWindowHours' => 3])->assertOk();
        $this->getJson('/api/admin/audit?action=update&perPage=100')->assertOk()
            ->assertJsonFragment(['target' => 'تغيير الإعدادات: مهلة الإلغاء = 3']);

        $this->postJson('/api/auth/login', ['username' => '07700000000', 'password' => env('SEED_STAFF_PASSWORD') ?: 'password'])->assertOk();
        $this->asAdmin();
        $this->getJson('/api/admin/audit?action=login&perPage=100')->assertJsonFragment(['role' => 'مدير', 'at' => '2026-12-07T08:00']);

        $this->getJson('/api/admin/file-access')->assertOk()->assertJsonStructure(['data' => ['items' => [['patient', 'user', 'basis']]]]);
        $this->getJson('/api/admin/home')->assertOk()
            ->assertJsonStructure(['data' => ['stats' => ['patients', 'booked', 'expected'], 'rows', 'noShowPatients']]);

        $series = $this->getJson('/api/accountant/revenue?period=7')->json('data.series');
        $this->getJson('/api/admin/home')->assertJsonPath('data.stats.expected', end($series)['expected'])
            ->assertJsonPath('data.stats.collected', end($series)['collected']);
    }
}
