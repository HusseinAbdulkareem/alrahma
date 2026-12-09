<?php

namespace App\Services;

use App\Enums\AppointmentStatus;
use App\Enums\TicketStatus;
use App\Enums\VisitType;
use App\Exceptions\ClinicException;
use App\Models\Appointment;
use App\Models\Doctor;
use App\Models\DoctorAbsence;
use App\Models\Invoice;
use App\Models\Patient;
use App\Models\Setting;
use App\Models\Visit;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;

class BookingService
{
    public function __construct(private PaymentGateway $gateway) {}

    public function visitType(Patient $patient, Doctor $doctor): VisitType
    {
        return Visit::where('patient_id', $patient->id)->where('doctor_id', $doctor->id)->exists()
            ? VisitType::FollowUp
            : VisitType::New;
    }

    public function availableDays(Doctor $doctor, VisitType $type, ?int $exceptId = null): array
    {
        $today = CarbonImmutable::today();
        $last = $today->addDays(Setting::policies()['bookingAheadDays']);
        $doctor->loadMissing('schedules');
        $booked = $this->booked($doctor, $today, $last, $exceptId)->groupBy(fn ($a) => $a->date->format('Y-m-d'));

        $absent = $this->absences($doctor, $today, $last);

        $days = [];
        for ($day = $today; $day->lte($last); $day = $day->addDay()) {
            $slots = in_array($day->format('Y-m-d'), $absent, true)
                ? []
                : $this->slots($doctor, $day, $type, $booked->get($day->format('Y-m-d'), collect()));
            if ($slots) {
                $days[] = ['date' => $day->format('Y-m-d'), 'slots' => $slots];
            }
        }

        return $days;
    }

    public function book(Patient $patient, Doctor $doctor, string $date, string $time, bool $payOnline): Appointment
    {
        $policies = Setting::policies();

        if (! $payOnline && $patient->noShows() >= $policies['noShowLimit']) {
            throw new ClinicException('mustPayOnline');
        }

        if ($payOnline && ! $this->gateway->available()) {
            throw new ClinicException('paymentUnavailable');
        }

        $deposit = $payOnline ? $policies['depositAmount'] : 0;

        return DB::transaction(function () use ($patient, $doctor, $date, $time, $deposit) {
            $doctor = $this->lock($doctor);

            $this->gateway->releaseFor($patient, $deposit > 0 ? null : $doctor->id);
            $this->assertNoOpenBooking($patient, $doctor);

            $type = $this->visitType($patient, $doctor);
            $this->assertWithinHorizon($date);
            $this->assertFree($doctor, $type, $date, $time);
            $this->assertPatientFree($patient, $doctor, $type, $date, $time);

            $status = $deposit > 0 ? AppointmentStatus::PendingPayment : AppointmentStatus::Booked;
            $appointment = $this->create($patient, $doctor, $date, $time, $type, $status);

            if ($deposit > 0) {
                $appointment->setRelation('paymentSession', $this->gateway->open($appointment, $deposit));
            }

            return $appointment;
        });
    }

    public function bookAtDesk(Patient $patient, Doctor $doctor, string $date, string $time, VisitType $type): Appointment
    {
        return DB::transaction(function () use ($patient, $doctor, $date, $time, $type) {
            $doctor = $this->lock($doctor);
            $this->assertFree($doctor, $type, $date, $time);
            $this->assertPatientFree($patient, $doctor, $type, $date, $time);

            return $this->create($patient, $doctor, $date, $time, $type, AppointmentStatus::Booked);
        });
    }

    public function walkIn(Patient $patient, Doctor $doctor): Appointment
    {
        return DB::transaction(function () use ($patient, $doctor) {
            $doctor = $this->lock($doctor);

            if ($this->isAbsent($doctor, today()->format('Y-m-d'))) {
                throw new ClinicException('doctorAbsent');
            }

            $alreadyToday = Appointment::with('ticket')
                ->where('patient_id', $patient->id)->where('doctor_id', $doctor->id)
                ->whereDate('date', today())
                ->whereIn('status', [AppointmentStatus::Booked, AppointmentStatus::WalkIn])
                ->get()
                ->contains(fn ($a) => ! in_array($a->displayStatus(), [TicketStatus::Done->value, TicketStatus::NoShow->value], true));

            if ($alreadyToday) {
                throw new ClinicException('alreadyToday');
            }

            $now = now()->format('H:i');
            $this->assertPatientFree($patient, $doctor, $this->visitType($patient, $doctor), today()->format('Y-m-d'), $now);
            $appointment = $this->create(
                $patient, $doctor, today()->format('Y-m-d'), $now, $this->visitType($patient, $doctor), AppointmentStatus::WalkIn,
            );
            $appointment->ticket()->create(['status' => TicketStatus::Waiting, 'arrived_at' => $now]);

            return $appointment;
        });
    }

