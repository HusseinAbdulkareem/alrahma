<?php

namespace App\Http\Controllers\Api\Accountant;

use App\Http\Controllers\Controller;
use App\Models\Invoice;
use App\Models\Payment;
use App\Services\PaymentGateway;
use App\Services\RevenueService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ReportController extends Controller
{
    public function revenue(Request $request, RevenueService $revenue): JsonResponse
    {
        $data = $request->validate(['period' => 'nullable|in:7,30,months']);
        $series = $revenue->series($data['period'] ?? '7');
        $expected = array_sum(array_column($series, 'expected'));
        $collected = array_sum(array_column($series, 'collected'));
        $pharmacy = array_sum(array_column($series, 'pharmacy'));

        return $this->ok([
            'series' => $series,
            'expected' => $expected,
            'collected' => $collected,
            'uncollected' => $expected - $collected,
            'pharmacy' => $pharmacy,
        ]);
    }

    public function cashbox(Request $request): JsonResponse
    {
        $data = $request->validate(['date' => 'nullable|date_format:Y-m-d']);
        $day = $data['date'] ?? today()->format('Y-m-d');

        $payments = Payment::with(['invoice.appointment.patient', 'invoice.labRequest.patient'])
            ->whereBetween('paid_at', ["$day 00:00:00", "$day 23:59:59"])
            ->orderBy('paid_at')->orderBy('id')->get();

        $in = $payments->where('amount', '>', 0);
        $out = $payments->where('amount', '<', 0);
        $online = $in->where('by_name', PaymentGateway::BY_NAME)->sum('amount');

        return $this->ok([
            'date' => $day,
            'received' => (int) $in->sum('amount'),
            'refunded' => (int) abs($out->sum('amount')),
            'net' => (int) $payments->sum('amount'),
            'online' => (int) $online,
            'cash' => (int) ($in->sum('amount') - $online),
            'byUser' => $payments->groupBy('by_name')->map(fn ($rows, $name) => [
                'by' => $name,
                'received' => (int) $rows->where('amount', '>', 0)->sum('amount'),
                'refunded' => (int) abs($rows->where('amount', '<', 0)->sum('amount')),
            ])->values(),
            'items' => $payments->map(fn (Payment $p) => [
                'id' => $p->id,
                'invoiceId' => $p->invoice_id,
                'at' => $p->paid_at->format('Y-m-d\TH:i'),
                'kind' => $p->kind->value,
                'amount' => abs($p->amount),
                'patient' => $p->invoice->patient()->name,
                'by' => $p->by_name,
                'online' => $p->by_name === PaymentGateway::BY_NAME,
                'note' => $p->note,
            ]),
        ]);
    }

    public function debts(): JsonResponse
    {
        $rows = Invoice::with(RevenueService::RELATIONS)
            ->where(fn ($q) => $q
                ->whereHas('appointment', fn ($a) => $a->whereDate('date', '<', today()))
                ->orWhereHas('labRequest', fn ($l) => $l->where('requested_at', '<', today()->startOfDay())))
            ->get()
            ->reject->isVoid()
            ->filter(fn (Invoice $i) => $i->total() > $i->paid())
            ->map(fn (Invoice $i) => [
                'invoiceId' => $i->id,
                'date' => $i->day(),
                'patientId' => $i->patient()->id,
                'patient' => $i->patient()->name,
                'phone' => $i->patient()->phone,
                'doctor' => $i->doctorName(),
                'total' => $i->total(),
                'paid' => $i->paid(),
                'remaining' => $i->total() - $i->paid(),
            ])
            ->sortBy('date')->values();

        return $this->ok(['total' => $rows->sum('remaining'), 'items' => $rows]);
    }
}
