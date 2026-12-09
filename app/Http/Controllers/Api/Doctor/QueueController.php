<?php

namespace App\Http\Controllers\Api\Doctor;

use App\Enums\AppointmentStatus;
use App\Models\Appointment;
use App\Models\Prescription;
use App\Models\Service;
use App\Services\ConsultationService;
use App\Services\Notifier;
use App\Services\QueueService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class QueueController extends DoctorController
{
    public function __construct(private ConsultationService $consultations) {}

    public function index(Request $request, QueueService $queue): JsonResponse
    {
        $doctorId = $this->doctor($request)->id;
        $rows = $queue->carriedOver($doctorId)->concat(
            $queue->today($doctorId)->reject(fn (Appointment $a) => $a->displayStatus() === 'noShow'),
        )->values();
        $counts = $rows->countBy(fn (Appointment $a) => $a->displayStatus());

        return $this->ok([
            'counts' => [
                'waiting' => $counts->get('waiting', 0),
                'inConsult' => $counts->get('inConsult', 0),
                'done' => $counts->get('done', 0),
            ],
            'rows' => $rows->map(fn (Appointment $a) => [
                'appointmentId' => $a->id,
                'date' => $a->date->format('Y-m-d'),
                'carriedOver' => ! $a->date->isToday(),
                'patientId' => $a->patient_id,
                'patient' => $a->patient->name,
                'gender' => $a->patient->gender->value,
                'age' => $a->patient->birth_date->age,
                'time' => $a->status === AppointmentStatus::WalkIn ? null : substr($a->time, 0, 5),
                'visitType' => $a->visit_type->value,
                'status' => $a->displayStatus(),
                'arrivedAt' => $a->ticket?->arrived_at ? substr($a->ticket->arrived_at, 0, 5) : null,
            ]),
        ]);
    }

    public function tests(): JsonResponse
    {
        return $this->ok(
            Service::where('is_active', true)->whereNotNull('result_kind')->orderBy('id')->get()->map(fn (Service $s) => [
                'id' => $s->id, 'name' => $s->name, 'category' => $s->category, 'price' => $s->price, 'currency' => $s->currency,
            ]),
        );
    }

    public function start(Request $request, string $appointment): JsonResponse
    {
        $own = $this->own($request, $appointment);
        $this->consultations->start($this->doctor($request), $own);
        Notifier::patient($own->patient, 'yourTurn', Notifier::about($own));

        return $this->ok(message: __('clinic.consultStarted'));
    }

    public function finish(Request $request, string $appointment): JsonResponse
    {
        $own = $this->own($request, $appointment);
        $data = $request->validate([
            'complaint' => 'nullable|string|max:2000',
            'diagnosis' => 'required|string|min:3|max:255',
            'notes' => 'nullable|string|max:2000',
            'items' => 'nullable|array|max:30',
            'items.*.medicineId' => 'required|integer|distinct',
            'items.*.dose' => 'nullable|string|max:150',
            'items.*.qty' => 'required|integer|between:1,1000',
            'serviceIds' => 'nullable|array|max:20',
            'serviceIds.*' => [
                'integer', 'distinct',
                Rule::exists('services', 'id')->where('is_active', true)->whereNotNull('result_kind'),
            ],
        ]);

        $data['items'] = Prescription::linesFrom($data['items'] ?? []);
        $visit = $this->consultations->finish($own, $data);

        $about = Notifier::about($own);
        if (! empty($data['items'])) {
            Notifier::role('pharmacy', 'newPrescription', $about);
            Notifier::patient($own->patient, 'prescriptionIssued', $about);
        }
        if (! empty($data['serviceIds'])) {
            Notifier::role('lab', 'newLabRequest', ['count' => count($data['serviceIds'])] + $about);
            Notifier::patient($own->patient, 'testsRequested', $about);
        }

        return $this->ok(['visitId' => $visit->id], __('clinic.consultFinished'), 201);
    }

    private function own(Request $request, string $appointment): Appointment
    {
        return Appointment::where('doctor_id', $this->doctor($request)->id)->findOrFail((int) $appointment);
    }
}
