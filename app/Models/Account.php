<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

#[Fillable(['phone'])]
class Account extends Authenticatable
{
    use HasApiTokens, Notifiable;

    public function receivesBroadcastNotificationsOn(): string
    {
        return "account.{$this->id}";
    }

    public function patients(): HasMany
    {
        return $this->hasMany(Patient::class);
    }
}
