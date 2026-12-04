<?php

namespace App\Http\Middleware;

use App\Http\ReadCache;
use App\Models\Salon;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\Response;

final class InvalidateApiReadCache
{
    public function handle(Request $request, Closure $next): Response
    {
        $response = $next($request);

        if (! ReadCache::enabled() || ! $response->isSuccessful() || $request->isMethodSafe()
            || ! $request->is('api/v1/*') || $request->is('api/v1/auth/*')) {
            return $response;
        }

        $user = $request->user();
        if (! $user) {
            return $response;
        }

        $platformWrite = $request->is('api/v1/platform/*');
        $salon = $platformWrite ? $request->route('salon') : $user->salon_id;
        $salonId = $salon instanceof Salon ? $salon->getKey() : $salon;
        $platformAffected = $platformWrite || $request->is('api/v1/salon/profile', 'api/v1/salon/profile/logo');
        $invalidate = static function () use ($salonId, $platformAffected): void {
            if ($salonId !== null) {
                // Salon-wide invalidation also refreshes branch reports that use this data.
                ReadCache::invalidate("salon:{$salonId}");
            }
            if ($platformAffected) {
                ReadCache::invalidate('platform');
            }
        };

        // Database writes normally commit inside the handler. If a transaction is still open,
        // defer the invalidation so a rolled-back save cannot affect cached reads.
        if (DB::transactionLevel() > 0) {
            DB::afterCommit($invalidate);
        } else {
            $invalidate();
        }

        return $response;
    }
}
