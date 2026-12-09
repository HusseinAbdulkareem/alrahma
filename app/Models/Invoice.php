<?php

namespace App\Models;

use App\Enums\AppointmentStatus;
use App\Enums\LabStatus;
use App\Enums\TicketStatus;
use App\Exceptions\ClinicException;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['appointment_id', 'lab_request_id', 'consultation_fee', 'clinic_share', 'discount', 'discount_reason'])]
class Invoice extends Model
{
    public function services(): HasMany
    {
        return $this->hasMany(InvoiceService::class);
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }

    public function appointment(): BelongsTo
    {
        return $this->belongsTo(Appointment::class);
    }

    public function labRequest(): BelongsTo
    {
        return $this->belongsTo(LabRequest::class);
    }

    public function addService(Service $service, ?int $labRequestId = null): void
    {
        $line = ['service_id' => $service->id, 'price' => $service->price, 'currency' => 'IQD', 'lab_request_id' => $labRequestId];

        if ($service->currency === 'USD') {
            $rate = Setting::policies()['usdRate'];

            if ($rate <= 0) {
                throw new ClinicException('noUsdRate');
            }

            $line = ['price' => $service->price * $rate, 'usd_price' => $service->price, 'usd_rate' => $rate] + $line;
        }

        $this->services()->create($line);
    }

    public function gross(): int
    {
        return $this->consultation_fee + (int) $this->services->sum('price');
    }

    public function total(): int
    {
        return max(0, $this->gross() - $this->discount);
    }

    public function paid(): int
    {
        return (int) $this->payments->sum('amount');
    }

    public function earned(): int
    {
        $consultation = in_array($this->appointment?->ticket?->status, [TicketStatus::InConsult, TicketStatus::Done], true)
            ? $this->consultation_fee : 0;

        $labs = $this->services
            ->filter(fn ($s) => in_array($s->labRequest?->status, [LabStatus::Draft, LabStatus::Confirmed], true))
            ->sum('price');

        return $consultation + (int) $labs;
    }

    public function refundable(): int
    {
        return max(0, $this->paid() - max(0, $this->earned() - $this->discount));
    }

    public function day(): string
    {
        return $this->appointment
            ? $this->appointment->date->format('Y-m-d')
            : $this->labRequest->requested_at->format('Y-m-d');
    }

    public function patient(): Patient
    {
        return $this->appointment?->patient ?? $this->labRequest->patient;
    }

    public function doctorName(): ?string
    {
        return $this->appointment?->doctor->name ?? $this->labRequest?->doctor?->name;
    }

    public function isVoid(): bool
    {
        if (! $this->appointment) {
            return $this->labRequest?->status === LabStatus::Cancelled;
        }

        return in_array($this->appointment->status, [AppointmentStatus::Cancelled, AppointmentStatus::NeedsRebook, AppointmentStatus::PendingPayment], true)
            || $this->appointment->ticket?->status === TicketStatus::NoShow;
    }
}
