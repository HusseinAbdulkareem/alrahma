<?php

namespace App\Http\Controllers\Api\Doctor;

use App\Exceptions\ClinicException;
use App\Http\Controllers\Controller;
use App\Models\Doctor;
use Illuminate\Http\Request;

abstract class DoctorController extends Controller
{
    protected function doctor(Request $request): Doctor
    {
        return $request->user()->doctor ?? throw new ClinicException('forbidden', 403);
    }
}
