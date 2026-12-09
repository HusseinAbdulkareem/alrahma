<?php

return [
    'policies' => [
        'bookingAheadDays' => 14,
        'cancelWindowHours' => 2,
        'noShowLimit' => 3,
        'noShowBlockDays' => 30,
        'depositAmount' => 5000,
        'prescriptionValidityDays' => 30,
        'settlementPeriod' => 'monthly',
        'reminderHours' => 2,
        'usdRate' => 0,
    ],

    'debug_otp' => (bool) env('CLINIC_DEBUG_OTP', false),
    'fake_payment' => (bool) env('CLINIC_FAKE_PAYMENT', false),

    'sms_driver' => env('CLINIC_SMS_DRIVER', 'none'),
    'sms_log' => storage_path('logs/sms.log'),

    'pg_dump' => env('CLINIC_PG_DUMP', 'pg_dump'),

    'portal_url' => env('CLINIC_PORTAL_URL', 'http://localhost:3000'),
];
