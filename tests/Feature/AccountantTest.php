<?php

namespace Tests\Feature;

use App\Enums\VisitType;
use App\Models\Appointment;
use App\Models\Doctor;
use App\Models\Invoice;
use App\Models\LabRequest;
use App\Models\Patient;
use App\Models\Settlement;
use App\Models\Ticket;
use App\Models\User;
use App\Models\Visit;
use App\Services\BookingService;
use Carbon\Carbon;
use Laravel\Sanctum\Sanctum;

class AccountantTest extends ApiTestCase
{
    private function actAs(string $role): User
    {
        $user = User::where('role', $role)->where('is_active', true)->firstOrFail();
        Sanctum::actingAs($user);

        return $user;
    }

    private function appointmentToday(string $name = 'مراجع الصندوق', string $time = '16:00'): Appointment
    {
        $patient = Patient::create(['name' => $name, 'phone' => '07501112233', 'gender' => 'male', 'birth_date' => '1990-01-01']);

        return app(BookingService::class)->bookAtDesk($patient, Doctor::findOrFail(1), '2026-12-07', $time, VisitType::New);
    }

    private function setRate(int $rate): void
    {
        $this->actAs('admin');
        $this->putJson('/api/admin/settings', ['usdRate' => $rate])->assertOk()->assertJsonPath('data.usdRate', $rate);
    }

    public function test_roles(): void
    {
        $this->actAs('reception');
        $this->getJson('/api/accountant/invoices')->assertForbidden();
        $this->getJson('/api/accountant/revenue')->assertForbidden();
        $this->putJson('/api/admin/settings', ['usdRate' => 1])->assertForbidden();

        $this->actAs('accountant');
        $this->putJson('/api/admin/settings', ['usdRate' => 1])->assertForbidden();

        $this->actAs('admin');
        $this->getJson('/api/accountant/revenue')->assertOk();
        $this->getJson('/api/accountant/invoices')->assertForbidden();
        $this->putJson('/api/admin/settings', ['usdRate' => 0])->assertUnprocessable();
    }

    public function test_dollar_services_are_billed_in_dinar_at_the_public_rate(): void
    {
        $this->actAs('lab');
        $before = LabRequest::count();
        $this->postJson('/api/lab/requests', ['patientId' => 3, 'serviceId' => 4])->assertUnprocessable();
        $this->assertSame($before, LabRequest::count());

        $this->setRate(1500);
        $this->getJson('/api/policies')->assertJsonPath('data.usdRate', 1500);

        $this->actAs('lab');
        $id = $this->postJson('/api/lab/requests', ['patientId' => 3, 'serviceId' => 4])->assertCreated()->json('data.id');
        $this->setRate(1600);

        $line = Invoice::where('lab_request_id', $id)->firstOrFail()->services->sole();
        $this->assertSame([30000, 'IQD', 20, 1500], [$line->price, $line->currency, $line->usd_price, $line->usd_rate]);
    }

    public function test_only_the_unused_part_can_be_refunded(): void
    {
        $appointment = $this->appointmentToday();
        $invoice = $appointment->invoice;
        $fee = $invoice->consultation_fee;
        $this->actAs('accountant');
        $url = "/api/accountant/invoices/{$invoice->id}";
        $this->postJson("$url/payments", ['amount' => $fee])->assertCreated();

        $this->getJson($url)->assertJsonPath('data.refundable', $fee);

        $appointment->ticket()->create(['status' => 'done']);
        $this->getJson($url)->assertJsonPath('data.refundable', 0);
        $this->postJson("$url/refunds", ['amount' => 1000, 'note' => 'طلب المريض'])->assertUnprocessable();
    }

    public function test_money_that_changes_the_doctor_dues_is_locked_after_settlement(): void
    {
        $appointment = $this->appointmentToday();
        $invoice = $appointment->invoice;
        $fee = $invoice->consultation_fee;
        Visit::create(['patient_id' => $appointment->patient_id, 'doctor_id' => 1, 'appointment_id' => $appointment->id, 'date' => '2026-12-07', 'diagnosis' => 'x']);
        $this->actAs('accountant');
        $url = "/api/accountant/invoices/{$invoice->id}";
        $this->postJson("$url/payments", ['amount' => 5000])->assertCreated();

        Settlement::updateOrCreate(['doctor_id' => 1, 'period' => '2026-12'], ['visits' => 1, 'collected' => 5000, 'clinic_share' => 0, 'is_paid' => true, 'paid_at' => '2026-12-08']);

        $this->postJson("$url/payments", ['amount' => $fee - 5000])->assertUnprocessable();
        $this->postJson("$url/refunds", ['amount' => 1000, 'note' => 'طلب المريض'])->assertUnprocessable();
        $this->assertSame(5000, Invoice::findOrFail($invoice->id)->load('payments')->paid());

        Settlement::query()->delete();
        $this->postJson("$url/payments", ['amount' => $fee - 5000])->assertCreated();
    }

