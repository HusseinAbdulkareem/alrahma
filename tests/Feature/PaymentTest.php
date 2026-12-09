<?php

namespace Tests\Feature;

use App\Models\Appointment;
use App\Models\DoctorAbsence;
use App\Models\Payment;
use App\Models\PaymentSession;
use App\Models\User;
use Carbon\Carbon;
use Laravel\Sanctum\Sanctum;

class PaymentTest extends ApiTestCase
{
    private array $slot;

    protected function setUp(): void
    {
        parent::setUp();
        $this->freeToBook();
        $this->demoAccount();
        $day = $this->getJson('/api/patient/doctors/1/availability?patientId=3')->json('data.days.0');
        $this->slot = ['date' => $day['date'], 'time' => $day['slots'][0]];
    }

    private function hold(int $patientId = 3): array
    {
        return $this->postJson('/api/patient/appointments', ['patientId' => $patientId, 'doctorId' => 1, 'payMode' => 'online'] + $this->slot)
            ->assertCreated()->json('data');
    }

    public function test_only_the_test_card_pays_and_only_once(): void
    {
        $held = $this->hold();
        $url = $held['paymentUrl'];
        $payments = Payment::count();
        $this->get($url)->assertOk()->assertSee('5,000');

        $this->followingRedirects()->payAt($url, '4000 0000 0000 0002')->assertSee('البطاقة مرفوضة');
        $this->followingRedirects()->payAt($url, '5555 5555 5555 4444')->assertSee('بطاقة الاختبار فقط');
        $this->followingRedirects = false;
        $this->post($url, ['card' => '4242424242424242', 'expiry' => '13/30', 'cvv' => '1'])->assertRedirect()->assertSessionHas('error');
        $this->assertNull(session()->getOldInput('card'));
        $this->assertSame($payments, Payment::count());

        $this->payAt($url, '٤٢٤٢ ٤٢٤٢ ٤٢٤٢ ٤٢٤٢')->assertRedirect($url);
        $this->payAt($url)->assertSessionHas('error');
        $this->assertSame($payments + 1, Payment::count());
        $this->assertSame('booked', Appointment::findOrFail($held['id'])->status->value);
        $this->assertSame('4242', PaymentSession::firstOrFail()->card_last4);
    }

    public function test_unpaid_booking_holds_the_time_then_expires(): void
    {
        $held = $this->hold();
        $body = ['patientId' => 4, 'doctorId' => 1, 'payMode' => 'clinic'] + $this->slot;

        $this->postJson('/api/patient/appointments', $body)->assertUnprocessable();
        $this->patchJson("/api/patient/appointments/{$held['id']}", $this->slot)->assertUnprocessable();

        Sanctum::actingAs(User::where('role', 'reception')->firstOrFail());
        $this->assertNotContains($held['id'], array_column($this->getJson("/api/reception/appointments?date={$this->slot['date']}")->json('data.items'), 'id'));
        Sanctum::actingAs(User::where('role', 'accountant')->firstOrFail());
        $invoice = Appointment::findOrFail($held['id'])->invoice;
        $this->postJson("/api/accountant/invoices/{$invoice->id}/payments", ['amount' => 1000])->assertUnprocessable();

        Carbon::setTestNow(now()->addMinutes(16));
        $this->demoAccount();
        $this->get($held['paymentUrl'])->assertSee('انتهت مهلة الدفع');
        $this->assertNull(Appointment::find($held['id']));
        $this->postJson('/api/patient/appointments', $body)->assertCreated();
    }

    public function test_cancelling_frees_the_time(): void
    {
        $first = $this->hold();
        $this->post($first['paymentUrl'].'/cancel')->assertRedirect($first['paymentUrl']);
        $this->payAt($first['paymentUrl'])->assertSessionHas('error');

        $second = $this->hold();
        $this->deleteJson("/api/patient/appointments/{$second['id']}")->assertOk();
        $this->assertNull(Appointment::find($second['id']));

        $third = $this->hold();
        $fourth = $this->hold();
        $this->assertNull(Appointment::find($third['id']));
        $this->assertNotNull(Appointment::find($fourth['id']));
    }

    public function test_doctor_absent_while_paying_takes_no_money(): void
    {
        $held = $this->hold();
        DoctorAbsence::create(['doctor_id' => 1, 'date' => $this->slot['date']]);
        $payments = Payment::count();

        $this->followingRedirects()->payAt($held['paymentUrl'])->assertSee('لم يُخصم منك أي مبلغ');
        $this->assertSame($payments, Payment::count());
    }

    public function test_gateway_is_off_outside_local_testing(): void
    {
        config(['clinic.fake_payment' => false]);
        $this->postJson('/api/patient/appointments', ['patientId' => 3, 'doctorId' => 1, 'payMode' => 'online'] + $this->slot)
            ->assertUnprocessable();
        $this->get('/pay/'.str_repeat('a', 48))->assertNotFound();
    }
}
