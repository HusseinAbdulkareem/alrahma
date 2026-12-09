<?php

namespace App\Http\Middleware;

use App\Exceptions\ClinicException;
use App\Models\Account;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsurePatient
{
    public function handle(Request $request, Closure $next): Response
    {
        if (! $request->user() instanceof Account) {
            throw new ClinicException('forbidden', 403);
        }

        return $next($request);
    }
}
