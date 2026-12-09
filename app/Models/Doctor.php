<?php

namespace App\Models;

use App\Enums\VisitType;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['user_id', 'name', 'specialty', 'phone', 'new_visit_minutes', 'follow_up_minutes', 'consultation_fee', 'clinic_share', 'is_active'])]
class Doctor extends Model
{
    protected function casts(): array
    {
        return ['is_active' => 'boolean'];
    }

    public function schedules(): HasMany
    {
        return $this->hasMany(Schedule::class);
    }

    public function appointments(): HasMany
    {
        return $this->hasMany(Appointment::class);
    }

    public function visitMinutes(VisitType $type): int
    {
        return $type === VisitType::New ? $this->new_visit_minutes : $this->follow_up_minutes;
    }
}