    public function reschedule(Appointment $appointment, string $date, string $time, ?VisitType $type = null): Appointment
    {
        return DB::transaction(function () use ($appointment, $date, $time, $type) {
            $doctor = $this->lock($appointment->doctor);
            $type ??= $this->visitType($appointment->patient, $doctor);
            $this->assertFree($doctor, $type, $date, $time, $appointment->id);
            $this->assertPatientFree($appointment->patient, $doctor, $type, $date, $time, $appointment->id);

            $appointment->update([
                'date' => $date, 'time' => $time, 'visit_type' => $type, 'status' => AppointmentStatus::Booked,
                'reminded_at' => null,
            ]);
            $appointment->ticket()->delete();

            return $appointment->unsetRelation('ticket');
        });
    }

    public function rescheduleByPatient(Appointment $appointment, string $date, string $time): Appointment
    {
        $this->assertModifiable($appointment);
        $this->assertWithinHorizon($date);

        return $this->reschedule($appointment, $date, $time);
    }

    public function cancel(Appointment $appointment): Appointment
    {
        $this->assertModifiable($appointment);
        $appointment->update(['status' => AppointmentStatus::Cancelled]);

        return $appointment;
    }

    public function daySlots(Doctor $doctor, string $date, VisitType $type, ?int $exceptId = null): array
    {
        $day = CarbonImmutable::parse($date)->startOfDay();
        $doctor->loadMissing('schedules');
        $absent = $this->isAbsent($doctor, $date);
        $free = $absent ? [] : $this->slots($doctor, $day, $type, $this->booked($doctor, $day, $day, $exceptId));
        $all = $this->slots($doctor, $day, $type, collect(), false);

        return [
            'hasShift' => $doctor->schedules->where('day', strtolower($day->format('D')))->isNotEmpty(),
            'absent' => $absent,
            'slots' => array_map(fn ($time) => ['time' => $time, 'taken' => ! in_array($time, $free, true)], $all),
        ];
    }

    public function isAbsent(Doctor $doctor, string $date): bool
    {
        return DoctorAbsence::where('doctor_id', $doctor->id)->whereDate('date', $date)->exists();
    }

    private function assertNoOpenBooking(Patient $patient, Doctor $doctor): void
    {
        $open = Appointment::with('ticket')
            ->where('patient_id', $patient->id)->where('doctor_id', $doctor->id)
            ->where(fn ($q) => $q->where('status', AppointmentStatus::NeedsRebook)
                ->orWhere(fn ($q) => $q->where('status', AppointmentStatus::Booked)->whereDate('date', '>=', today())))
            ->get()
            ->contains(fn ($a) => in_array($a->displayStatus(), [TicketStatus::Booked->value, AppointmentStatus::NeedsRebook->value], true));

        if ($open) {
            throw new ClinicException('alreadyBooked');
        }
    }

    private function assertPatientFree(Patient $patient, Doctor $doctor, VisitType $type, string $date, string $time, ?int $exceptId = null): void
    {
        $start = $this->minutes($time);
        $end = $start + $doctor->visitMinutes($type);

        $busy = Appointment::with('doctor', 'ticket')
            ->where('patient_id', $patient->id)->whereDate('date', $date)
            ->whereIn('status', [AppointmentStatus::Booked, AppointmentStatus::PendingPayment, AppointmentStatus::WalkIn])
            ->when($exceptId, fn ($q) => $q->whereKeyNot($exceptId))
            ->get()
            ->reject(fn ($a) => in_array($a->displayStatus(), [TicketStatus::Done->value, TicketStatus::NoShow->value], true))
            ->contains(function ($a) use ($start, $end) {
                $from = $this->minutes($a->time);

                return $start < $from + $a->doctor->visitMinutes($a->visit_type) && $end > $from;
            });

        if ($busy) {
            throw new ClinicException('patientBusy');
        }
    }

