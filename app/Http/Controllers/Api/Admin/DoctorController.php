<?php

namespace App\Http\Controllers\Api\Admin;

use App\Enums\AppointmentStatus;
use App\Enums\TicketStatus;
use App\Exceptions\ClinicException;
use App\Http\Controllers\Controller;
use App\Models\Appointment;
use App\Models\Doctor;
use App\Models\LabRequest;
use App\Models\Prescription;
use App\Models\Settlement;
use App\Models\User;
use App\Models\Visit;
use App\Services\Rebooker;
use App\Support\Audit;
use App\Support\Input;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class DoctorController extends Controller
{
    public function index(): JsonResponse
    {
        return $this->ok(Doctor::orderByDesc('id')->get()->map(fn ($d) => $this->present($d)));
    }

    public function store(Request $request): JsonResponse
    {
        $doctor = Doctor::create($this->validated($request));
        $this->linkLogin($doctor);
        Audit::log('create', "إضافة طبيب: {$doctor->name}");

        return $this->ok($this->present($doctor->refresh()), __('clinic.saved'), 201);
    }

    public function update(Request $request, Doctor $doctor, Rebooker $rebooker): JsonResponse
    {
        $oldFee = $doctor->consultation_fee;
        $wasActive = $doctor->is_active;
        $doctor->update($this->validated($request, $doctor));
        $this->linkLogin($doctor);

        $affected = $wasActive && ! $doctor->is_active ? $rebooker->doctorStopped($doctor) : collect();

        Audit::log('update', $oldFee !== $doctor->consultation_fee
            ? "تعديل كشفية {$doctor->name} إلى ".number_format($doctor->consultation_fee).' د.ع'
            : "تعديل بيانات {$doctor->name}");

        return $this->ok(
            $this->present($doctor) + ['affected' => $affected],
            $affected->isEmpty() ? __('clinic.saved') : __('clinic.rebookNeeded', ['total' => $affected->count(), 'count' => $affected->where('notified', true)->count()]),
        );
    }

    public function destroy(Doctor $doctor): JsonResponse
    {
        $hasHistory = collect([Appointment::class, Visit::class, Prescription::class, LabRequest::class, Settlement::class])
            ->contains(fn ($model) => $model::where('doctor_id', $doctor->id)->exists());

        if ($hasHistory) {
            throw new ClinicException('doctorHasHistory');
        }

        $doctor->delete();
        Audit::log('delete', "حذف طبيب: {$doctor->name}");

        return $this->ok(message: __('clinic.deleted'));
    }

    private function validated(Request $request, ?Doctor $doctor = null): array
    {
        $request->merge([
            'name' => Input::name($request->input('name')),
            'phone' => Input::digits($request->input('phone')),
        ]);
        $data = $request->validate([
            'name' => 'required|string|min:3|max:100',
            'specialty' => 'required|string|min:2|max:100',
            'phone' => ['required', 'regex:/^07\d{9}$/', Rule::unique('doctors', 'phone')->ignore($doctor?->id)],
            'newVisitMinutes' => 'required|integer|between:5,120',
            'followUpMinutes' => 'required|integer|between:5,120',
            'consultationFee' => 'required|integer|between:1,100000000',
            'clinicShare' => 'required|integer|min:0|lte:consultationFee',
            'isActive' => 'required|boolean',
        ]);

        return [
            'name' => $data['name'], 'specialty' => $data['specialty'], 'phone' => $data['phone'],
            'new_visit_minutes' => $data['newVisitMinutes'], 'follow_up_minutes' => $data['followUpMinutes'],
            'consultation_fee' => $data['consultationFee'], 'clinic_share' => $data['clinicShare'],
            'is_active' => $data['isActive'],
        ];
    }

    private function linkLogin(Doctor $doctor): void
    {
        if ($doctor->user_id) {
            return;
        }

        $user = User::where('role', 'doctor')->where('phone', $doctor->phone)->whereDoesntHave('doctor')->first();
        if ($user) {
            $doctor->forceFill(['user_id' => $user->id])->save();
        }
    }

    private function present(Doctor $d): array
    {
        return [
            'id' => $d->id,
            'name' => $d->name,
            'specialty' => $d->specialty,
            'phone' => $d->phone,
            'newVisitMinutes' => $d->new_visit_minutes,
            'followUpMinutes' => $d->follow_up_minutes,
            'consultationFee' => $d->consultation_fee,
            'clinicShare' => $d->clinic_share,
            'isActive' => $d->is_active,
            'hasLogin' => $d->user_id !== null,
            'upcomingAppointments' => $d->appointments()->where('status', AppointmentStatus::Booked)
                ->whereDate('date', '>=', today())
                ->whereDoesntHave('ticket', fn ($q) => $q->where('status', '!=', TicketStatus::Booked))
                ->count(),
        ];
    }
}
