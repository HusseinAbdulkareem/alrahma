<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['user_id', 'user_name', 'role', 'action', 'target', 'created_at'])]
class AuditLog extends Model
{
    public $timestamps = false;
}
