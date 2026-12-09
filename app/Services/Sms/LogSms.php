<?php

namespace App\Services\Sms;

class LogSms implements SmsSender
{
    public function send(string $phone, string $message): void
    {
        file_put_contents(config('clinic.sms_log'), '['.now()->format('Y-m-d H:i:s')."] $phone: $message\n", FILE_APPEND | LOCK_EX);
    }
}