    public function test_consultation_is_not_saved_when_the_rate_is_missing(): void
    {
        Ticket::query()->update(['status' => 'done']);
        $appointment = $this->appointmentToday();
        $appointment->ticket()->create(['status' => 'inConsult']);
        Sanctum::actingAs(User::findOrFail(Doctor::findOrFail(1)->user_id));

        $this->postJson("/api/doctor/queue/{$appointment->id}/finish", ['diagnosis' => 'تشخيص', 'serviceIds' => [4]])
            ->assertUnprocessable();

        $this->assertDatabaseHas('tickets', ['appointment_id' => $appointment->id, 'status' => 'inConsult']);
        $this->assertDatabaseMissing('visits', ['patient_id' => $appointment->patient_id]);
    }

    public function test_receiving_money_and_receipts(): void
    {
        $invoice = $this->appointmentToday()->invoice;
        $fee = $invoice->consultation_fee;
        $this->actAs('accountant');
        $url = "/api/accountant/invoices/{$invoice->id}";

        $row = collect($this->getJson('/api/accountant/invoices')->assertOk()->json('data.items'))->firstWhere('id', $invoice->id);
        $this->assertSame(['unpaid', $fee], [$row['status'], $row['remaining']]);

        $this->postJson("$url/payments", ['amount' => 0])->assertUnprocessable();
        $this->postJson("$url/payments", ['amount' => $fee + 1])->assertUnprocessable();
        $first = $this->postJson("$url/payments", ['amount' => 5000])->assertCreated()
            ->assertJsonPath('data.remaining', $fee - 5000)->json('data.paymentId');
        $this->postJson("$url/payments", ['amount' => $fee - 5000])->assertCreated()->assertJsonPath('data.remaining', 0);
        $this->getJson($url)->assertJsonPath('data.status', 'paid');

        $this->getJson("/api/accountant/payments/$first/receipt")->assertJsonPath('data.paid', 5000)->assertJsonCount(1, 'data.payments');

        $this->postJson("$url/refunds", ['amount' => 1000])->assertUnprocessable();
        $this->postJson("$url/refunds", ['amount' => $fee + 1, 'note' => 'خطأ'])->assertUnprocessable();
        $this->postJson("$url/refunds", ['amount' => 1000, 'note' => 'زيادة بالقبض'])->assertCreated()->assertJsonPath('data.paid', $fee - 1000);
    }

    public function test_cancelled_deposits_early_are_due_back_and_late_are_kept(): void
    {
        $early = $this->appointmentToday('إلغاء مبكر', '16:00');
        $late = $this->appointmentToday('إلغاء متأخر', '17:00');
        $this->actAs('accountant');
        foreach ([$early, $late] as $a) {
            $this->postJson("/api/accountant/invoices/{$a->invoice->id}/payments", ['amount' => 5000])->assertCreated();
        }

        $this->actAs('reception');
        $this->deleteJson("/api/reception/appointments/{$early->id}")->assertJsonPath('data.refundDue', 5000);
        Carbon::setTestNow('2026-12-07 16:30:00');
        $this->deleteJson("/api/reception/appointments/{$late->id}")->assertJsonPath('data.refundDue', 0);

        $this->actAs('accountant');
        $due = fn () => array_column($this->getJson('/api/accountant/refunds-due')->assertOk()->json('data'), 'id');
        $this->assertContains($early->invoice->id, $due());
        $this->assertNotContains($late->invoice->id, $due());

        $this->postJson("/api/accountant/invoices/{$early->invoice->id}/payments", ['amount' => 1000])->assertUnprocessable();
        $this->postJson("/api/accountant/invoices/{$late->invoice->id}/refunds", ['amount' => 5000, 'note' => 'طلب المريض'])->assertUnprocessable();
        $this->postJson("/api/accountant/invoices/{$early->invoice->id}/refunds", ['amount' => 5000, 'note' => 'إلغاء الموعد'])->assertCreated();
        $this->assertNotContains($early->invoice->id, $due());
    }

    public function test_revenue_matches_the_cash_box(): void
    {
        $this->appointmentToday();
        $this->actAs('accountant');
        $box = $this->getJson('/api/accountant/invoices')->json('data.stats');

        $week = $this->getJson('/api/accountant/revenue?period=7')->assertOk()->json('data.series');
        $today = collect($week)->firstWhere('date', '2026-12-07');
        $this->assertSame([$box['total'], $box['paid']], [$today['expected'], $today['collected']]);

        $this->getJson('/api/accountant/revenue?period=months')->assertOk()->assertJsonCount(6, 'data.series');
        $this->getJson('/api/accountant/revenue?period=30')->assertOk();
    }
}
