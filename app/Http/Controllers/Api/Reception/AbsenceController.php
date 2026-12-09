<?php

namespace App\Http\Controllers\Api\Reception;

use App\Enums\AppointmentStatus;
use App\Exceptions\ClinicException;
use App\Http\Controllers\Controller;
use App\Models\Appointment;
use App\Models\Doctor;
use App\Models\DoctorAbsence;
use App\Services\Notifier;
use App\Support\Audit;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AbsenceController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'doctorId' => 'required|integer|exists:doctors,id',
            'date' => 'required|date_format:Y-m-d|after_or_equal:today',
            'kind' => 'required|in:delay,absent',
            'minutes' => 'required_if:kind,delay|nullable|integer|between:1,600',
        ]);

        $affected = DB::transaction(function () use ($data) {
            $affected = Appointment::with('patient', 'ticket')
                ->where('doctor_id', $data['doctorId'])
                ->whereDate('date', $data['date'])
                ->where('status', AppointmentStatus::Booked)
                ->orderBy('time')
                ->lockForUpdate()
                ->get()
                ->filter(fn ($a) => in_array($a->displayStatus(), ['booked', 'waiting'], true))
                ->values();

            if ($affected->isEmpty()) {
                throw new ClinicException('noBookings');
            }

            if ($data['kind'] === 'absent') {
                DoctorAbsence::firstOrCreate(['doctor_id' => $data['doctorId'], 'date' => $data['date']]);
                foreach ($affected as $appointment) {
                    $appointment->update(['status' => AppointmentStatus::NeedsRebook]);
                    $appointment->ticket()->delete();
                }
            }

            return $affected;
        });

        $name = Doctor::whereKey($data['doctorId'])->value('name');
        Audit::log('update', ($data['kind'] === 'absent' ? 'غياب ' : 'تأخر ')."{$name} بتاريخ {$data['date']}");

        $notified = $affected->mapWithKeys(fn ($a) => [$a->id => Notifier::patient(
            $a->patient,
            $data['kind'] === 'absent' ? 'doctorAbsent' : 'doctorDelay',
            ['minutes' => $data['minutes'] ?? 0] + Notifier::about($a->load('doctor')),
        )]);

        return $this->ok([
            'affected' => $affected->map(fn ($a) => [
                'notified' => $notified[$a->id],
                'appointmentId' => $a->id,
                'patient' => $a->patient->name,
                'phone' => $a->patient->phone,
                'time' => substr($a->time, 0, 5),
            ]),
        ], $notified->filter()->count() === $affected->count()
            ? __('clinic.allNotified', ['total' => $affected->count()])
            : __('clinic.callPatients', ['count' => $notified->filter()->count(), 'total' => $affected->count()]));
    }

    public function destroy(Request $request): JsonResponse
    {
        $data = $request->validate(['doctorId' => 'required|integer', 'date' => 'required|date_format:Y-m-d']);

        abort_unless(
            DoctorAbsence::where('doctor_id', $data['doctorId'])->whereDate('date', $data['date'])->delete(),
            404,
        );

        return $this->ok();
    }
}
