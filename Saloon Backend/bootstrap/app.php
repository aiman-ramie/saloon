
<?php

use App\Http\ApiErrorResponse;
use App\Http\Middleware\ApiSuccessMessage;
use App\Http\Middleware\InvalidateApiReadCache;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->trimStrings(except: ['initial_password', 'new_password', 'new_password_confirmation']);
        $middleware->api(prepend: [ApiSuccessMessage::class, InvalidateApiReadCache::class]);
    })
    // API requests receive JSON validation and authorization errors.
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->dontFlash(['initial_password', 'new_password', 'new_password_confirmation']);
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request, Throwable $e) => $request->is('api/*') || $request->expectsJson()
        );
        $exceptions->respond(fn (Response $response, Throwable $error, Request $request) => ApiErrorResponse::format($response, $request));
    })->create();
