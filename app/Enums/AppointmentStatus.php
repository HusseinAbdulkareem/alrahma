<?php

namespace App\Enums;

enum AppointmentStatus: string
{
    case Booked = 'booked';
    case PendingPayment = 'pendingPayment';
    case Cancelled = 'cancelled';
    case NeedsRebook = 'needsRebook';
    case WalkIn = 'walkIn';
}
