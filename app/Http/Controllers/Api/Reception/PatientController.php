<?php

namespace App\Http\Controllers\Api\Reception;

use App\Exceptions\ClinicException;
use App\Http\Controllers\Controller;
use App\Models\Patient;
use App\Support\Audit;
use App\Support\Input;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PatientController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $data = $request->validate(['search' => 'nullable|string|max:100', 'perPage' => 'nullable|integer|between:1,100']);
        $term = Input::digits($data['search'] ?? '');

        $page = Patient::query()
            ->when($term !== '', function ($q) use ($term) {
                $like = '%'.addcslashes($term, '%_\\').'%';
                $q->where(fn ($w) => $w->where('name', 'ilike', $like)->orWhere('phone', 'like', $like));
            })
            ->orderByDesc('id')
            ->paginate($data['perPage'] ?? 20);

        return $this->ok([
            'items' => collect($page->items())->map(fn ($p) => $this->present($p)),
            'total' => $page->total(),
            'page' => $page->currentPage(),
            'perPage' => $page->perPage(),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $patient = Patient::create($this->validated($request));
        Audit::log('create', "إضافة مريض: {$patient->name}");

        return $this->ok($this->present($patient->refresh()), __('clinic.patientAdded'), 201);
    }

    public function update(Request $request, Patient $patient): JsonResponse
    {
        $patient->update($this->validated($request, $patient->id));
        Audit::log('update', "تعديل بيانات المريض: {$patient->name}");

        return $this->ok($this->present($patient), __('clinic.patientUpdated'));
    }

    private function validated(Request $request, ?int $exceptId = null): array
    {
        $request->merge([
            'name' => Input::name($request->input('name')),
            'phone' => Input::digits($request->input('phone')),
        ]);
        $data = $request->validate([
            'name' => 'required|string|min:3|max:100',
            'phone' => ['required', 'regex:/^07\d{9}$/'],
            'gender' => 'required|in:male,female',
            'birthDate' => 'required|date_format:Y-m-d|after:1900-01-01|before_or_equal:today',
        ]);

        if (Patient::existsFor($data['name'], $data['birthDate'], $exceptId)) {
            throw new ClinicException('duplicateAtDesk');
        }

        return [
            'name' => $data['name'], 'phone' => $data['phone'],
            'gender' => $data['gender'], 'birth_date' => $data['birthDate'],
        ];
    }

    private function present(Patient $p): array
    {
        return [
            'id' => $p->id,
            'name' => $p->name,
            'phone' => $p->phone,
            'gender' => $p->gender->value,
            'birthDate' => $p->birth_date->format('Y-m-d'),
            'noShowCount' => $p->noShows(),
            'hasAccount' => $p->account_id !== null,
        ];
    }
}
