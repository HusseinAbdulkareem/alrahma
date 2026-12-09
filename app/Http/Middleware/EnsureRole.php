<?php

namespace App\Http\Middleware;

use App\Exceptions\ClinicException;
use App\Models\User;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureRole
{
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = $request->user();

        if (! $user instanceof User || ! $user->is_active || ! in_array($user->role->value, $roles, true)) {
            throw new ClinicException('forbidden', 403);
        }

        return $next($request);
    }
}
