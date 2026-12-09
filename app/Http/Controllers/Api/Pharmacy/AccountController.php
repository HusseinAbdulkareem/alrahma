<?php

namespace App\Http\Controllers\Api\Pharmacy;

use App\Http\Controllers\Controller;
use App\Models\PrescriptionDispense;
use Carbon\CarbonImmutable;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AccountController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $data = $request->validate([
            'month' => 'nullable|date_format:Y-m',
            'search' => 'nullable|string|max:100',
            'perPage' => 'nullable|integer|between:1,100',
        ]);
        $month = $data['month'] ?? today()->format('Y-m');
        $start = CarbonImmutable::parse("$month-01")->startOfDay();

        $inMonth = fn () => PrescriptionDispense::whereBetween('dispensed_at', [$start, $start->endOfMonth()]);

        $all = $inMonth()->get();
        $term = trim($data['search'] ?? '');
        $page = $inMonth()->with('prescription.patient', 'prescription.doctor', 'dispenser', 'lines.item')
            ->when($term !== '', fn ($q) => $q->whereHas('prescription.patient', fn ($p) => $p->where('name', 'ilike', '%'.addcslashes($term, '%_\\').'%')))
            ->orderByDesc('dispensed_at')->orderByDesc('id')
            ->paginate($data['perPage'] ?? 15);

        $prescriptions = $all->pluck('prescription_id')->unique()->count();

        return $this->ok([
            'month' => $month,
            'stats' => [
                'sales' => (int) $all->sum('total'),
                'prescriptions' => $prescriptions,
                'average' => $prescriptions ? (int) round($all->sum('total') / $prescriptions) : 0,
                'unpriced' => $all->where('total', 0)->count(),
            ],
            'items' => collect($page->items())->map(fn ($d) => [
                'id' => $d->id,
                'prescriptionId' => $d->prescription_id,
                'patient' => $d->prescription->patient->name,
                'doctor' => $d->prescription->doctor->name,
                'dispensedAt' => $d->dispensed_at->format('Y-m-d\TH:i'),
                'dispensedBy' => $d->dispenser?->name,
                'total' => $d->total,
                'items' => $d->lines->map(fn ($l) => [
                    'name' => $l->item->name, 'qty' => $l->qty, 'unitPrice' => $l->unit_price, 'lineTotal' => $l->qty * $l->unit_price,
                ])->values(),
            ]),
            'total' => $page->total(),
            'page' => $page->currentPage(),
            'perPage' => $page->perPage(),
        ]);
    }
}
