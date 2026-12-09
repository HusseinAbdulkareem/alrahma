<?php

namespace App\Http\Controllers\Api\Lab;

use App\Http\Controllers\Controller;
use App\Models\Doctor;
use App\Models\LabRequest;
use App\Models\Patient;
use App\Models\Service;
use App\Services\LabService;
use App\Services\Notifier;
use App\Support\Audit;
use App\Support\Input;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Validation\Rule;
use Symfony\Component\HttpFoundation\StreamedResponse;

class RequestController extends Controller
{
    private const RELATIONS = ['patient', 'doctor', 'service', 'changes', 'invoiceLine.invoice.services', 'invoiceLine.invoice.payments'];

    public function __construct(private LabService $lab) {}

    public function index(Request $request): JsonResponse
    {
        $data = $request->validate([
            'search' => 'nullable|string|max:100',
            'status' => 'nullable|in:pending,draft,confirmed,cancelled',
            'perPage' => 'nullable|integer|between:1,100',
        ]);

        $page = LabRequest::with(self::RELATIONS)
            ->when($data['search'] ?? null, function ($q, $term) {
                $like = '%'.addcslashes(trim($term), '%_\\').'%';
                $q->whereHas('patient', fn ($p) => $p->where('name', 'ilike', $like));
            })
            ->when($data['status'] ?? null, fn ($q, $status) => $q->where('status', $status))
            ->orderByDesc('requested_at')->orderByDesc('id')
            ->paginate($data['perPage'] ?? 20);

        $stats = LabRequest::query()->selectRaw('status, count(*) as total')->groupBy('status')->toBase()->pluck('total', 'status');

        return $this->ok([
            'stats' => [
                'pending' => (int) $stats->get('pending', 0),
                'draft' => (int) $stats->get('draft', 0),
                'confirmed' => (int) $stats->get('confirmed', 0),
            ],
            'items' => collect($page->items())->map(fn ($l) => $this->present($l)),
            'total' => $page->total(),
            'page' => $page->currentPage(),
            'perPage' => $page->perPage(),
        ]);
    }

    public function options(): JsonResponse
    {
        return $this->ok([
            'tests' => Service::where('is_active', true)->whereNotNull('result_kind')->orderBy('id')->get()
                ->map(fn ($s) => ['id' => $s->id, 'name' => $s->name, 'price' => $s->price, 'currency' => $s->currency]),
            'doctors' => Doctor::where('is_active', true)->orderBy('id')->get(['id', 'name']),
        ]);
    }

    public function patients(Request $request): JsonResponse
    {
        $data = $request->validate(['search' => 'required|string|min:2|max:100']);
        $like = '%'.addcslashes(Input::digits($data['search']), '%_\\').'%';

        return $this->ok(
            Patient::where('name', 'ilike', $like)->orWhere('phone', 'like', $like)
                ->orderBy('name')->limit(20)->get(['id', 'name', 'phone']),
        );
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'patientId' => 'required|integer|exists:patients,id',
            'serviceId' => [
                'required', 'integer',
                Rule::exists('services', 'id')->where('is_active', true)->whereNotNull('result_kind'),
            ],
            'doctorId' => 'nullable|integer|exists:doctors,id',
        ]);

        $created = $this->lab->create($data['patientId'], Service::findOrFail($data['serviceId']), $data['doctorId'] ?? null);

        return $this->ok($this->present($created->load(self::RELATIONS)), __('clinic.labAdded'), 201);
    }

    public function result(Request $request, LabRequest $labRequest): JsonResponse
    {
        $isNumber = $labRequest->result_kind === 'number';
        $request->merge(['value' => $request->filled('value') ? Input::digits($request->input('value')) : null]);

        $data = $request->validate([
            'value' => $isNumber ? 'required|numeric|between:0,1000000' : 'prohibited',
            'file' => $isNumber ? 'prohibited' : 'required|file|mimes:pdf,jpg,jpeg,png|max:10240',
            'reason' => 'nullable|string|max:255',
        ]);

        $saved = $this->lab->saveResult(
            $labRequest,
            $isNumber ? (string) $data['value'] : null,
            $request->file('file'),
            isset($data['reason']) ? trim($data['reason']) : null,
            $request->user(),
        );

        $saved->load(self::RELATIONS);
        Audit::log('update', "حفظ نتيجة {$saved->service->name} للمريض {$saved->patient->name}");

        return $this->ok($this->present($saved), __('clinic.resultSaved'));
    }

    public function confirm(LabRequest $labRequest): JsonResponse
    {
        $this->lab->confirm($labRequest);

        $done = $labRequest->fresh(self::RELATIONS);
        Audit::log('update', "اعتماد نتيجة {$done->service->name} للمريض {$done->patient->name}");

        $about = ['patient' => $done->patient->name, 'test' => $done->service->name, 'labRequestId' => $done->id];
        Notifier::patient($done->patient, 'labReady', $about);
        if ($done->doctor) {
            Notifier::doctor($done->doctor, 'labResult', $about);
        }

        return $this->ok($this->present($done), __('clinic.resultConfirmed'));
    }

    public function cancel(LabRequest $labRequest): JsonResponse
    {
        $cancelled = $this->lab->cancel($labRequest);
        Audit::log('update', "إلغاء تحليل {$cancelled->service->name} للمريض {$cancelled->patient->name}");

        return $this->ok($this->present($cancelled->load(self::RELATIONS)), __('clinic.labCancelledDone'));
    }

    public function file(LabRequest $labRequest): StreamedResponse
    {
        return $labRequest->downloadResult();
    }

    private function present(LabRequest $l): array
    {
        return [
            'id' => $l->id,
            'patientId' => $l->patient_id,
            'patient' => $l->patient->name,
            'gender' => $l->patient->gender->value,
            'age' => $l->patient->birth_date->age,
            'doctor' => $l->doctor?->name,
            'test' => [
                'name' => $l->service->name,
                ...$l->reference(),
            ],
            'requestedAt' => $l->requested_at->format('Y-m-d\TH:i'),
            'status' => $l->status->value,
            'paid' => $l->isPaid(),
            'result' => $l->result_value !== null || $l->result_file !== null
                ? ['value' => $l->result_value, 'fileName' => $l->result_file, 'hasFile' => $l->result_path !== null]
                : null,
            'abnormal' => $l->isAbnormal(),
            'history' => $l->changes->sortBy('changed_at')->values()->map(fn ($h) => [
                'previous' => $h->previous, 'reason' => $h->reason, 'by' => $h->by_name,
                'at' => Carbon::parse($h->changed_at)->format('Y-m-d\TH:i'),
            ]),
        ];
    }
}
