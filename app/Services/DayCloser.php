<?php

namespace App\Services;

use App\Enums\AppointmentStatus;
use App\Enums\TicketStatus;
use App\Models\Appointment;
use Illuminate\Support\Facades\DB;

class DayCloser
{
    public function close(): void
    {
        Appointment::whereIn('status', [AppointmentStatus::Booked, AppointmentStatus::WalkIn])
            ->whereDate('date', '<', today())
            ->where(fn ($q) => $q->doesntHave('ticket')
                ->orWhereHas('ticket', fn ($t) => $t->whereIn('status', [TicketStatus::Booked, TicketStatus::Waiting])))
            ->pluck('id')
            ->each(fn (int $id) => $this->closeOne($id));
    }

    private function closeOne(int $id): void
    {
        DB::transaction(function () use ($id) {
            $a = Appointment::with(['ticket', 'patient', 'doctor', 'invoice.payments'])->whereKey($id)->lockForUpdate()->first();

            match ($a?->displayStatus()) {
                TicketStatus::Booked->value => $this->markMissed($a),
                TicketStatus::Waiting->value => $this->cancelUnseen($a),
                default => null,
            };
        });
    }

    private function markMissed(Appointment $a): void
    {
        $a->ticket()->updateOrCreate([], ['status' => TicketStatus::NoShow]);
        $a->update(['deposit_forfeited' => true]);
    }

    private function cancelUnseen(Appointment $a): void
    {
        $a->update(['status' => AppointmentStatus::Cancelled]);

        if ($a->paidAmount() > 0) {
            Notifier::role('accountant', 'refundDue', ['amount' => number_format($a->paidAmount())] + Notifier::about($a));
        }
    }
}
