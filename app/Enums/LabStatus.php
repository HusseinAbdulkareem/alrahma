<?php

namespace App\Enums;

enum LabStatus: string
{
    case Pending = 'pending';
    case Draft = 'draft';
    case Confirmed = 'confirmed';
    case Cancelled = 'cancelled';
}
