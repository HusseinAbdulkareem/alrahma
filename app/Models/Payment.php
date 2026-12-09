<?php

namespace App\Models;

use App\Enums\PaymentKind;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['invoice_id', 'kind', 'amount', 'paid_at', 'user_id', 'by_name', 'note'])]
class Payment extends Model
{
    protected function casts(): array
    {
        return ['kind' => PaymentKind::class, 'paid_at' => 'datetime'];
    }

    public function invoice(): BelongsTo
    {
        return $this->belongsTo(Invoice::class);
    }
}
