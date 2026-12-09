<?php

namespace App\Http\Controllers\Api\Patient;

use App\Http\Controllers\Controller;
use App\Models\Patient;
use Illuminate\Http\Request;

abstract class PatientController extends Controller
{
    protected function member(Request $request, int|string $patientId): Patient
    {
        return $request->user()->patients()->findOrFail((int) $patientId);
    }

    protected function person(Patient $patient): array
    {
        return [
            'patientId' => $patient->id,
            'relation' => $patient->relation?->value,
            'name' => $patient->name,
            'gender' => $patient->gender->value,
            'birthDate' => $patient->birth_date->format('Y-m-d'),
            'noShowCount' => $patient->noShows(),
        ];
    }
}
