<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['name', 'category', 'price', 'currency', 'is_active', 'result_kind', 'result_unit', 'result_min', 'result_max'])]
class Service extends Model
{
    protected function casts(): array
    {
        return ['is_active' => 'boolean', 'result_min' => 'float', 'result_max' => 'float'];
    }
}
