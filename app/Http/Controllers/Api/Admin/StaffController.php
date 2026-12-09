<?php

namespace App\Http\Controllers\Api\Admin;

use App\Enums\Role;
use App\Exceptions\ClinicException;
use App\Http\Controllers\Controller;
use App\Models\Doctor;
use App\Models\Prescription;
use App\Models\User;
use App\Support\Audit;
use App\Support\Input;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class StaffController extends Controller
{
    public function index(): JsonResponse
    {
        return $this->ok(
            User::with('doctor')->where('role', '!=', Role::Admin)->orderByDesc('id')->get()->map(fn ($u) => $this->present($u)),
        );
    }

    public function store(Request $request): JsonResponse
    {
        $user = DB::transaction(function () use ($request) {
            $user = User::create($this->validated($request));
            $this->syncDoctor($user);

            return $user;
        });
        Audit::log('create', "إضافة حساب الموظف: {$user->name}");

        return $this->ok($this->present($user->load('doctor')), __('clinic.saved'), 201);
    }

    public function update(Request $request, string $staff): JsonResponse
    {
        $user = $this->find($staff);

        DB::transaction(function () use ($request, $user) {
            $user->fill($this->validated($request, $user));
            $signOut = $user->isDirty(['role', 'password', 'phone']) || ($user->isDirty('is_active') && ! $user->is_active);
            $user->save();
            if ($signOut) {
                $user->tokens()->delete();
            }
            $this->syncDoctor($user);
        });
        Audit::log('update', "تعديل حساب الموظف: {$user->name}");

        return $this->ok($this->present($user->load('doctor')), __('clinic.saved'));
    }

    public function destroy(string $staff): JsonResponse
    {
        $user = $this->find($staff);

        if (Prescription::where('dispensed_by', $user->id)->exists()) {
            throw new ClinicException('staffHasHistory');
        }

        DB::transaction(function () use ($user) {
            $user->tokens()->delete();
            $user->delete();
        });
        Audit::log('delete', "حذف حساب الموظف: {$user->name}");

        return $this->ok(message: __('clinic.deleted'));
    }

    private function find(string $id): User
    {
        return User::where('role', '!=', Role::Admin)->findOrFail((int) $id);
    }

    private function validated(Request $request, ?User $user = null): array
    {
        $request->merge([
            'name' => Input::name($request->input('name')),
            'phone' => Input::digits($request->input('phone')),
        ]);
        $data = $request->validate([
            'name' => 'required|string|min:3|max:100',
            'phone' => ['required', 'regex:/^07\d{9}$/', Rule::unique('users', 'phone')->ignore($user?->id)],
            'role' => 'required|in:reception,doctor,lab,pharmacy,accountant',
            'isActive' => 'required|boolean',
            'password' => [$user ? 'nullable' : 'required', 'string', 'min:8', 'max:100'],
        ]);

        return [
            'name' => $data['name'], 'phone' => $data['phone'], 'role' => $data['role'], 'is_active' => $data['isActive'],
        ] + (empty($data['password']) ? [] : ['password' => $data['password']]);
    }

    private function syncDoctor(User $user): void
    {
        if ($user->role !== Role::Doctor) {
            Doctor::where('user_id', $user->id)->update(['user_id' => null]);

            return;
        }

        if (! Doctor::where('user_id', $user->id)->exists()) {
            Doctor::where('phone', $user->phone)->whereNull('user_id')->first()?->forceFill(['user_id' => $user->id])->save();
        }
    }

    private function present(User $u): array
    {
        return [
            'id' => $u->id,
            'name' => $u->name,
            'phone' => $u->phone,
            'role' => $u->role->value,
            'isActive' => $u->is_active,
            'doctorId' => $u->doctor?->id,
        ];
    }
}
