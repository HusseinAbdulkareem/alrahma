<?php

namespace App\Providers;

use App\Services\Sms\LogSms;
use App\Services\Sms\NoSms;
use App\Services\Sms\SmsSender;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->bind(SmsSender::class, fn () => match (config('clinic.sms_driver')) {
            'log' => new LogSms,
            default => new NoSms,
        });
    }

    public function boot(): void {}
}
