<?php

namespace App\Services;

use App\Enums\AppointmentStatus;
use App\Enums\TicketStatus;
use App\Exceptions\ClinicException;
use App\Models\Appointment;
use Closure;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class QueueService
{
    private const ORDER = ['inConsult' => 0, 'waiting' => 1, 'booked' => 2, 'done' => 3, 'noShow' => 4];

    public function today(?int $doctorId = null): Collection
    {
        return Appointment::with(['patient', 'doctor', 'ticket', 'invoice.payments', 'invoice.services.labRequest'])
            ->whereDate('date', today())
            ->whereIn('status', [AppointmentStatus::Booked, AppointmentStatus::WalkIn])
            ->when($doctorId, fn ($q) => $q->where('doctor_id', $doctorId))
            ->get()
            ->sortBy(function (Appointment $a) {
                $status = $a->displayStatus();
                $walkInLast = $status === 'waiting' && $a->status === AppointmentStatus::WalkIn;

                return sprintf('%d%d%s', self::ORDER[$status] ?? 9, $walkInLast, $a->time);
            })
            ->values();
    }

    public function carriedOver(int $doctorId): Collection
    {
        return Appointment::with(['patient', 'doctor', 'ticket'])
            ->where('doctor_id', $doctorId)
            ->whereDate('date', '<', today())
            ->whereIn('status', [AppointmentStatus::Booked, AppointmentStatus::WalkIn])
            ->whereHas('ticket', fn ($q) => $q->where('status', TicketStatus::InConsult))
            ->orderBy('date')->orderBy('time')
            ->get();
    }

    public function positions(Collection $rows): array
    {
        $positions = [];
        foreach ($rows->filter(fn ($a) => $a->displayStatus() === 'waiting')->groupBy('doctor_id') as $group) {
            foreach ($group->values() as $index => $appointment) {
                $positions[$appointment->id] = $index + 1;
            }
        }

        return $positions;
    }

    public function placeOf(Appointment $appointment): ?array
    {
        if ($appointment->displayStatus() !== TicketStatus::Waiting->value) {
            return null;
        }

        $rows = $this->today($appointment->doctor_id);
        $inside = $rows->filter(fn ($a) => $a->displayStatus() === 'inConsult')->count();
        $ahead = $inside + ($this->positions($rows)[$appointment->id] ?? 1) - 1;

        return [
            'position' => $ahead + 1,
            'ahead' => $ahead,
            'waitMinutes' => $ahead * $appointment->doctor->follow_up_minutes,
        ];
    }

    public function checkIn(Appointment $appointment): void
    {
        $this->whileExpected($appointment, fn (Appointment $a) => $a->ticket()->updateOrCreate(
            [], ['status' => TicketStatus::Waiting, 'arrived_at' => now()->format('H:i')],
        ));
    }

    public function noShow(Appointment $appointment): void
    {
        $this->whileExpected($appointment, function (Appointment $a) {
            $a->ticket()->updateOrCreate([], ['status' => TicketStatus::NoShow, 'counted' => true]);
            $a->update(['deposit_forfeited' => true]);
            $a->patient->addNoShow();
        });
    }

    public function undo(Appointment $appointment): Appointment
    {
        return DB::transaction(function () use ($appointment) {
            $fresh = Appointment::with(['ticket', 'patient', 'doctor', 'invoice.payments'])
                ->whereKey($appointment->id)->lockForUpdate()->firstOrFail();
            $status = $fresh->displayStatus();
            $today = $fresh->date->isToday();

            if ($status === TicketStatus::NoShow->value && ($today || $fresh->ticket->counted)) {
                if ($fresh->ticket->counted) {
                    $fresh->patient->removeNoShow();
                }

                $today ? $fresh->ticket->delete() : $fresh->ticket->update(['counted' => false]);
                $fresh->update(['deposit_forfeited' => ! $today]);
            } elseif ($status === TicketStatus::Waiting->value && $today) {
                $fresh->ticket->delete();

                if ($fresh->status === AppointmentStatus::WalkIn) {
                    $fresh->update(['status' => AppointmentStatus::Cancelled]);
                }
            } else {
                throw new ClinicException('nothingToUndo');
            }

            return $fresh->unsetRelation('ticket');
        });
    }

    private function whileExpected(Appointment $appointment, Closure $action): void
    {
        DB::transaction(function () use ($appointment, $action) {
            $fresh = Appointment::whereKey($appointment->id)->lockForUpdate()->firstOrFail();

            if (! $fresh->date->isToday() || $fresh->displayStatus() !== TicketStatus::Booked->value) {
                throw new ClinicException('notExpected');
            }

            $action($fresh);
        });
    }
}
