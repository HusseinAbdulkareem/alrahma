<?php

namespace App\Models;

use App\Exceptions\ClinicException;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['patient_id', 'doctor_id', 'issued_at', 'dispensed_at', 'dispensed_by', 'cancelled_at'])]
class Prescription extends Model
{
    protected function casts(): array
    {
        return ['issued_at' => 'datetime', 'dispensed_at' => 'datetime', 'cancelled_at' => 'datetime'];
    }

    public function doctor(): BelongsTo
    {
        return $this->belongsTo(Doctor::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(PrescriptionItem::class)->orderBy('id');
    }

    public function patient(): BelongsTo
    {
        return $this->belongsTo(Patient::class);
    }

    public function dispenses(): HasMany
    {
        return $this->hasMany(PrescriptionDispense::class)->orderBy('dispensed_at')->orderBy('id');
    }

    public function dispenser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'dispensed_by');
    }

    public function validUntil(): CarbonImmutable
    {
        return CarbonImmutable::parse($this->issued_at)->startOfDay()
            ->addDays(Setting::policies()['prescriptionValidityDays']);
    }

    public static function linesFrom(array $items): array
    {
        $available = Medicine::available()->whereIn('id', array_column($items, 'medicineId'))->get()->keyBy('id');

        return array_map(function ($item) use ($available) {
            $medicine = $available[$item['medicineId']] ?? throw new ClinicException('medicineUnavailable');

            return ['name' => $medicine->name, 'dose' => $item['dose'] ?? null, 'qty' => $item['qty'], 'medicine_id' => $medicine->id];
        }, $items);
    }

    public function total(): int
    {
        return (int) $this->items->sum(fn ($i) => $i->lineTotal());
    }

    public function hasDispensedSome(): bool
    {
        return $this->items->contains(fn ($i) => (int) $i->dispensed_qty > 0);
    }

    public function status(): string
    {
        if ($this->cancelled_at) {
            return 'cancelled';
        }

        if ($this->dispensed_at) {
            return 'dispensed';
        }

        if ($this->validUntil()->lt(today())) {
            return 'expired';
        }

        return $this->hasDispensedSome() ? 'partial' : 'ready';
    }
}
