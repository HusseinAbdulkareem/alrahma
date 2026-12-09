<?php

namespace App\Http\Controllers\Api\Patient;

use App\Enums\LabStatus;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\StreamedResponse;

class FileController extends PatientController
{
    public function show(Request $request, string $patient): JsonResponse
    {
        $member = $this->member($request, $patient);

        return $this->ok([
            'patient' => $this->person($member),
            'visits' => $member->visits()->with('doctor')->orderByDesc('date')->get()->map(fn ($v) => [
                'id' => $v->id,
                'date' => $v->date->format('Y-m-d'),
                'diagnosis' => $v->diagnosis,
                'doctor' => $v->doctor->name,
            ]),
            'prescriptions' => $member->prescriptions()->whereNull('cancelled_at')->with('doctor', 'items')->orderByDesc('issued_at')->get()->map(fn ($p) => [
                'id' => $p->id,
                'issuedAt' => $p->issued_at->format('Y-m-d\TH:i'),
                'dispensedAt' => $p->dispensed_at?->format('Y-m-d\TH:i'),
                'partial' => $p->status() === 'partial',
                'validUntil' => $p->validUntil()->format('Y-m-d'),
                'doctor' => $p->doctor->name,
                'items' => $p->items->map(fn ($i) => [
                    'name' => $i->name, 'dose' => $i->dose, 'qty' => $i->qty, 'dispensedQty' => (int) $i->dispensed_qty,
                ]),
            ]),
            'labs' => $member->labRequests()->where('status', '!=', LabStatus::Cancelled)->with('service')->orderByDesc('requested_at')->get()->map(function ($l) {
                $ready = $l->status === LabStatus::Confirmed;

                return [
                    'id' => $l->id,
                    'testName' => $l->service->name,
                    'requestedAt' => $l->requested_at->format('Y-m-d\TH:i'),
                    'status' => $ready ? LabStatus::Confirmed->value : LabStatus::Pending->value,
                    'result' => $ready ? [
                        'value' => $l->result_value,
                        'fileName' => $l->result_file,
                        ...$l->reference(),
                    ] : null,
                ];
            }),
        ]);
    }

    public function labFile(Request $request, string $patient, string $lab): StreamedResponse
    {
        return $this->member($request, $patient)->labRequests()
            ->where('status', LabStatus::Confirmed)
            ->findOrFail((int) $lab)
            ->downloadResult();
    }
}
