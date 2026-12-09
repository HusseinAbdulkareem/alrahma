<?php

namespace App\Http\Controllers\Api\Reception;

use App\Enums\AppointmentStatus;
use App\Enums\VisitType;
use App\Exceptions\ClinicException;
use App\Http\Controllers\Controller;
use App\Models\Appointment;
use App\Models\Doctor;
use App\Models\Patient;
use App\Services\BookingService;
use App\Services\Notifier;
use App\Support\Audit;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AppointmentController extends Controller
{
    private const RELATIONS = ['patient', 'doctor', 'ticket', 'invoice.payments', 'invoice.services'];

    public function __construct(private BookingService $booking) {}

    public function index(Request $request): JsonResponse
    {
        $data = $request->validate([
            'doctorId' => 'nullable|integer',
            'date' => 'nullable|date_format:Y-m-d',
            'perPage' => 'nullable|integer|between:1,100',
            'upcoming' => 'nullable|boolean',
        ]);

        $page = Appointment::with(self::RELATIONS)
            ->whereNotIn('status', [AppointmentStatus::WalkIn, AppointmentStatus::PendingPayment])
            ->when($data['doctorId'] ?? null, fn ($q, $id) => $q->where('doctor_id', $id))
            ->when($data['date'] ?? null, fn ($q, $date) => $q->whereDate('date', $date))
            ->when($data['upcoming'] ?? false, fn ($q) => $q->where(fn ($w) => $w
                ->whereDate('date', '>=', today())
                ->orWhere('status', AppointmentStatus::NeedsRebook)))
            ->orderBy('date')->orderBy('time')->orderBy('id')
            ->paginate($data['perPage'] ?? 50);

        return $this->ok([
            'items' => collect($page->items())->map(fn ($a) => $this->present($a)),
            'total' => $page->total(),
            'page' => $page->currentPage(),
            'perPage' => $page->perPage(),
        ]);
    }

    public function slots(Request $request, Doctor $doctor): JsonResponse
    {
        $data = $request->validate([
            'date' => 'required|date_format:Y-m-d',
            'visitType' => 'required|in:new,followUp',
            'appointmentId' => 'nullable|integer',
        ]);
        $type = VisitType::from($data['visitType']);

        return $this->ok($this->booking->daySlots($doctor, $data['date'], $type, $data['appointmentId'] ?? null) + [
            'duration' => $doctor->visitMinutes($type),
            'fee' => $doctor->consultation_fee,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'patientId' => 'required|integer|exists:patients,id',
            'doctorId' => 'required|integer|exists:doctors,id',
            'date' => 'required|date_format:Y-m-d|after_or_equal:today|before:+1 year',
            'time' => 'required|date_format:H:i',
            'visitType' => 'required|in:new,followUp',
        ]);

        $appointment = $this->booking->bookAtDesk(
            Patient::findOrFail($data['patientId']),
            Doctor::findOrFail($data['doctorId']),
            $data['date'],
            $data['time'],
            VisitType::from($data['visitType']),
        );

        $appointment->load(self::RELATIONS);
        Audit::log('create', "حجز موعد للمريض {$appointment->patient->name} مع {$appointment->doctor->name}");
        Notifier::patient($appointment->patient, 'booked', Notifier::about($appointment));

        return $this->ok($this->present($appointment), __('clinic.booked'), 201);
    }

    public function update(Request $request, Appointment $appointment): JsonResponse
    {
        $data = $request->validate([
            'date' => 'required|date_format:Y-m-d|after_or_equal:today|before:+1 year',
            'time' => 'required|date_format:H:i',
        ]);
        $this->assertOpen($appointment);

        $moved = $this->booking->reschedule($appointment, $data['date'], $data['time'], $appointment->visit_type);

        $moved->load(self::RELATIONS);
        Audit::log('update', "تغيير موعد المريض {$moved->patient->name}");
        Notifier::patient($moved->patient, 'rescheduled', Notifier::about($moved));

        return $this->ok($this->present($moved), __('clinic.rescheduled'));
    }

    public function destroy(Appointment $appointment): JsonResponse
    {
        [$late, $refund] = DB::transaction(function () use ($appointment) {
            $fresh = Appointment::with(self::RELATIONS)->whereKey($appointment->id)->lockForUpdate()->firstOrFail();
            $this->assertOpen($fresh);

            $late = $this->countsAsLate($fresh);
            if ($late) {
                $fresh->patient->addNoShow();
            }
            $fresh->update(['status' => AppointmentStatus::Cancelled, 'deposit_forfeited' => $late]);

            return [$late, $late ? 0 : $fresh->paidAmount()];
        });

        Audit::log('update', "إلغاء موعد المريض {$appointment->patient->name}".($late ? ' (متأخر)' : ''));

        Notifier::patient($appointment->patient, 'cancelled', Notifier::about($appointment));
        if ($refund > 0) {
            Notifier::role('accountant', 'refundDue', ['amount' => number_format($refund)] + Notifier::about($appointment));
        }

        return $this->ok(
            ['late' => $late, 'refundDue' => $refund],
            __($refund > 0 ? 'clinic.cancelledRefund' : 'clinic.cancelled', ['amount' => number_format($refund)]),
        );
    }

    private function assertOpen(Appointment $appointment): void
    {
        if (! $this->isOpen($appointment)) {
            throw new ClinicException('closedAppointment');
        }
    }

    private function isOpen(Appointment $a): bool
    {
        return match ($a->displayStatus()) {
            'needsRebook' => true,
            'booked' => $a->date->gte(today()),
            default => false,
        };
    }

    private function countsAsLate(Appointment $a): bool
    {
        return $a->status === AppointmentStatus::Booked && $a->isLate();
    }

    private function present(Appointment $a): array
    {
        $open = $this->isOpen($a);

        return [
            'id' => $a->id,
            'patientId' => $a->patient_id,
            'patient' => $a->patient->name,
            'phone' => $a->patient->phone,
            'doctorId' => $a->doctor_id,
            'doctor' => $a->doctor->name,
            'date' => $a->date->format('Y-m-d'),
            'time' => substr($a->time, 0, 5),
            'visitType' => $a->visit_type->value,
            'status' => $a->displayStatus(),
            'paid' => $a->paidAmount(),
            'canModify' => $open,
            'lateIfCancelled' => $open && $this->countsAsLate($a),
        ];
    }
}
