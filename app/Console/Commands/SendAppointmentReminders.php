<?php

namespace App\Console\Commands;

use App\Enums\AppointmentStatus;
use App\Models\Appointment;
use App\Models\Setting;
use App\Services\Notifier;
use Illuminate\Console\Command;

class SendAppointmentReminders extends Command
{
    protected $signature = 'clinic:send-reminders';

    protected $description = 'تذكير المراجعين بمواعيدهم القريبة';

    public function handle(): int
    {
        $hours = (int) Setting::policies()['reminderHours'];

        if ($hours <= 0) {
            return self::SUCCESS;
        }

        $sent = 0;

        Appointment::with('patient', 'doctor')
            ->where('status', AppointmentStatus::Booked)
            ->whereNull('reminded_at')
            ->whereBetween('date', [today()->format('Y-m-d'), now()->addHours($hours)->format('Y-m-d')])
            ->get()
            ->filter(fn (Appointment $a) => $a->startsAt()->gt(now()) && $a->startsAt()->lte(now()->addHours($hours)))
            ->each(function (Appointment $a) use (&$sent) {
                $a->forceFill(['reminded_at' => now()])->save();
                $sent += Notifier::patient($a->patient, 'appointmentReminder', Notifier::about($a)) ? 1 : 0;
            });

        $this->info("أُرسل $sent تذكير");

        return self::SUCCESS;
    }
}
