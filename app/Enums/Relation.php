<?php

namespace App\Enums;

enum Relation: string
{
    case Self_ = 'self';
    case Son = 'son';
    case Daughter = 'daughter';
    case Mother = 'mother';
    case Father = 'father';
    case Wife = 'wife';
    case Husband = 'husband';
    case Other = 'other';
}
