<?php

namespace App\Services;

use App\Models\Appointment;
use App\Models\Doctor;
use App\Models\Patient;
use App\Models\User;
use App\Notifications\ClinicNotification;
use Illuminate\Support\Facades\DB;
use Throwable;

class Notifier
{
    public static function patient(Patient $patient, string $kind, array $params = []): bool
    {
        if (! $patient->account_id) {
            return false;
        }

        self::send([$patient->account()->first()], $kind, ['patient' => $patient->name] + $params);

        return true;
    }

    public static function role(string $role, string $kind, array $params = []): void
    {
        self::send(User::where('role', $role)->where('is_active', true)->get()->all(), $kind, $params);
    }

    public static function doctor(Doctor $doctor, string $kind, array $params = []): void
    {
        $user = $doctor->user_id ? User::where('is_active', true)->find($doctor->user_id) : null;

        self::send(array_filter([$user]), $kind, $params);
    }

    public static function about(Appointment $appointment): array
    {
        return [
            'patient' => $appointment->patient->name,
            'doctor' => $appointment->doctor->name,
            'date' => $appointment->date->format('Y-m-d'),
            'time' => substr($appointment->time, 0, 5),
            'appointmentId' => $appointment->id,
        ];
    }

    private static function send(array $recipients, string $kind, array $params): void
    {
        DB::afterCommit(function () use ($recipients, $kind, $params) {
            foreach ($recipients as $recipient) {
                try {
                    $recipient->notify(new ClinicNotification($kind, $params));
                } catch (Throwable $e) {
                    report($e);
                }
            }
        });
    }
}
