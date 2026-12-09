<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['lab_request_id', 'previous', 'reason', 'user_id', 'by_name', 'changed_at'])]
class LabResultChange extends Model
{
    public $timestamps = false;
}
