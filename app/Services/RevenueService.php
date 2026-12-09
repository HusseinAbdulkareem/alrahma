<?php

namespace App\Services;

use App\Models\Invoice;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;

class RevenueService
{
    public const RELATIONS = [
        'appointment.patient', 'appointment.doctor', 'appointment.ticket',
        'labRequest.patient', 'labRequest.doctor',
        'services.service', 'services.labRequest', 'payments',
    ];

    public function between(CarbonImmutable $from, CarbonImmutable $to): Builder
    {
        $range = [$from->format('Y-m-d'), $to->format('Y-m-d')];

        return Invoice::with(self::RELATIONS)->where(fn ($q) => $q
            ->whereHas('appointment', fn ($a) => $a->whereBetween('date', $range))
            ->orWhereHas('labRequest', fn ($l) => $l->whereBetween('requested_at', [$range[0].' 00:00:00', $range[1].' 23:59:59'])));
    }

    public function amounts(Invoice $invoice): array
    {
        if ($invoice->isVoid()) {
            $kept = $invoice->appointment->deposit_forfeited ? $invoice->paid() : 0;

            return ['expected' => $kept, 'collected' => $kept];
        }

        return ['expected' => $invoice->total(), 'collected' => $invoice->paid()];
    }

    public function series(string $period): array
    {
        $today = CarbonImmutable::today();
        $monthly = $period === 'months';
        $from = $monthly ? $today->startOfMonth()->subMonths(5) : $today->subDays((int) $period - 1);
        $format = $monthly ? 'Y-m' : 'Y-m-d';

        $points = [];
        for ($d = $from; $d->lte($today); $d = $monthly ? $d->addMonth() : $d->addDay()) {
            $points[$d->format($format)] = ['date' => $d->format($format), 'expected' => 0, 'collected' => 0];
        }

        foreach ($this->between($from, $today)->get() as $invoice) {
            $key = $monthly ? substr($invoice->day(), 0, 7) : $invoice->day();
            $amounts = $this->amounts($invoice);
            $points[$key]['expected'] += $amounts['expected'];
            $points[$key]['collected'] += $amounts['collected'];
        }

        return array_values(array_filter($points, fn ($p) => $monthly
            || $p['expected'] || $p['collected']
            || ! CarbonImmutable::parse($p['date'])->isFriday()));
    }
}
