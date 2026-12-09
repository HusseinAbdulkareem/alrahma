<?php

namespace App\Services;

use App\Enums\AppointmentStatus;
use App\Enums\TicketStatus;
use App\Models\Appointment;
use App\Models\Doctor;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class Rebooker
{
    public function __construct(private PaymentGateway $gateway) {}

    public function doctorStopped(Doctor $doctor): Collection
    {
        return $this->move($this->upcoming($doctor));
    }

    public function scheduleChanged(Doctor $doctor): Collection
    {
        $doctor->load('schedules');

        return $this->move($this->upcoming($doctor)->reject(fn (Appointment $a) => $this->fits($doctor, $a)));
    }

    private function upcoming(Doctor $doctor): Collection
    {
        return Appointment::with('patient', 'doctor', 'ticket', 'paymentSession')
            ->where('doctor_id', $doctor->id)
            ->whereIn('status', [AppointmentStatus::Booked, AppointmentStatus::PendingPayment])
            ->whereDate('date', '>=', today())
            ->orderBy('date')->orderBy('time')
            ->get()
            ->filter(fn (Appointment $a) => in_array($a->displayStatus(), [TicketStatus::Booked->value, AppointmentStatus::PendingPayment->value], true))
            ->values();
    }

    private function fits(Doctor $doctor, Appointment $a): bool
    {
        $start = $this->minutes($a->time);
        $end = $start + $doctor->visitMinutes($a->visit_type);

        return $doctor->schedules->where('day', strtolower($a->date->format('D')))
            ->contains(fn ($s) => $this->minutes($s->from_time) <= $start && $end <= $this->minutes($s->to_time));
    }

    private function move(Collection $appointments): Collection
    {
        return $appointments->map(function (Appointment $a) {
            if ($a->status === AppointmentStatus::PendingPayment) {
                $this->gateway->release($a->paymentSession);

                return null;
            }

            DB::transaction(fn () => $a->update(['status' => AppointmentStatus::NeedsRebook]));

            return [
                'appointmentId' => $a->id,
                'patient' => $a->patient->name,
                'phone' => $a->patient->phone,
                'date' => $a->date->format('Y-m-d'),
                'time' => substr($a->time, 0, 5),
                'notified' => Notifier::patient($a->patient, 'mustRebook', Notifier::about($a)),
            ];
        })->filter()->values();
    }

    private function minutes(string $time): int
    {
        [$hours, $minutes] = explode(':', $time);

        return (int) $hours * 60 + (int) $minutes;
    }
}
