<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['patient_id', 'user_id', 'user_name', 'role', 'basis', 'accessed_at'])]
class FileAccess extends Model
{
    public $timestamps = false;
}
