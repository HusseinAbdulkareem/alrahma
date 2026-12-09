<?php

namespace App\Http\Controllers\Api\Doctor;

use App\Services\SettlementService;
use App\Support\SettlementPeriod;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AccountController extends DoctorController
{
    public function index(Request $request, SettlementService $settlements): JsonResponse
    {
        $data = $request->validate(['period' => ['nullable', 'string', fn ($a, $v, $fail) => SettlementPeriod::valid($v) || $fail('invalid')]]);
        $doctor = $this->doctor($request);
        $period = $data['period'] ?? SettlementPeriod::keyFor(today());

        return $this->ok([
            'period' => $period,
            'periods' => SettlementPeriod::recent(),
            'ended' => SettlementPeriod::ended($period),
            'payableFrom' => SettlementPeriod::payableFrom($period)->format('Y-m-d'),
            'daysLeft' => SettlementPeriod::daysUntilPayable($period),
            'summary' => $settlements->row($doctor, $period),
            'visits' => $settlements->lines($doctor, $period),
        ]);
    }
}
