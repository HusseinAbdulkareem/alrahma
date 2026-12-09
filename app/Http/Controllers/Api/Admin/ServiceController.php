<?php

namespace App\Http\Controllers\Api\Admin;

use App\Exceptions\ClinicException;
use App\Http\Controllers\Controller;
use App\Models\InvoiceService;
use App\Models\LabRequest;
use App\Models\Service;
use App\Support\Audit;
use App\Support\Input;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ServiceController extends Controller
{
    public function index(): JsonResponse
    {
        return $this->ok(Service::orderByDesc('id')->get()->map(fn ($s) => $this->present($s)));
    }

    public function store(Request $request): JsonResponse
    {
        $service = Service::create($this->validated($request));
        Audit::log('create', "إضافة خدمة: {$service->name}");

        return $this->ok($this->present($service), __('clinic.saved'), 201);
    }

    public function update(Request $request, Service $service): JsonResponse
    {
        $service->update($this->validated($request, $service));
        Audit::log('update', "تعديل خدمة: {$service->name} ({$service->price} {$service->currency})");

        return $this->ok($this->present($service), __('clinic.saved'));
    }

    public function destroy(Service $service): JsonResponse
    {
        if (InvoiceService::where('service_id', $service->id)->exists() || LabRequest::where('service_id', $service->id)->exists()) {
            throw new ClinicException('serviceHasHistory');
        }

        $service->delete();
        Audit::log('delete', "حذف خدمة: {$service->name}");

        return $this->ok(message: __('clinic.deleted'));
    }

    private function validated(Request $request, ?Service $service = null): array
    {
        $request->merge(['name' => Input::name($request->input('name'))]);
        $data = $request->validate([
            'name' => 'required|string|min:2|max:100',
            'category' => 'required|in:analysis,xray,procedure',
            'price' => 'required|integer|between:1,100000000',
            'currency' => 'required|in:IQD,USD',
            'isActive' => 'required|boolean',
            'resultKind' => 'nullable|in:number,file',
            'resultUnit' => 'nullable|string|max:20',
            'resultMin' => 'nullable|numeric|min:0',
            'resultMax' => 'nullable|numeric|min:0|gte:resultMin',
        ]);

        $kind = $data['category'] === 'procedure'
            ? null
            : ($data['resultKind'] ?? $service?->result_kind ?? 'file');
        $number = $kind === 'number';
        $keep = fn (string $input, string $column) => ! $number ? null
            : ($request->has($input) ? $data[$input] ?? null : $service?->{$column});

        return [
            'name' => $data['name'], 'category' => $data['category'], 'price' => $data['price'],
            'currency' => $data['currency'], 'is_active' => $data['isActive'],
            'result_kind' => $kind,
            'result_unit' => $keep('resultUnit', 'result_unit'),
            'result_min' => $keep('resultMin', 'result_min'),
            'result_max' => $keep('resultMax', 'result_max'),
        ];
    }

    private function present(Service $s): array
    {
        return [
            'id' => $s->id,
            'name' => $s->name,
            'category' => $s->category,
            'price' => $s->price,
            'currency' => $s->currency,
            'isActive' => $s->is_active,
            'resultKind' => $s->result_kind,
            'resultUnit' => $s->result_unit,
            'resultMin' => $s->result_min,
            'resultMax' => $s->result_max,
        ];
    }
}
