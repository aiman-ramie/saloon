<?php

namespace App\Services;

use App\Models\Salon;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;

final class CurrencyCatalog
{
    public const ENDPOINT = 'https://api.frankfurter.dev/v2/currencies';

    /** List the fiat currencies available for salon onboarding. */
    public static function codes(): array
    {
        return Cache::remember('salon:currencies:hourly:v1', now()->addHour(), function (): array {
            try {
                $response = Http::acceptJson()->connectTimeout(2)->timeout(4)->get(self::ENDPOINT);
                $records = $response->successful() ? $response->json() : null;
            } catch (ConnectionException) {
                $records = null;
            }

            $codes = collect(is_array($records) ? $records : [])
                ->filter(fn ($record) => is_array($record) && ($record['type'] ?? null) === 'currency')
                ->pluck('iso_code')
                ->filter(fn ($code) => is_string($code) && preg_match('/^[A-Z]{3}$/D', $code))
                ->unique()->sort()->values()->all();

            if ($codes === []) {
                return Cache::get('salon:currencies:last-good:v1', Salon::CURRENCIES);
            }

            $codes = array_values(array_unique([...Salon::CURRENCIES, ...$codes]));
            Cache::forever('salon:currencies:last-good:v1', $codes);

            return $codes;
        });
    }
}
