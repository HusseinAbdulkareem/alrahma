<?php

namespace App\Http\Controllers\Api\Patient;

use App\Enums\Relation;
use App\Exceptions\ClinicException;
use App\Models\Account;
use App\Models\Patient;
use App\Services\OtpService;
use App\Support\Input;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class AuthController extends PatientController
{
    private const PHONE = ['required', 'regex:/^07\d{9}$/'];

    public function sendCode(Request $request, OtpService $otp): JsonResponse
    {
        $request->merge(['phone' => Input::digits($request->input('phone'))]);
        ['phone' => $phone] = $request->validate(['phone' => self::PHONE]);

        $code = $otp->send($phone);

        return $this->ok(['debugCode' => $code], __('clinic.otpSent'));
    }

    public function verify(Request $request, OtpService $otp): JsonResponse
    {
        $request->merge([
            'phone' => Input::digits($request->input('phone')),
            'code' => Input::digits($request->input('code')),
        ]);
        $data = $request->validate(['phone' => self::PHONE, 'code' => 'required|digits:4']);

        $otp->verify($data['phone'], $data['code']);

        $account = Account::where('phone', $data['phone'])->first();

        if ($account) {
            return $this->ok(['needsRegistration' => false] + $this->session($account));
        }

        $token = Str::random(40);
        Cache::put("register:$token", $data['phone'], now()->addMinutes(15));

        return $this->ok(['needsRegistration' => true, 'registrationToken' => $token]);
    }

    public function register(Request $request): JsonResponse
    {
        $request->merge(['name' => Input::name($request->input('name'))]);
        $data = $request->validate([
            'registrationToken' => 'required|string',
            'name' => 'required|string|min:3|max:100',
            'gender' => 'required|in:male,female',
            'birthDate' => 'required|date_format:Y-m-d|after:1900-01-01|before_or_equal:today',
        ]);

        $key = "register:{$data['registrationToken']}";
        $phone = Cache::get($key) ?? throw new ClinicException('registrationExpired');

        $account = DB::transaction(function () use ($data, $phone) {
            $account = Account::firstOrCreate(['phone' => $phone]);

            if (! $account->patients()->where('relation', Relation::Self_)->exists()) {
                Patient::attachTo($account, Relation::Self_, $data);
            }

            return $account;
        });

        Cache::forget($key);

        return $this->ok($this->session($account), status: 201);
    }

    private function session(Account $account): array
    {
        return [
            'token' => $account->createToken('portal', ['*'], now()->addDays(30))->plainTextToken,
            'user' => ['id' => $account->id, 'phone' => $account->phone, 'role' => 'patient'],
        ];
    }
}
