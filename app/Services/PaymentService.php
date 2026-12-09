<?php

namespace App\Services;

use App\Enums\PaymentKind;
use App\Exceptions\ClinicException;
use App\Models\Invoice;
use App\Models\Payment;
use App\Models\Settlement;
use App\Models\User;
use App\Models\Visit;
use App\Support\SettlementPeriod;
use Illuminate\Support\Facades\DB;

class PaymentService
{
    public function receive(Invoice $invoice, int $amount, ?string $note, User $user): Payment
    {
        return $this->locked($invoice, function (Invoice $fresh) use ($amount, $note, $user) {
            if ($fresh->isVoid()) {
                throw new ClinicException('voidInvoice');
            }

            $remaining = $fresh->total() - $fresh->paid();
            if ($amount > $remaining) {
                throw new ClinicException('overPayment', 422, ['amount' => number_format(max($remaining, 0))]);
            }

            $this->guardSettled($fresh, $fresh->paid() + $amount, $fresh->discount);

            return $this->entry($fresh, PaymentKind::Payment, $amount, $note, $user);
        });
    }

    public function refund(Invoice $invoice, int $amount, string $note, User $user): Payment
    {
        return $this->locked($invoice, function (Invoice $fresh) use ($amount, $note, $user) {
            if ($fresh->appointment?->deposit_forfeited) {
                throw new ClinicException('forfeited');
            }

            if ($amount > $fresh->paid()) {
                throw new ClinicException('overRefund', 422, ['amount' => number_format($fresh->paid())]);
            }
            if ($amount > $fresh->refundable()) {
                throw new ClinicException('refundServed', 422, ['amount' => number_format($fresh->refundable())]);
            }

            $this->guardSettled($fresh, $fresh->paid() - $amount, $fresh->discount);

            return $this->entry($fresh, PaymentKind::Refund, -$amount, $note, $user);
        });
    }

    public function discount(Invoice $invoice, int $amount, ?string $reason): Invoice
    {
        return DB::transaction(function () use ($invoice, $amount, $reason) {
            Invoice::whereKey($invoice->id)->lockForUpdate()->firstOrFail();
            $fresh = Invoice::with(RevenueService::RELATIONS)->findOrFail($invoice->id);

            if ($fresh->isVoid()) {
                throw new ClinicException('voidInvoice');
            }
            if ($amount > $fresh->gross()) {
                throw new ClinicException('discountTooBig', 422, ['amount' => number_format($fresh->gross())]);
            }
            if ($fresh->paid() > $fresh->gross() - $amount) {
                throw new ClinicException('refundFirst', 422, ['amount' => number_format($fresh->paid() - ($fresh->gross() - $amount))]);
            }

            $this->guardSettled($fresh, $fresh->paid(), $amount);

            $fresh->update(['discount' => $amount, 'discount_reason' => $amount > 0 ? $reason : null]);

            return $fresh;
        });
    }

    private function guardSettled(Invoice $invoice, int $paid, int $discount): void
    {
        $appointment = $invoice->appointment;
        if (! $appointment || $invoice->isVoid()) {
            return;
        }

        $counted = fn (int $p, int $d) => min(max(0, $invoice->consultation_fee - $d), $p);
        if ($counted($invoice->paid(), $invoice->discount) === $counted($paid, $discount)) {
            return;
        }

        $settled = Visit::where('appointment_id', $appointment->id)->exists()
            && Settlement::where('doctor_id', $appointment->doctor_id)->where('is_paid', true)->pluck('period')
                ->contains(fn ($period) => SettlementPeriod::contains($period, $appointment->date));

        if ($settled) {
            throw new ClinicException('monthSettled');
        }
    }

    private function locked(Invoice $invoice, callable $action): Payment
    {
        return DB::transaction(function () use ($invoice, $action) {
            Invoice::whereKey($invoice->id)->lockForUpdate()->firstOrFail();

            return $action(Invoice::with('appointment.ticket', 'labRequest', 'services.labRequest', 'payments')->findOrFail($invoice->id));
        });
    }

    private function entry(Invoice $invoice, PaymentKind $kind, int $amount, ?string $note, User $user): Payment
    {
        return $invoice->payments()->create([
            'kind' => $kind,
            'amount' => $amount,
            'paid_at' => now(),
            'user_id' => $user->id,
            'by_name' => $user->name,
            'note' => $note,
        ]);
    }
}
