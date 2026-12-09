<?php

namespace App\Models;

use App\Services\Notifier;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['name', 'unit_price', 'stock', 'expires_at', 'is_active'])]
class Medicine extends Model
{
    public const LOW_STOCK = 10;

    public const EXPIRING_DAYS = 30;

    protected function casts(): array
    {
        return ['expires_at' => 'date:Y-m-d', 'is_active' => 'boolean'];
    }

    public function scopeAvailable(Builder $query): Builder
    {
        return $query->where('is_active', true)->where('stock', '>', 0)->whereDate('expires_at', '>=', today());
    }

    public function withdraw(int $qty): void
    {
        $before = $this->stock;
        $this->decrement('stock', $qty);
        $after = $this->stock;

        if ($before > self::LOW_STOCK && $after <= self::LOW_STOCK || $before > 0 && $after === 0) {
            Notifier::role('pharmacy', $after === 0 ? 'medicineOut' : 'medicineLow', ['drug' => $this->name, 'stock' => $after]);
        }
    }

    public function isExpired(): bool
    {
        return $this->expires_at->lt(today());
    }

    public function status(): string
    {
        return match (true) {
            ! $this->is_active => 'inactive',
            $this->isExpired() => 'expired',
            $this->stock === 0 => 'out',
            $this->stock <= self::LOW_STOCK => 'low',
            $this->expires_at->lte(today()->addDays(self::EXPIRING_DAYS)) => 'expiring',
            default => 'ok',
        };
    }
}
