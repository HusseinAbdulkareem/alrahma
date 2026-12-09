<?php

namespace App\Services;

use App\Models\Doctor;
use App\Models\Patient;
use App\Models\Settlement;
use App\Models\Visit;
use App\Support\SettlementPeriod;
use Carbon\CarbonImmutable;
use Illuminate\Support\Collection;

class SettlementService
{
    public function entries(Doctor $doctor, string $period): Collection
    {
        [$start, $end] = SettlementPeriod::range($period);

        return Visit::with('appointment.invoice.payments', 'appointment.invoice.appointment.ticket')
            ->where('doctor_id', $doctor->id)
            ->whereBetween('date', [$start->format('Y-m-d'), $end->format('Y-m-d')])
            ->orderBy('date')->orderBy('id')
            ->get()
            ->map(function (Visit $visit) use ($doctor) {
                $invoice = $visit->appointment?->invoice;
                $fee = $invoice ? $invoice->consultation_fee : $doctor->consultation_fee;
                $cut = $invoice ? ($invoice->clinic_share ?? $doctor->clinic_share) : $doctor->clinic_share;
                $got = match (true) {
                    $invoice === null => $fee,
                    $invoice->isVoid() => 0,
                    default => min(max(0, $fee - $invoice->discount), $invoice->paid()),
                };

                return [
                    'visit' => $visit,
                    'fee' => $fee,
                    'collected' => $got,
                    'clinicShare' => min($cut, $got),
                    'unpaid' => $invoice !== null && $got < max(0, $fee - $invoice->discount),
                ];
            });
    }

    public function row(Doctor $doctor, string $period): array
    {
        $paid = Settlement::where('doctor_id', $doctor->id)->where('period', $period)->where('is_paid', true)->first();
        $entries = $this->entries($doctor, $period);

        if ($paid && $paid->collected === null) {
            $paid->collected = $paid->visits * $doctor->consultation_fee;
            $paid->clinic_share = $paid->visits * $doctor->clinic_share;
        }

        $collected = (int) ($paid->collected ?? $entries->sum('collected'));
        $share = (int) ($paid->clinic_share ?? $entries->sum('clinicShare'));

        return [
            'doctorId' => $doctor->id,
            'doctor' => $doctor->name,
            'visits' => $paid->visits ?? $entries->count(),
            'unpaidVisits' => $paid ? 0 : $entries->where('unpaid', true)->count(),
            'collected' => $collected,
            'clinicShare' => $share,
            'doctorDue' => $collected - $share,
            'isPaid' => $paid !== null,
            'paidAt' => $paid?->paid_at ? CarbonImmutable::parse($paid->paid_at)->format('Y-m-d') : null,
        ];
    }

    public function lines(Doctor $doctor, string $period): array
    {
        $names = Patient::whereIn('id', $this->entries($doctor, $period)->pluck('visit.patient_id'))->pluck('name', 'id');

        return $this->entries($doctor, $period)->map(fn ($e) => [
            'id' => $e['visit']->id,
            'date' => $e['visit']->date->format('Y-m-d'),
            'patient' => $names[$e['visit']->patient_id] ?? '',
            'fee' => $e['fee'],
            'collected' => $e['collected'],
            'doctorShare' => $e['collected'] - $e['clinicShare'],
            'unpaid' => $e['unpaid'],
        ])->values()->all();
    }
}
