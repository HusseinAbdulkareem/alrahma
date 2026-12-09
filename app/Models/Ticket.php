<?php

namespace App\Models;

use App\Enums\TicketStatus;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['appointment_id', 'status', 'arrived_at', 'counted'])]
class Ticket extends Model
{
    protected function casts(): array
    {
        return ['status' => TicketStatus::class];
    }
}
