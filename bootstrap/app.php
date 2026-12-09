<?php

use App\Exceptions\ClinicException;
use App\Http\Middleware\CloseStaleDays;
use App\Http\Middleware\EnsurePatient;
use App\Http\Middleware\EnsureRole;
use App\Http\Middleware\ReadableJson;
use App\Http\Middleware\SetLocale;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withBroadcasting(__DIR__.'/../routes/channels.php', ['prefix' => 'api', 'middleware' => ['api', 'auth:sanctum']])
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->append(ReadableJson::class);
        $middleware->api(prepend: [SetLocale::class, CloseStaleDays::class]);
        $middleware->alias(['patient' => EnsurePatient::class, 'role' => EnsureRole::class]);
        $middleware->redirectGuestsTo(fn () => null);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );
        $exceptions->dontReport(ClinicException::class);
        $exceptions->dontFlash(['card', 'cvv']);

        $fail = fn (string $message, int $status, array $extra = []) => response()->json(
            ['success' => false, 'message' => $message] + $extra, $status,
        );

        $exceptions->render(fn (ClinicException $e) => $fail($e->getMessage(), $e->status));
        $exceptions->render(fn (ValidationException $e, Request $request) => $request->is('api/*')
            ? $fail($e->validator->errors()->first(), 422, ['errors' => $e->errors()])
            : null);
        $exceptions->render(fn (AuthenticationException $e, Request $request) => $request->is('api/*')
            ? $fail(__('clinic.unauthenticated'), 401)
            : null);
        $exceptions->render(fn (HttpExceptionInterface $e, Request $request) => $request->is('api/*')
            ? $fail(__(match ($e->getStatusCode()) {
                403 => 'clinic.forbidden',
                404 => 'clinic.notFound',
                413 => 'clinic.tooLarge',
                429 => 'clinic.tooMany',
                default => 'clinic.error',
            }), $e->getStatusCode())
            : null);
    })->create();
