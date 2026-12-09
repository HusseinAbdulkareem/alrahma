<?php

namespace App\Http\Controllers\Api\Pharmacy;

use App\Exceptions\ClinicException;
use App\Http\Controllers\Controller;
use App\Models\Medicine;
use App\Models\Prescription;
use App\Models\PrescriptionDispense;
use App\Models\Setting;
use App\Support\Audit;
use App\Support\Input;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PrescriptionController extends Controller
{
    private const RELATIONS = ['patient', 'doctor', 'items.medicine', 'items.dispenseLines', 'dispenser'];

    public function index(Request $request): JsonResponse
    {
        $data = $request->validate([
            'search' => 'nullable|string|max:100',
            'status' => 'nullable|in:ready,partial,dispensed,expired,cancelled',
            'perPage' => 'nullable|integer|between:1,100',
        ]);
        $term = Input::digits($data['search'] ?? '');

        $page = $this->withStatus(Prescription::with(self::RELATIONS), $data['status'] ?? null)
            ->when($term !== '', function ($q) use ($term) {
                $like = '%'.addcslashes($term, '%_\\').'%';
                $q->where(fn ($w) => $w
                    ->whereHas('patient', fn ($p) => $p->where('name', 'ilike', $like))
                    ->orWhereRaw('cast(id as text) like ?', [$like]));
            })
            ->orderByDesc('issued_at')->orderByDesc('id')
            ->paginate($data['perPage'] ?? 20);

        return $this->ok([
            'stats' => [
                'ready' => $this->withStatus(Prescription::query(), 'ready')->count(),
                'partial' => $this->withStatus(Prescription::query(), 'partial')->count(),
                'dispensed' => $this->withStatus(Prescription::query(), 'dispensed')->count(),
                'expired' => $this->withStatus(Prescription::query(), 'expired')->count(),
            ],
            'items' => collect($page->items())->map(fn ($p) => $this->present($p)),
            'total' => $page->total(),
            'page' => $page->currentPage(),
            'perPage' => $page->perPage(),
        ]);
    }

    public function show(Prescription $prescription): JsonResponse
    {
        return $this->ok($this->present($prescription->load(self::RELATIONS)));
    }

    public function dispense(Request $request, Prescription $prescription): JsonResponse
    {
        $data = $request->validate([
            'items' => 'required|array|max:30',
            'items.*.id' => 'required|integer|distinct',
            'items.*.qty' => 'required|integer|min:0',
            'items.*.price' => 'nullable|integer|min:0|max:100000000',
            'close' => 'sometimes|boolean',
        ]);
        $quantities = array_column($data['items'], 'qty', 'id');
        $prices = array_column($data['items'], 'price', 'id');
        $close = (bool) ($data['close'] ?? false);

        DB::transaction(function () use ($request, $prescription, $quantities, $prices, $close) {
            $fresh = Prescription::with('items.dispenseLines')->whereKey($prescription->id)->lockForUpdate()->firstOrFail();
            $medicines = Medicine::whereIn('id', $fresh->items->pluck('medicine_id')->filter())->lockForUpdate()->get()->keyBy('id');

            if (! in_array($fresh->status(), ['ready', 'partial'], true)) {
                throw new ClinicException(match ($fresh->status()) {
                    'dispensed' => 'alreadyDispensed',
                    'cancelled' => 'prescriptionClosed',
                    default => 'prescriptionExpired',
                });
            }

            $open = $fresh->items->filter(fn ($i) => $i->remaining() > 0);
            if ($open->contains(fn ($i) => ! isset($quantities[$i->id])) || array_diff_key($quantities, $open->keyBy('id')->all())) {
                throw new ClinicException('dispenseAllItems');
            }

            foreach ($open as $item) {
                if ($quantities[$item->id] > $item->remaining()) {
                    throw new ClinicException('tooMuch', 422, ['drug' => $item->name, 'qty' => $item->remaining()]);
                }
            }

            if (array_sum($quantities) === 0) {
                throw new ClinicException('nothingDispensed');
            }

            $lines = [];
            foreach ($open as $item) {
                $qty = $quantities[$item->id];
                if ($qty === 0) {
                    continue;
                }
                $medicine = $medicines[$item->medicine_id] ?? null;

                if ($medicine) {
                    if ($medicine->isExpired()) {
                        throw new ClinicException('medicineExpired', 422, ['drug' => $item->name]);
                    }
                    if ($qty > $medicine->stock) {
                        throw new ClinicException('stockLow', 422, ['drug' => $item->name, 'stock' => $medicine->stock]);
                    }
                }

                $price = $prices[$item->id] ?? $medicine?->unit_price;
                if ($price === null) {
                    throw new ClinicException('priceRequired', 422, ['drug' => $item->name]);
                }
                $lines[] = [$item, $qty, $price, $medicine];
            }

            $dispense = $fresh->dispenses()->create([
                'dispensed_by' => $request->user()->id,
                'dispensed_at' => now(),
                'total' => array_sum(array_map(fn ($l) => $l[1] * $l[2], $lines)),
            ]);
            foreach ($lines as [$item, $qty, $price, $medicine]) {
                $dispense->lines()->create(['prescription_item_id' => $item->id, 'qty' => $qty, 'unit_price' => $price]);
                $item->update(['dispensed_qty' => (int) $item->dispensed_qty + $qty, 'unit_price' => $price]);
                $medicine?->decrement('stock', $qty);
            }

            if ($close || $fresh->items->every(fn ($i) => $i->remaining() === 0)) {
                $fresh->update(['dispensed_at' => now(), 'dispensed_by' => $request->user()->id]);
            }
        });

        $done = $prescription->fresh(self::RELATIONS);
        Audit::log('update', "صرف وصفة رقم {$done->id} للمريض {$done->patient->name}".($done->status() === 'partial' ? ' (صرف جزئي)' : '').' — مجموع المصروف '.number_format($done->total()).' د.ع');

        return $this->ok($this->present($done), $done->status() === 'partial' ? __('clinic.dispensedPartly') : __('clinic.dispensed'));
    }

    public function revert(Request $request, Prescription $prescription, string $dispense): JsonResponse
    {
        $data = $request->validate(['reason' => 'required|string|min:3|max:255']);

        DB::transaction(function () use ($prescription, $dispense, $data) {
            $fresh = Prescription::with('items.dispenseLines')->whereKey($prescription->id)->lockForUpdate()->firstOrFail();
            $batch = $fresh->dispenses()->where('id', (int) $dispense)->first() ?? throw new ClinicException('notFound', 404);

            if (! $this->canRevert($fresh, $batch)) {
                throw new ClinicException('cannotRevert');
            }

            $lines = $batch->lines()->get();
            $medicines = Medicine::whereIn('id', $fresh->items->whereIn('id', $lines->pluck('prescription_item_id'))->pluck('medicine_id')->filter())
                ->lockForUpdate()->get()->keyBy('id');

            foreach ($lines as $line) {
                $item = $fresh->items->firstWhere('id', $line->prescription_item_id);
                $left = $item->dispenseLines->where('dispense_id', '!=', $batch->id);
                $item->update([
                    'dispensed_qty' => $left->sum('qty') ?: null,
                    'unit_price' => $left->last()?->unit_price,
                ]);
                $medicines[$item->medicine_id]?->increment('stock', $line->qty);
            }

            $batch->delete();
            $fresh->update(['dispensed_at' => null, 'dispensed_by' => null]);
            Audit::log('update', "إلغاء دفعة صرف من الوصفة {$fresh->id} بمبلغ ".number_format($batch->total)." د.ع ({$data['reason']})");
        });

        return $this->ok($this->present($prescription->fresh(self::RELATIONS)), __('clinic.reverted'));
    }

    private function canRevert(Prescription $p, PrescriptionDispense $batch): bool
    {
        return ! $p->cancelled_at
            && $p->validUntil()->gte(today())
            && $batch->dispensed_at->isSameMonth(today())
            && $p->dispenses()->reorder('id', 'desc')->value('id') === $batch->id;
    }

    private function withStatus(Builder $query, ?string $status): Builder
    {
        $oldest = today()->subDays(Setting::policies()['prescriptionValidityDays']);

        return match ($status) {
            'dispensed' => $query->whereNotNull('dispensed_at'),
            'ready' => $query->whereNull('dispensed_at')->whereNull('cancelled_at')->where('issued_at', '>=', $oldest)
                ->whereDoesntHave('items', fn ($i) => $i->where('dispensed_qty', '>', 0)),
            'partial' => $query->whereNull('dispensed_at')->whereNull('cancelled_at')->where('issued_at', '>=', $oldest)
                ->whereHas('items', fn ($i) => $i->where('dispensed_qty', '>', 0)),
            'expired' => $query->whereNull('dispensed_at')->whereNull('cancelled_at')->where('issued_at', '<', $oldest),
            'cancelled' => $query->whereNotNull('cancelled_at'),
            default => $query,
        };
    }

    private function present(Prescription $p): array
    {
        return [
            'id' => $p->id,
            'patient' => $p->patient->name,
            'gender' => $p->patient->gender->value,
            'age' => $p->patient->birth_date->age,
            'doctor' => $p->doctor->name,
            'issuedAt' => $p->issued_at->format('Y-m-d\TH:i'),
            'validUntil' => $p->validUntil()->format('Y-m-d'),
            'status' => $p->status(),
            'dispensedAt' => $p->dispensed_at?->format('Y-m-d\TH:i'),
            'dispensedBy' => $p->dispenser?->name,
            'total' => $p->total(),
            'dispenses' => $p->dispenses()->with('dispenser')->get()->map(fn ($d) => [
                'id' => $d->id,
                'canRevert' => $this->canRevert($p, $d),
                'at' => $d->dispensed_at->format('Y-m-d\TH:i'),
                'by' => $d->dispenser?->name,
                'total' => $d->total,
            ]),
            'items' => $p->items->map(fn ($i) => [
                'id' => $i->id,
                'name' => $i->name,
                'dose' => $i->dose,
                'qty' => $i->qty,
                'dispensedQty' => (int) $i->dispensed_qty,
                'remaining' => $i->remaining(),
                'unitPrice' => $i->lastPrice(),
                'lineTotal' => $i->lineTotal(),
                'medicineId' => $i->medicine_id,
                'catalogPrice' => $i->medicine?->unit_price,
                'stock' => $i->medicine?->stock,
            ]),
        ];
    }
}
