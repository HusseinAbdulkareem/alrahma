<?php

namespace App\Models;

use App\Enums\AppointmentStatus;
use App\Enums\TicketStatus;
use App\Enums\VisitType;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

#[Fillable(['patient_id', 'doctor_id', 'date', 'time', 'visit_type', 'status', 'deposit_forfeited', 'reminded_at'])]
class Appointment extends Model
{
    protected function casts(): array
    {
        return ['date' => 'date:Y-m-d', 'visit_type' => VisitType::class, 'status' => AppointmentStatus::class, 'deposit_forfeited' => 'boolean', 'reminded_at' => 'datetime'];
    }

    public function patient(): BelongsTo
    {
        return $this->belongsTo(Patient::class);
    }

    public function doctor(): BelongsTo
    {
        return $this->belongsTo(Doctor::class);
    }

    public function ticket(): HasOne
    {
        return $this->hasOne(Ticket::class);
    }

    public function invoice(): HasOne
    {
        return $this->hasOne(Invoice::class);
    }

    public function paymentSession(): HasOne
    {
        return $this->hasOne(PaymentSession::class)->latestOfMany();
    }

    public function startsAt(): CarbonImmutable
    {
        return CarbonImmutable::parse($this->date->format('Y-m-d').' '.$this->time);
    }

    public function displayStatus(): string
    {
        if (in_array($this->status, [AppointmentStatus::Cancelled, AppointmentStatus::NeedsRebook], true)) {
            return $this->status->value;
        }

        return $this->ticket?->status->value ?? $this->status->value;
    }

    public function canModify(): bool
    {
        if ($this->status === AppointmentStatus::NeedsRebook) {
            return true;
        }

        return $this->displayStatus() === TicketStatus::Booked->value && ! $this->isLate();
    }

    public function isLate(): bool
    {
        return now()->addHours(Setting::policies()['cancelWindowHours'])->gt($this->startsAt());
    }

    public function paidAmount(): int
    {
        return $this->invoice?->paid() ?? 0;
    }

    public function totalAmount(): int
    {
        return $this->invoice?->total() ?? 0;
    }
}
