<?php

namespace App\Http\Controllers\Api\Doctor;

use App\Enums\AppointmentStatus;
use App\Enums\LabStatus;
use App\Enums\TicketStatus;
use App\Models\Doctor;
use App\Models\FileAccess;
use App\Models\Patient;
use App\Models\Prescription;
use App\Services\Notifier;
use App\Support\Audit;
use App\Support\Input;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\StreamedResponse;

class PatientController extends DoctorController
{
    public function index(Request $request): JsonResponse
    {
        $data = $request->validate(['search' => 'nullable|string|max:100', 'perPage' => 'nullable|integer|between:1,100']);
        $term = Input::digits($data['search'] ?? '');

        $page = $this->mine($this->doctor($request))
            ->when($term !== '', function ($q) use ($term) {
                $like = '%'.addcslashes($term, '%_\\').'%';
                $q->where(fn ($w) => $w->where('name', 'ilike', $like)->orWhere('phone', 'like', $like));
            })
            ->withCount('visits')
            ->withMax('visits as last_visit', 'date')
            ->orderByRaw('last_visit desc nulls last')->orderBy('id')
            ->paginate($data['perPage'] ?? 20);

        return $this->ok([
            'items' => collect($page->items())->map(fn (Patient $p) => $this->person($p) + [
                'visitsCount' => $p->visits_count,
                'lastVisit' => $p->last_visit,
            ]),
            'total' => $page->total(),
            'page' => $page->currentPage(),
            'perPage' => $page->perPage(),
        ]);
    }

    public function show(Request $request, string $patient): JsonResponse
    {
        $doctor = $this->doctor($request);
        $file = $this->mine($doctor)->findOrFail((int) $patient);
        $today = $this->withToday($doctor, Patient::whereKey($file->id))->exists();

        $seen = FileAccess::where('patient_id', $file->id)
            ->where('user_id', $request->user()->id)
            ->where('accessed_at', '>', now()->subMinutes(10))
            ->exists();

        if (! $seen) {
            FileAccess::create([
                'patient_id' => $file->id,
                'user_id' => $request->user()->id,
                'user_name' => $request->user()->name,
                'role' => 'طبيب',
                'basis' => $today ? 'appointment' : 'previous',
                'accessed_at' => now(),
            ]);
        }

        return $this->ok([
            'patient' => $this->person($file),
            'visits' => $file->visits()->with('doctor', 'changes')->orderByDesc('date')->orderByDesc('id')->get()->map(fn ($v) => [
                'id' => $v->id,
                'date' => $v->date->format('Y-m-d'),
                'doctor' => $v->doctor->name,
                'complaint' => $v->complaint,
                'diagnosis' => $v->diagnosis,
                'notes' => $v->notes,
                'mine' => $v->doctor_id === $doctor->id,
                'history' => $v->changes->map(fn ($c) => [
                    'previous' => $c->previous, 'reason' => $c->reason, 'by' => $c->by_name, 'at' => $c->changed_at->format('Y-m-d\TH:i'),
                ]),
            ]),
            'prescriptions' => $file->prescriptions()->with('doctor', 'items')->orderByDesc('issued_at')->get()->map(fn ($p) => [
                'id' => $p->id,
                'issuedAt' => $p->issued_at->format('Y-m-d\TH:i'),
                'dispensedAt' => $p->dispensed_at?->format('Y-m-d\TH:i'),
                'status' => $p->status(),
                'canEdit' => $p->doctor_id === $doctor->id && $p->status() === 'ready',
                'doctor' => $p->doctor->name,
                'items' => $p->items->map(fn ($i) => [
                    'medicineId' => $i->medicine_id, 'name' => $i->name, 'dose' => $i->dose, 'qty' => $i->qty, 'dispensedQty' => (int) $i->dispensed_qty,
                ]),
            ]),
            'labs' => $file->labRequests()->where('status', '!=', LabStatus::Cancelled)->with('service')->orderByDesc('requested_at')->get()->map(fn ($l) => [
                'id' => $l->id,
                'testName' => $l->service->name,
                'requestedAt' => $l->requested_at->format('Y-m-d\TH:i'),
                'status' => $l->status->value,
                'canCancel' => $l->doctor_id === $doctor->id && $l->status === LabStatus::Pending,
                'result' => $l->status === LabStatus::Confirmed ? [
                    'value' => $l->result_value,
                    'fileName' => $l->result_file,
                    ...$l->reference(),
                ] : null,
            ]),
        ]);
    }

    public function labFile(Request $request, string $patient, string $lab): StreamedResponse
    {
        return $this->mine($this->doctor($request))->findOrFail((int) $patient)->labRequests()
            ->where('status', LabStatus::Confirmed)
            ->findOrFail((int) $lab)
            ->downloadResult();
    }

    public function prescribe(Request $request, string $patient): JsonResponse
    {
        $data = $request->validate([
            'items' => 'required|array|min:1|max:30',
            'items.*.medicineId' => 'required|integer|distinct',
            'items.*.dose' => 'nullable|string|max:150',
            'items.*.qty' => 'required|integer|between:1,1000',
        ]);
        $doctor = $this->doctor($request);
        $file = $this->mine($doctor)->findOrFail((int) $patient);
        $lines = Prescription::linesFrom($data['items']);

        $prescription = DB::transaction(function () use ($doctor, $file, $lines) {
            $prescription = Prescription::create(['patient_id' => $file->id, 'doctor_id' => $doctor->id, 'issued_at' => now()]);
            foreach ($lines as $line) {
                $prescription->items()->create($line);
            }

            return $prescription;
        });

        $about = ['patient' => $file->name, 'doctor' => $doctor->name, 'date' => today()->format('Y-m-d'), 'time' => now()->format('H:i')];
        Notifier::role('pharmacy', 'newPrescription', $about);
        Notifier::patient($file, 'prescriptionIssued', $about);
        Audit::log('create', "وصفة جديدة رقم {$prescription->id} للمريض {$file->name}");

        return $this->ok(['id' => $prescription->id], __('clinic.saved'));
    }

    private function mine(Doctor $doctor): Builder
    {
        return Patient::where(fn ($q) => $q
            ->whereHas('visits', fn ($v) => $v->where('doctor_id', $doctor->id))
            ->orWhere(fn ($w) => $this->withToday($doctor, $w))
            ->orWhereHas('appointments', fn ($a) => $a
                ->where('doctor_id', $doctor->id)
                ->whereHas('ticket', fn ($t) => $t->where('status', TicketStatus::InConsult))));
    }

    private function withToday(Doctor $doctor, Builder $patients): Builder
    {
        return $patients->whereHas('appointments', fn ($a) => $a
            ->where('doctor_id', $doctor->id)
            ->whereDate('date', today())
            ->whereIn('status', [AppointmentStatus::Booked, AppointmentStatus::WalkIn]));
    }

    private function person(Patient $p): array
    {
        return [
            'id' => $p->id,
            'name' => $p->name,
            'phone' => $p->phone,
            'gender' => $p->gender->value,
            'age' => $p->birth_date->age,
        ];
    }
}