    private function create(Patient $patient, Doctor $doctor, string $date, string $time, VisitType $type, AppointmentStatus $status): Appointment
    {
        $appointment = Appointment::create([
            'patient_id' => $patient->id, 'doctor_id' => $doctor->id, 'date' => $date, 'time' => $time,
            'visit_type' => $type, 'status' => $status,
        ]);
        $appointment->setRelation('invoice', Invoice::create([
            'appointment_id' => $appointment->id, 'consultation_fee' => $doctor->consultation_fee, 'clinic_share' => $doctor->clinic_share,
        ]));

        return $appointment;
    }

    private function assertWithinHorizon(string $date): void
    {
        if (CarbonImmutable::parse($date)->gt(CarbonImmutable::today()->addDays(Setting::policies()['bookingAheadDays']))) {
            throw new ClinicException('slotTaken');
        }
    }

    private function absences(Doctor $doctor, CarbonImmutable $from, CarbonImmutable $to): array
    {
        return DoctorAbsence::where('doctor_id', $doctor->id)
            ->whereBetween('date', [$from->format('Y-m-d'), $to->format('Y-m-d')])
            ->get()->map(fn ($a) => $a->date->format('Y-m-d'))->all();
    }

    private function assertModifiable(Appointment $appointment): void
    {
        if ($appointment->status === AppointmentStatus::PendingPayment) {
            throw new ClinicException('finishPayment');
        }

        if (! $appointment->canModify()) {
            throw new ClinicException('cannotModify', 422, ['hours' => Setting::policies()['cancelWindowHours']]);
        }
    }

    private function lock(Doctor $doctor): Doctor
    {
        $doctor = Doctor::whereKey($doctor->id)->lockForUpdate()->firstOrFail();

        if (! $doctor->is_active) {
            throw new ClinicException('doctorUnavailable');
        }

        return $doctor;
    }

    private function assertFree(Doctor $doctor, VisitType $type, string $date, string $time, ?int $exceptId = null): void
    {
        $day = CarbonImmutable::parse($date)->startOfDay();

        if ($this->isAbsent($doctor, $date)) {
            throw new ClinicException('doctorAbsent');
        }

        if ($day->lt(CarbonImmutable::today())
            || ! in_array($time, $this->slots($doctor, $day, $type, $this->booked($doctor, $day, $day, $exceptId)), true)) {
            throw new ClinicException('slotTaken');
        }
    }

    private function booked(Doctor $doctor, CarbonImmutable $from, CarbonImmutable $to, ?int $exceptId)
    {
        $this->gateway->releaseExpired();

        return Appointment::where('doctor_id', $doctor->id)
            ->whereIn('status', [AppointmentStatus::Booked, AppointmentStatus::PendingPayment])
            ->whereBetween('date', [$from->format('Y-m-d'), $to->format('Y-m-d')])
            ->when($exceptId, fn ($q) => $q->whereKeyNot($exceptId))
            ->get();
    }

    private function slots(Doctor $doctor, CarbonImmutable $day, VisitType $type, $booked, bool $skipPast = true): array
    {
        $length = $doctor->visitMinutes($type);
        $taken = $booked->map(function ($a) use ($doctor) {
            $start = $this->minutes($a->time);

            return [$start, $start + $doctor->visitMinutes($a->visit_type)];
        });
        $now = $skipPast && $day->isToday() ? $this->minutes(now()->format('H:i')) : -1;

        $slots = [];
        foreach ($doctor->schedules->where('day', strtolower($day->format('D'))) as $shift) {
            for ($t = $this->minutes($shift->from_time); $t + $length <= $this->minutes($shift->to_time); $t += $length) {
                $overlaps = $taken->contains(fn ($range) => $t < $range[1] && $t + $length > $range[0]);
                if (! $overlaps && $t > $now) {
                    $slots[] = sprintf('%02d:%02d', intdiv($t, 60), $t % 60);
                }
            }
        }
        sort($slots);

        return $slots;
    }

    private function minutes(string $time): int
    {
        [$hours, $minutes] = explode(':', $time);

        return (int) $hours * 60 + (int) $minutes;
    }
}
