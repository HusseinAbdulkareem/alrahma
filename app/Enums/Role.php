<?php

namespace App\Enums;

enum Role: string
{
    case Admin = 'admin';
    case Reception = 'reception';
    case Doctor = 'doctor';
    case Accountant = 'accountant';
    case Lab = 'lab';
    case Pharmacy = 'pharmacy';
}
