<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['key', 'value'])]
class Setting extends Model
{
    public $timestamps = false;

    public $incrementing = false;

    protected $primaryKey = 'key';

    protected $keyType = 'string';

    public static function policies(): array
    {
        $saved = static::pluck('value', 'key')->map(fn ($v) => ctype_digit((string) $v) ? (int) $v : $v)->all();

        return array_merge(config('clinic.policies'), $saved);
    }
}
