<?php

namespace App\Enums;

enum VisitType: string
{
    case New = 'new';
    case FollowUp = 'followUp';
}
