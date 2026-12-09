<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use App\Support\Audit;
use App\Support\SettlementPeriod;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class SettingsController extends Controller
{
    public function update(Request $request): JsonResponse
    {
        $data = $request->validate([
            'bookingAheadDays' => 'sometimes|required|integer|between:1,90',
            'cancelWindowHours' => 'sometimes|required|integer|between:0,72',
            'noShowLimit' => 'sometimes|required|integer|between:1,10',
            'noShowBlockDays' => 'sometimes|required|integer|between:1,365',
            'depositAmount' => 'sometimes|required|integer|between:0,1000000',
            'prescriptionValidityDays' => 'sometimes|required|integer|between:1,365',
            'settlementPeriod' => ['sometimes', 'required', Rule::in(SettlementPeriod::TYPES)],
            'reminderHours' => 'sometimes|required|integer|between:0,48',
            'usdRate' => 'sometimes|required|integer|between:1,100000',
        ]);

        foreach ($data as $key => $value) {
            Setting::updateOrCreate(['key' => $key], ['value' => $value]);
        }

        if ($data) {
            Audit::log('update', 'تغيير الإعدادات: '.collect($data)->map(fn ($v, $k) => __("validation.attributes.$k", [], 'ar')." = $v")->implode('، '));
        }

        return $this->ok(Setting::policies(), __('clinic.settingsSaved'));
    }
}
