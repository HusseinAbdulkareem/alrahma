<?php

namespace App\Http\Controllers\Api\Reception;

use App\Enums\AppointmentStatus;
use App\Enums\LabStatus;
use App\Http\Controllers\Controller;
use App\Models\Appointment;
use App\Models\Doctor;
use App\Models\Patient;
use App\Services\BookingService;
use App\Services\Notifier;
use App\Services\QueueService;
use App\Support\Audit;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class QueueController extends Controller
{
    public function __construct(private QueueService $queue) {}

    public function index(Request $request): JsonResponse
    {
        $data = $request->validate(['doctorId' => 'nullable|integer']);
        $rows = $this->queue->today($data['doctorId'] ?? null);
        $positions = $this->queue->positions($rows);
        $counts = $rows->countBy(fn (Appointment $a) => $a->displayStatus());

        return $this->ok([
            'counts' => [
                'booked' => $counts->get('booked', 0),
                'waiting' => $counts->get('waiting', 0),
                'inConsult' => $counts->get('inConsult', 0),
                'done' => $counts->get('done', 0),
            ],
            'rows' => $rows->map(fn (Appointment $a) => [
                'appointmentId' => $a->id,
                'patientId' => $a->patient_id,
                'patient' => $a->patient->name,
                'doctorId' => $a->doctor_id,
                'doctor' => $a->doctor->name,
                'time' => $a->status === AppointmentStatus::WalkIn ? null : substr($a->time, 0, 5),
                'status' => $a->displayStatus(),
                'arrivedAt' => $a->ticket?->arrived_at ? substr($a->ticket->arrived_at, 0, 5) : null,
                'position' => $positions[$a->id] ?? null,
                'paid' => $a->paidAmount() >= $a->totalAmount(),
                'labsPending' => $a->invoice?->services
                    ->filter(fn ($s) => in_array($s->labRequest?->status, [LabStatus::Pending, LabStatus::Draft], true))->count() ?? 0,
                'canUndo' => in_array($a->displayStatus(), ['waiting', 'noShow'], true),
            ]),
        ]);
    }

    public function walkIn(Request $request, BookingService $booking): JsonResponse
    {
        $data = $request->validate([
            'patientId' => 'required|integer|exists:patients,id',
            'doctorId' => 'required|integer|exists:doctors,id',
        ]);

        $appointment = $booking->walkIn(Patient::findOrFail($data['patientId']), Doctor::findOrFail($data['doctorId']));

        Notifier::doctor($appointment->doctor, 'patientArrived', Notifier::about($appointment));

        return $this->ok(['appointmentId' => $appointment->id], __('clinic.walkedIn'), 201);
    }

    public function checkIn(Appointment $appointment): JsonResponse
    {
        $this->queue->checkIn($appointment);
        Notifier::doctor($appointment->doctor, 'patientArrived', Notifier::about($appointment));

        return $this->ok(message: __('clinic.arrived'));
    }

    public function noShow(Appointment $appointment): JsonResponse
    {
        $this->queue->noShow($appointment);

        return $this->ok(message: __('clinic.markedNoShow'));
    }

    public function undo(Appointment $appointment): JsonResponse
    {
        $fresh = $this->queue->undo($appointment);
        Audit::log('update', "تراجع عن تسجيل المريض {$fresh->patient->name}");

        if ($fresh->status === AppointmentStatus::Cancelled && $fresh->paidAmount() > 0) {
            Notifier::role('accountant', 'refundDue', ['amount' => number_format($fresh->paidAmount())] + Notifier::about($fresh));
        }

        return $this->ok(message: __('clinic.undone'));
    }
}
