<?php

namespace App\Http\Controllers\Api;

use App\Exceptions\ClinicException;
use App\Http\Controllers\Controller;
use App\Models\Account;
use App\Models\User;
use App\Support\Audit;
use App\Support\Input;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;
use Laravel\Sanctum\PersonalAccessToken;

class AuthController extends Controller
{
    public function login(Request $request): JsonResponse
    {
        $request->merge(['username' => Input::digits($request->input('username'))]);
        $data = $request->validate(['username' => 'required|string', 'password' => 'required|string']);

        $key = 'login:'.$data['username'];
        if (RateLimiter::tooManyAttempts($key, 5)) {
            throw new ClinicException('tooMany', 429);
        }

        $user = User::where('phone', $data['username'])->first();

        if (! $user || ! $user->is_active || ! Hash::check($data['password'], $user->password)) {
            RateLimiter::hit($key, 900);
            throw new ClinicException('badCredentials', 401);
        }

        RateLimiter::clear($key);

        Audit::log('login', 'تسجيل دخول إلى النظام', $user);

        return $this->ok([
            'token' => $user->createToken('dashboard', ['*'], now()->addHours(12))->plainTextToken,
            'user' => $this->profile($user),
        ]);
    }

    public function me(Request $request): JsonResponse
    {
        return $this->ok($this->profile($request->user()));
    }

    public function password(Request $request): JsonResponse
    {
        $user = $request->user();
        abort_unless($user instanceof User, 403);

        $data = $request->validate([
            'currentPassword' => 'required|string',
            'password' => 'required|string|min:8|max:100|confirmed|different:currentPassword',
        ]);

        if (! Hash::check($data['currentPassword'], $user->password)) {
            throw new ClinicException('wrongPassword');
        }

        $user->update(['password' => $data['password']]);
        $current = $user->currentAccessToken();
        $user->tokens()->when($current instanceof PersonalAccessToken, fn ($q) => $q->whereKeyNot($current->id))->delete();
        Audit::log('update', 'تغيير كلمة المرور', $user);

        return $this->ok(message: __('clinic.passwordChanged'));
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete();

        return $this->ok();
    }

    private function profile(User|Account $user): array
    {
        if ($user instanceof Account) {
            return ['id' => $user->id, 'phone' => $user->phone, 'role' => 'patient'];
        }

        if (! $user->is_active) {
            throw new ClinicException('unauthenticated', 401);
        }

        return [
            'id' => $user->id, 'name' => $user->name, 'phone' => $user->phone,
            'role' => $user->role->value, 'doctorId' => $user->doctor?->id, 'specialty' => $user->doctor?->specialty,
        ];
    }
}
