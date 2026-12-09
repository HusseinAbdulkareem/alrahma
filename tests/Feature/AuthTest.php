<?php

namespace Tests\Feature;

use App\Models\Account;
use App\Models\Patient;

class AuthTest extends ApiTestCase
{
    public function test_staff_signs_in_with_phone_and_cannot_use_patient_routes(): void
    {
        $password = env('SEED_STAFF_PASSWORD') ?: 'password';

        $this->postJson('/api/auth/login', ['username' => '07700000000', 'password' => 'wrong-one'])
            ->assertUnauthorized()->assertJson(['success' => false]);

        $token = $this->postJson('/api/auth/login', ['username' => '07700000000', 'password' => $password])
            ->assertOk()->assertJsonPath('data.user.role', 'admin')->json('data.token');

        $this->withToken($token)->getJson('/api/auth/me')->assertOk()->assertJsonPath('data.role', 'admin');
        $this->withToken($token)->getJson('/api/patient/family')->assertForbidden();
    }

    public function test_guest_is_rejected(): void
    {
        $this->getJson('/api/patient/appointments')->assertUnauthorized()->assertJson(['success' => false]);
        $this->get('/api/patient/appointments')->assertUnauthorized();
    }

    public function test_existing_patient_signs_in_with_a_code_typed_in_arabic_digits(): void
    {
        $code = $this->postJson('/api/patient/auth/code', ['phone' => '٠٧٩٠٣٣٣٤٤٥٥'])->assertOk()->json('data.debugCode');

        $token = $this->postJson('/api/patient/auth/verify', ['phone' => '07903334455', 'code' => $code])
            ->assertOk()->assertJsonPath('data.needsRegistration', false)->json('data.token');

        $this->withToken($token)->getJson('/api/patient/family')->assertOk()->assertJsonCount(3, 'data');
    }

    public function test_code_stops_working_after_five_wrong_tries(): void
    {
        $code = $this->postJson('/api/patient/auth/code', ['phone' => '07903334455'])->json('data.debugCode');
        $wrong = $code === '0000' ? '1111' : '0000';

        for ($i = 0; $i < 5; $i++) {
            $this->postJson('/api/patient/auth/verify', ['phone' => '07903334455', 'code' => $wrong])->assertUnprocessable();
        }

        $this->postJson('/api/patient/auth/verify', ['phone' => '07903334455', 'code' => $code])->assertUnprocessable();
    }

    public function test_code_is_never_returned_outside_debug_mode(): void
    {
        config(['clinic.debug_otp' => false]);

        $this->postJson('/api/patient/auth/code', ['phone' => '07903334455'])
            ->assertStatus(503)->assertJsonMissingPath('data.debugCode');
    }

    public function test_new_phone_registers_but_cannot_take_someone_elses_file(): void
    {
        $code = $this->postJson('/api/patient/auth/code', ['phone' => '07500000001'])->json('data.debugCode');
        $token = $this->postJson('/api/patient/auth/verify', ['phone' => '07500000001', 'code' => $code])
            ->assertJsonPath('data.needsRegistration', true)->json('data.registrationToken');

        $other = Patient::findOrFail(6);
        $this->postJson('/api/patient/auth/register', [
            'registrationToken' => $token, 'name' => $other->name, 'gender' => $other->gender->value,
            'birthDate' => $other->birth_date->format('Y-m-d'),
        ])->assertUnprocessable();
        $this->assertDatabaseMissing('accounts', ['phone' => '07500000001']);

        $this->postJson('/api/patient/auth/register', [
            'registrationToken' => $token, 'name' => 'مراجع   جديد', 'gender' => 'male', 'birthDate' => '1990-05-01',
        ])->assertCreated();

        $account = Account::where('phone', '07500000001')->firstOrFail();
        $this->assertSame('مراجع جديد', $account->patients()->sole()->name);
    }

    public function test_phone_owner_gets_their_existing_clinic_file(): void
    {
        $file = Patient::findOrFail(6);
        $code = $this->postJson('/api/patient/auth/code', ['phone' => $file->phone])->json('data.debugCode');
        $token = $this->postJson('/api/patient/auth/verify', ['phone' => $file->phone, 'code' => $code])->json('data.registrationToken');

        $this->postJson('/api/patient/auth/register', [
            'registrationToken' => $token, 'name' => $file->name, 'gender' => $file->gender->value,
            'birthDate' => $file->birth_date->format('Y-m-d'),
        ])->assertCreated();

        $this->assertNotNull($file->fresh()->account_id);
        $this->assertSame(1, Patient::where('name', $file->name)->count());
    }
}
