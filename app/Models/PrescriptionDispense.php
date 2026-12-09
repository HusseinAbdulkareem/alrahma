<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['prescription_id', 'dispensed_by', 'dispensed_at', 'total'])]
class PrescriptionDispense extends Model
{
    public $timestamps = false;

    protected function casts(): array
    {
        return ['dispensed_at' => 'datetime'];
    }

    public function prescription(): BelongsTo
    {
        return $this->belongsTo(Prescription::class);
    }

    public function dispenser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'dispensed_by');
    }

    public function lines(): HasMany
    {
        return $this->hasMany(PrescriptionDispenseLine::class, 'dispense_id');
    }
}
