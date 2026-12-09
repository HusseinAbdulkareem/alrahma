<?php

namespace App\Http\Controllers\Api\Pharmacy;

use App\Http\Controllers\Controller;
use App\Models\Medicine;
use App\Support\Audit;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class MedicineController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $data = $request->validate([
            'search' => 'nullable|string|max:100',
            'status' => 'nullable|in:ok,low,out,expiring,expired,inactive',
            'perPage' => 'nullable|integer|between:1,100',
        ]);
        $term = trim($data['search'] ?? '');

        $query = Medicine::query()
            ->when($term !== '', fn ($q) => $q->where('name', 'ilike', '%'.addcslashes($term, '%_\\').'%'))
            ->orderBy('name');

        $all = $query->get();
        $filtered = isset($data['status']) ? $all->filter(fn (Medicine $m) => $m->status() === $data['status'])->values() : $all;

        $perPage = $data['perPage'] ?? 20;
        $page = max(1, (int) $request->query('page', 1));

        return $this->ok([
            'stats' => [
                'total' => $all->count(),
                'low' => $all->filter(fn ($m) => in_array($m->status(), ['low', 'out'], true))->count(),
                'expiring' => $all->filter(fn ($m) => $m->status() === 'expiring')->count(),
                'expired' => $all->filter(fn ($m) => $m->status() === 'expired')->count(),
            ],
            'items' => $filtered->forPage($page, $perPage)->map(fn ($m) => $this->present($m))->values(),
            'total' => $filtered->count(),
            'page' => $page,
            'perPage' => $perPage,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $medicine = Medicine::create($this->validated($request));
        Audit::log('create', "إضافة دواء إلى الصيدلية: {$medicine->name}");

        return $this->ok($this->present($medicine), __('clinic.saved'), 201);
    }

    public function update(Request $request, Medicine $medicine): JsonResponse
    {
        $medicine->update($this->validated($request, $medicine));
        Audit::log('update', "تعديل دواء: {$medicine->name} (مخزون {$medicine->stock})");

        return $this->ok($this->present($medicine->fresh()), __('clinic.saved'));
    }

    private function validated(Request $request, ?Medicine $medicine = null): array
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'min:2', 'max:150', Rule::unique('medicines', 'name')->ignore($medicine?->id)],
            'unitPrice' => 'required|integer|between:0,100000000',
            'stock' => 'required|integer|between:0,1000000',
            'expiresAt' => 'required|date_format:Y-m-d',
            'isActive' => 'sometimes|boolean',
        ]);

        return [
            'name' => trim($data['name']), 'unit_price' => $data['unitPrice'], 'stock' => $data['stock'],
            'expires_at' => $data['expiresAt'], 'is_active' => $data['isActive'] ?? true,
        ];
    }

    private function present(Medicine $m): array
    {
        return [
            'id' => $m->id, 'name' => $m->name, 'unitPrice' => $m->unit_price, 'stock' => $m->stock,
            'expiresAt' => $m->expires_at->format('Y-m-d'), 'isActive' => $m->is_active, 'status' => $m->status(),
        ];
    }
}
