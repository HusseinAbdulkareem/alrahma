<?php

namespace App\Http\Controllers\Api\Patient;

use App\Enums\AppointmentStatus;
use App\Models\Appointment;
use App\Models\Doctor;
use App\Services\BookingService;
use App\Services\Notifier;
use App\Services\PaymentGateway;
use App\Services\QueueService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AppointmentController extends PatientController
{
    private const RELATIONS = ['patient', 'doctor', 'ticket', 'invoice.payments', 'invoice.services', 'paymentSession'];

    public function __construct(private BookingService $booking, private QueueService $queue, private PaymentGateway $gateway) {}

    public function index(Request $request): JsonResponse
    {
        $this->gateway->releaseExpired();

        $appointments = Appointment::with(self::RELATIONS)
            ->whereIn('patient_id', $request->user()->patients()->select('id'))
            ->orderByDesc('date')->orderByDesc('time')
            ->get();

        return $this->ok($appointments->map(fn (Appointment $a) => $this->present($a)));
    }

    public function availability(Request $request, Doctor $doctor): JsonResponse
    {
        abort_unless($doctor->is_active, 404);

        $data = $request->validate(['patientId' => 'required|integer', 'appointmentId' => 'nullable|integer']);
        $patient = $this->member($request, $data['patientId']);
        $except = isset($data['appointmentId']) ? $this->own($request, $data['appointmentId'])->id : null;
        $type = $this->booking->visitType($patient, $doctor);

        return $this->ok([
            'visitType' => $type->value,
            'days' => $this->booking->availableDays($doctor, $type, $except),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'patientId' => 'required|integer',
            'doctorId' => 'required|integer|exists:doctors,id',
            'date' => 'required|date_format:Y-m-d',
            'time' => 'required|date_format:H:i',
            'payMode' => 'required|in:online,clinic',
        ]);

        $appointment = $this->booking->book(
            $this->member($request, $data['patientId']),
            Doctor::findOrFail($data['doctorId']),
            $data['date'],
            $data['time'],
            $data['payMode'] === 'online',
        );

        $appointment->load(self::RELATIONS);

        if ($appointment->status === AppointmentStatus::PendingPayment) {
            return $this->ok($this->present($appointment), __('clinic.payToConfirm', ['minutes' => PaymentGateway::MINUTES]), 201);
        }

        $about = Notifier::about($appointment);
        Notifier::patient($appointment->patient, 'booked', $about);
        Notifier::role('reception', 'onlineBooking', $about);

        return $this->ok($this->present($appointment), __('clinic.booked'), 201);
    }

    public function update(Request $request, string $appointment): JsonResponse
    {
        $data = $request->validate(['date' => 'required|date_format:Y-m-d', 'time' => 'required|date_format:H:i']);

        $moved = $this->booking->rescheduleByPatient($this->own($request, $appointment), $data['date'], $data['time']);

        $moved->load(self::RELATIONS);
        Notifier::role('reception', 'onlineReschedule', Notifier::about($moved));

        return $this->ok($this->present($moved), __('clinic.rescheduled'));
    }

    public function destroy(Request $request, string $appointment): JsonResponse
    {
        $own = $this->own($request, $appointment);

        if ($own->status === AppointmentStatus::PendingPayment) {
            $this->gateway->release($own->paymentSession);

            return $this->ok(message: __('clinic.cancelled'));
        }

        $cancelled = $this->booking->cancel($own)->load(self::RELATIONS);

        $about = Notifier::about($cancelled);
        Notifier::role('reception', 'onlineCancel', $about);
        if ($cancelled->paidAmount() > 0) {
            Notifier::role('accountant', 'refundDue', ['amount' => number_format($cancelled->paidAmount())] + $about);
        }

        return $this->ok(
            $this->present($cancelled),
            __($cancelled->paidAmount() > 0 ? 'clinic.cancelledPaid' : 'clinic.cancelled'),
        );
    }

    private function own(Request $request, int|string $id): Appointment
    {
        return Appointment::with(self::RELATIONS)
            ->whereIn('patient_id', $request->user()->patients()->select('id'))
            ->findOrFail((int) $id);
    }

    private function present(Appointment $a): array
    {
        return [
            'id' => $a->id,
            'patientId' => $a->patient_id,
            'patientName' => $a->patient->name,
            'doctorId' => $a->doctor_id,
            'doctorName' => $a->doctor->name,
            'specialty' => $a->doctor->specialty,
            'date' => $a->date->format('Y-m-d'),
            'time' => substr($a->time, 0, 5),
            'visitType' => $a->visit_type->value,
            'status' => $a->displayStatus(),
            'canModify' => $a->canModify(),
            'paid' => $a->paidAmount(),
            'queue' => $a->date->isToday() ? $this->queue->placeOf($a) : null,
        ] + $this->payment($a);
    }

    private function payment(Appointment $a): array
    {
        if ($a->status !== AppointmentStatus::PendingPayment) {
            return [];
        }

        return [
            'paymentUrl' => $a->paymentSession->url(),
            'amount' => $a->paymentSession->amount,
            'expiresAt' => $a->paymentSession->expires_at->format('Y-m-d\TH:i'),
        ];
    }
}
