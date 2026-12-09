<?php

namespace App\Http\Middleware;

use App\Services\DayCloser;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CloseStaleDays
{
    public function __construct(private DayCloser $closer) {}

    public function handle(Request $request, Closure $next): Response
    {
        $this->closer->close();

        return $next($request);
    }
}
