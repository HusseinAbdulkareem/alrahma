<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Doctor;
use App\Models\Setting;
use Illuminate\Http\JsonResponse;

class ClinicController extends Controller
{
    public function policies(): JsonResponse
    {
        return $this->ok(Setting::policies());
    }

    public function doctors(): JsonResponse
    {
        return $this->ok(Doctor::where('is_active', true)->orderBy('id')->get()->map(fn (Doctor $d) => [
            'id' => $d->id,
            'name' => $d->name,
            'specialty' => $d->specialty,
            'consultationFee' => $d->consultation_fee,
            'newVisitMinutes' => $d->new_visit_minutes,
            'followUpMinutes' => $d->follow_up_minutes,
        ]));
    }
}
