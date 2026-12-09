<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['token', 'appointment_id', 'amount', 'status', 'card_last4', 'expires_at', 'paid_at'])]
class PaymentSession extends Model
{
    public const PENDING = 'pending';

    protected function casts(): array
    {
        return ['expires_at' => 'datetime', 'paid_at' => 'datetime'];
    }

    public function appointment(): BelongsTo
    {
        return $this->belongsTo(Appointment::class);
    }

    public function url(): string
    {
        return route('pay.show', $this->token);
    }
}
