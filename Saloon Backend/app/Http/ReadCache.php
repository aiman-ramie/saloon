<?php

namespace App\Http;

use Closure;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Throwable;

/** Reuses successful API reads without making Redis a dependency for database work. */
final class ReadCache
{
    // Stable lists can be reused for an hour because writes invalidate them after commit.
    public const STABLE_DATA_TTL = 3600;

    // Keep the generation available longer than any cached response.
    private const GENERATION_TTL = 86_400;

    public static function enabled(): bool
    {
        return (bool) config('cache.api.enabled');
    }

    public static function remember(Request $request, Closure $load, int $seconds = 30): JsonResponse
    {
        // Arbitrary search strings have low reuse and can create many cache entries.
        if (! self::enabled() || $request->getContent() !== '' || $request->anyFilled(['search', 'daily_search'])) {
            return $load();
        }

        $user = $request->user();
        $scope = $user->role === 'super_admin' ? 'platform' : "salon:{$user->salon_id}";

        $key = null;
        $cached = null;
        try {
            $cache = Cache::store(config('cache.api.store'));
            $generationKey = self::generationKey($scope);
            $generation = $cache->get($generationKey);
            if ($generation === null) {
                // An atomic add leaves a generation from a concurrent save intact.
                $token = (string) Str::uuid();
                $generation = $cache->add($generationKey, $token, self::GENERATION_TTL) ? $token : $cache->get($generationKey);
            }
            if ($generation !== null) {
                // Include permission scope and the full URL, which also carries filters and pagination.
                $key = 'api-read:'.$generation.':'.hash('sha256', json_encode([
                    $scope, $user->branch_id, $user->id, $user->role, $request->fullUrl(),
                ], JSON_THROW_ON_ERROR));
                $cached = $cache->get($key);
            }
        } catch (Throwable) {
            // A Redis connection failure must still allow the original MySQL read.
            $key = null;
        }

        if (is_string($cached)) {
            return JsonResponse::fromJsonString($cached);
        }

        // Keep database queries and validation outside the Redis exception handler.
        $response = $load();
        if ($key !== null && $response->getStatusCode() === 200) {
            try {
                $cache->put($key, $response->getContent(), $seconds);
            } catch (Throwable) {
                // MySQL already supplied the response, so return it even if Redis cannot store it.
            }
        }

        return $response;
    }

    public static function invalidate(string $scope): void
    {
        try {
            // Advance the scope generation so every cached filter and page becomes obsolete.
            // A read already in progress can only populate its old generation.
            Cache::store(config('cache.api.store'))->put(self::generationKey($scope), (string) Str::uuid(), self::GENERATION_TTL);
        } catch (Throwable) {
            Log::warning('Could not invalidate API read cache. Existing entries will expire automatically.', ['scope' => $scope]);
        }
    }

    private static function generationKey(string $scope): string
    {
        return "api-read:generation:{$scope}";
    }
}
