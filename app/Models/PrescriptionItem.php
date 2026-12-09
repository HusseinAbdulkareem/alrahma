<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['prescription_id', 'name', 'dose', 'qty', 'dispensed_qty', 'unit_price', 'medicine_id'])]
class PrescriptionItem extends Model
{
    public $timestamps = false;

    public function medicine(): BelongsTo
    {
        return $this->belongsTo(Medicine::class);
    }

    public function dispenseLines(): HasMany
    {
        return $this->hasMany(PrescriptionDispenseLine::class);
    }

    public function remaining(): int
    {
        return $this->qty - (int) $this->dispensed_qty;
    }

    public function lineTotal(): int
    {
        return (int) $this->dispenseLines->sum(fn ($l) => $l->qty * $l->unit_price);
    }

    public function lastPrice(): ?int
    {
        return $this->dispenseLines->last()?->unit_price;
    }
}
