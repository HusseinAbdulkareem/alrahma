<?php

use App\Services\DayCloser;
use App\Services\PaymentGateway;
use Illuminate\Support\Facades\Schedule;

Schedule::command('clinic:backup')->dailyAt('02:00');
Schedule::command('clinic:send-reminders')->everyFiveMinutes();
Schedule::command('clinic:medicine-alerts')->dailyAt('08:00');
Schedule::call(fn () => app(DayCloser::class)->close())->dailyAt('00:05')->name('close-stale-days');
Schedule::call(fn () => app(PaymentGateway::class)->releaseExpired())->everyMinute()->name('release-expired-payments');
