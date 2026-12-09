<?php

namespace App\Exceptions;

use RuntimeException;

class ClinicException extends RuntimeException
{
    public function __construct(string $key, public readonly int $status = 422, array $replace = [])
    {
        parent::__construct(__("clinic.$key", $replace));
    }
}
