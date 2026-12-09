<?php

namespace App\Enums;

enum TicketStatus: string
{
    case Booked = 'booked';
    case Waiting = 'waiting';
    case InConsult = 'inConsult';
    case Done = 'done';
    case NoShow = 'noShow';
}
