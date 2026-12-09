<?php

namespace App\Providers;

use App\Services\Sms\LogSms;
use App\Services\Sms\NoSms;
use App\Services\Sms\SmsSender;
use Illuminate\Foundation\DevCommands;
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

    public function boot(): void
    {
        DevCommands::artisan('serve --host=0.0.0.0 --port=8000', 'api');
        DevCommands::artisan('reverb:start', 'reverb');
        DevCommands::artisan('schedule:work', 'schedule');
        DevCommands::only('api', 'reverb', 'schedule', 'queue');
    }
}
