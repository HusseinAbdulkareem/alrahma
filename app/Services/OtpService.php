<?php

namespace App\Services;

use App\Exceptions\ClinicException;
use App\Services\Sms\NoSms;
use App\Services\Sms\SmsSender;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;

class OtpService
{
    private const TTL_SECONDS = 300;

    private const MAX_ATTEMPTS = 5;

    public function __construct(private SmsSender $sms) {}

    public function send(string $phone): ?string
    {
        $debug = config('clinic.debug_otp') && app()->environment(['local', 'testing']);

        if (! $debug && $this->sms instanceof NoSms) {
            throw new ClinicException('otpUnavailable', 503);
        }

        foreach ([["otp-send:$phone", 3, 600], ["otp-day:$phone", 10, 86400]] as [$key, $max, $decay]) {
            if (RateLimiter::tooManyAttempts($key, $max)) {
                throw new ClinicException('tooMany', 429);
            }
            RateLimiter::hit($key, $decay);
        }

        $code = str_pad((string) random_int(0, 9999), 4, '0', STR_PAD_LEFT);
        Cache::put("otp:$phone", Hash::make($code), self::TTL_SECONDS);
        RateLimiter::clear("otp-try:$phone");

        if (! $this->sms instanceof NoSms) {
            $this->sms->send($phone, __('clinic.otpMessage', ['code' => $code], 'ar'));
        }

        return $debug ? $code : null;
    }

    public function verify(string $phone, string $code): void
    {
        $hash = Cache::get("otp:$phone");

        if (! $hash || RateLimiter::tooManyAttempts("otp-try:$phone", self::MAX_ATTEMPTS)) {
            throw new ClinicException('otpExpired');
        }

        RateLimiter::hit("otp-try:$phone", self::TTL_SECONDS);

        if (! Hash::check($code, $hash)) {
            throw new ClinicException('otpWrong');
        }

        Cache::forget("otp:$phone");
        RateLimiter::clear("otp-try:$phone");
    }
}
