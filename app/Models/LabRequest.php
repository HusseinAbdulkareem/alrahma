<?php

namespace App\Models;

use App\Enums\LabStatus;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

#[Fillable(['patient_id', 'doctor_id', 'service_id', 'requested_at', 'status', 'result_value', 'result_file', 'result_path', 'result_kind', 'result_unit', 'result_min', 'result_max'])]
#[Hidden(['result_path'])]
class LabRequest extends Model
{
    protected function casts(): array
    {
        return ['status' => LabStatus::class, 'requested_at' => 'datetime', 'result_min' => 'float', 'result_max' => 'float'];
    }

    protected static function booted(): void
    {
        static::creating(function (LabRequest $request) {
            if ($request->result_kind === null && ($service = Service::find($request->service_id))) {
                $request->fill($service->only(['result_kind', 'result_unit', 'result_min', 'result_max']));
            }
        });
    }

    public function reference(): array
    {
        return ['kind' => $this->result_kind, 'unit' => $this->result_unit, 'min' => $this->result_min, 'max' => $this->result_max];
    }

    public function doctor(): BelongsTo
    {
        return $this->belongsTo(Doctor::class);
    }

    public function service(): BelongsTo
    {
        return $this->belongsTo(Service::class);
    }

    public function invoiceLine(): HasOne
    {
        return $this->hasOne(InvoiceService::class);
    }

    public function isPaid(): bool
    {
        $invoice = $this->invoiceLine?->invoice;

        return $invoice === null || $invoice->paid() >= $invoice->total();
    }

    public function changes(): HasMany
    {
        return $this->hasMany(LabResultChange::class);
    }

    public function patient(): BelongsTo
    {
        return $this->belongsTo(Patient::class);
    }

    public function formattedResult(): string
    {
        return $this->result_kind === 'number'
            ? trim($this->result_value.' '.$this->result_unit)
            : (string) $this->result_file;
    }

    public function isAbnormal(): bool
    {
        if ($this->result_kind !== 'number' || ! is_numeric($this->result_value)) {
            return false;
        }

        $value = (float) $this->result_value;

        return ($this->result_min !== null && $value < $this->result_min)
            || ($this->result_max !== null && $value > $this->result_max);
    }

    public function downloadResult(): StreamedResponse
    {
        abort_unless($this->result_path && Storage::disk('local')->exists($this->result_path), 404);

        return Storage::disk('local')->download($this->result_path, $this->result_file);
    }
}
