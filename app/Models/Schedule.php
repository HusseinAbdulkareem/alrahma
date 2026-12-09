<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['doctor_id', 'day', 'from_time', 'to_time'])]
class Schedule extends Model
{
    public $timestamps = false;
}
