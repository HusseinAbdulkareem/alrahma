<?php

namespace App\Http\Controllers\Api\Doctor;

use App\Exceptions\ClinicException;
use App\Models\LabRequest;
use App\Models\Prescription;
use App\Models\Visit;
use App\Services\LabService;
use App\Services\Notifier;
use App\Support\Audit;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class RecordController extends DoctorController
{
    public function updateVisit(Request $request, string $visit): JsonResponse
    {
        $data = $request->validate([
            'complaint' => 'nullable|string|max:2000',
            'diagnosis' => 'required|string|min:3|max:255',
            'notes' => 'nullable|string|max:2000',
            'reason' => 'required|string|min:3|max:255',
        ]);
        $own = Visit::where('doctor_id', $this->doctor($request)->id)->findOrFail((int) $visit);

        DB::transaction(function () use ($own, $data, $request) {
            $fresh = Visit::whereKey($own->id)->lockForUpdate()->firstOrFail();
            $fresh->changes()->create([
                'previous' => $fresh->only(['complaint', 'diagnosis', 'notes']),
                'reason' => trim($data['reason']),
                'user_id' => $request->user()->id, 'by_name' => $request->user()->name, 'changed_at' => now(),
            ]);
            $fresh->update([
                'complaint' => $data['complaint'] ?? null, 'diagnosis' => $data['diagnosis'], 'notes' => $data['notes'] ?? null,
            ]);
        });
        Audit::log('update', "تصحيح تشخيص زيارة {$own->id} ({$data['reason']})");

        return $this->ok(['id' => $own->id], __('clinic.saved'));
    }

    public function updatePrescription(Request $request, string $prescription): JsonResponse
    {
        $data = $request->validate([
            'items' => 'required|array|min:1|max:30',
            'items.*.medicineId' => 'required|integer|distinct',
            'items.*.dose' => 'nullable|string|max:150',
            'items.*.qty' => 'required|integer|between:1,1000',
        ]);
        $lines = Prescription::linesFrom($data['items']);

        $fresh = $this->openPrescription($request, $prescription, function (Prescription $p) use ($lines) {
            $p->items()->delete();
            foreach ($lines as $line) {
                $p->items()->create($line);
            }
        });
        Audit::log('update', "تعديل الوصفة {$fresh->id} للمريض {$fresh->patient->name}");
        Notifier::role('pharmacy', 'prescriptionChanged', ['patient' => $fresh->patient->name, 'doctor' => $fresh->doctor->name]);

        return $this->ok(['id' => $fresh->id], __('clinic.saved'));
    }

    public function cancelPrescription(Request $request, string $prescription): JsonResponse
    {
        $fresh = $this->openPrescription($request, $prescription, fn (Prescription $p) => $p->update(['cancelled_at' => now()]));
        Audit::log('update', "إلغاء الوصفة {$fresh->id} للمريض {$fresh->patient->name}");
        Notifier::role('pharmacy', 'prescriptionCancelled', ['patient' => $fresh->patient->name, 'doctor' => $fresh->doctor->name]);

        return $this->ok(message: __('clinic.prescriptionCancelled'));
    }

    public function cancelLab(Request $request, string $labRequest, LabService $lab): JsonResponse
    {
        $own = LabRequest::where('doctor_id', $this->doctor($request)->id)->findOrFail((int) $labRequest);
        $cancelled = $lab->cancel($own);
        Audit::log('update', "إلغاء طلب {$cancelled->service->name} للمريض {$cancelled->patient->name}");
        Notifier::role('lab', 'labCancelled', ['patient' => $cancelled->patient->name, 'test' => $cancelled->service->name]);

        return $this->ok(message: __('clinic.labCancelledDone'));
    }

    private function openPrescription(Request $request, string $id, callable $change): Prescription
    {
        $own = Prescription::where('doctor_id', $this->doctor($request)->id)->findOrFail((int) $id);

        return DB::transaction(function () use ($own, $change) {
            $fresh = Prescription::with('patient', 'doctor')->whereKey($own->id)->lockForUpdate()->firstOrFail();

            if ($fresh->status() !== 'ready') {
                throw new ClinicException('prescriptionClosed');
            }

            $change($fresh);

            return $fresh;
        });
    }
}
