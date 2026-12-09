<?php

namespace Tests\Feature;

use App\Enums\AppointmentStatus;
use App\Models\Account;
use App\Models\Appointment;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

abstract class ApiTestCase extends TestCase
{
    use RefreshDatabase;

    protected $seed = true;

    protected function setUp(): void
    {
        Carbon::setTestNow('2026-12-07 08:00:00');
        parent::setUp();
        config(['clinic.debug_otp' => true, 'clinic.fake_payment' => true]);
    }

    protected function demoAccount(): Account
    {
        $account = Account::where('phone', '07903334455')->firstOrFail();
        Sanctum::actingAs($account);

        return $account;
    }

    protected function freeToBook(int $patientId = 3): void
    {
        Appointment::where('patient_id', $patientId)->whereDate('date', '>=', today())
            ->update(['status' => AppointmentStatus::Cancelled]);
    }

    protected function payAt(string $url, string $card = '4242 4242 4242 4242')
    {
        return $this->post($url, ['card' => $card, 'expiry' => '12/30', 'cvv' => '123']);
    }
}
