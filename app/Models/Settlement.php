<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['doctor_id', 'period', 'visits', 'is_paid', 'paid_at', 'collected', 'clinic_share'])]
class Settlement extends Model
{
    public $timestamps = false;
}
