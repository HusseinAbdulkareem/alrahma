<?php

namespace App\Services;

use App\Enums\AppointmentStatus;
use App\Enums\PaymentKind;
use App\Exceptions\ClinicException;
use App\Models\Appointment;
use App\Models\Doctor;
use App\Models\DoctorAbsence;
use App\Models\Patient;
use App\Models\PaymentSession;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class PaymentGateway
{
    public const MINUTES = 15;

    public const BY_NAME = 'دفع إلكتروني';

    public const CARD_OK = '4242424242424242';

    public const CARD_DECLINED = '4000000000000002';

    public function available(): bool
    {
        return config('clinic.fake_payment') && app()->environment(['local', 'testing']);
    }

    public function open(Appointment $appointment, int $amount): PaymentSession
    {
        return PaymentSession::create([
            'token' => Str::random(48),
            'appointment_id' => $appointment->id,
            'amount' => $amount,
            'status' => PaymentSession::PENDING,
            'expires_at' => now()->addMinutes(self::MINUTES),
        ]);
    }

    public function releaseExpired(): void
    {
        PaymentSession::where('status', PaymentSession::PENDING)->where('expires_at', '<=', now())
            ->get()->each(fn (PaymentSession $s) => $this->release($s, 'expired'));
    }

    public function releaseFor(Patient $patient, ?int $doctorId = null): void
    {
        PaymentSession::where('status', PaymentSession::PENDING)
            ->whereHas('appointment', fn ($a) => $a->where('patient_id', $patient->id)
                ->when($doctorId, fn ($q) => $q->where('doctor_id', $doctorId)))
            ->get()->each(fn (PaymentSession $s) => $this->release($s, 'cancelled'));
    }

    public function release(PaymentSession $session, string $status = 'cancelled'): void
    {
        DB::transaction(function () use ($session, $status) {
            $fresh = PaymentSession::whereKey($session->id)->lockForUpdate()->first();

            if ($fresh?->status !== PaymentSession::PENDING) {
                return;
            }

            $appointment = $fresh->appointment;
            $fresh->update(['status' => $status, 'appointment_id' => null]);

            if ($appointment?->status === AppointmentStatus::PendingPayment) {
                $appointment->invoice()->delete();
                $appointment->delete();
            }
        });
    }

    public function pay(PaymentSession $session, string $card): Appointment
    {
        $this->releaseExpired();
        $session->refresh();

        if (! $this->available()) {
            throw new ClinicException('paymentUnavailable');
        }

        if ($session->status !== PaymentSession::PENDING) {
            throw new ClinicException('paymentClosed');
        }

        if ($card !== self::CARD_OK) {
            throw new ClinicException($card === self::CARD_DECLINED ? 'cardDeclined' : 'testCardsOnly');
        }

        $appointment = $session->appointment;

        $gone = ! $appointment->doctor->is_active
            || $appointment->startsAt()->isPast()
            || DoctorAbsence::where('doctor_id', $appointment->doctor_id)->whereDate('date', $appointment->date)->exists();

        if ($gone) {
            $this->release($session);
            throw new ClinicException('slotGone');
        }

        return DB::transaction(function () use ($session, $card, $appointment) {
            Doctor::whereKey($appointment->doctor_id)->lockForUpdate()->first();
            $fresh = PaymentSession::whereKey($session->id)->lockForUpdate()->firstOrFail();

            if ($fresh->status !== PaymentSession::PENDING) {
                throw new ClinicException('paymentClosed');
            }

            $appointment->update(['status' => AppointmentStatus::Booked]);
            $appointment->invoice->payments()->create([
                'kind' => PaymentKind::Payment, 'amount' => $fresh->amount,
                'paid_at' => now(), 'by_name' => self::BY_NAME,
            ]);
            $fresh->update(['status' => 'paid', 'card_last4' => substr($card, -4), 'paid_at' => now()]);

            $about = Notifier::about($appointment);
            Notifier::patient($appointment->patient, 'booked', $about);
            Notifier::role('reception', 'onlineBooking', $about);

            return $appointment;
        });
    }
}
