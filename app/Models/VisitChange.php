<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['visit_id', 'previous', 'reason', 'user_id', 'by_name', 'changed_at'])]
class VisitChange extends Model
{
    public $timestamps = false;

    protected function casts(): array
    {
        return ['previous' => 'array', 'changed_at' => 'datetime'];
    }
}
