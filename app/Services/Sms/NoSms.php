<?php

namespace App\Services\Sms;

use App\Exceptions\ClinicException;

class NoSms implements SmsSender
{
    public function send(string $phone, string $message): void
    {
        throw new ClinicException('otpUnavailable', 503);
    }
}
