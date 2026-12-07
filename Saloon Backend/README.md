# Laravel API Starter

SalonOS uses Laravel 12 browser-session authentication.

## Requirements

- PHP 8.2+
- Composer
- A database supported by Laravel

## Setup

1. Install PHP dependencies:

   ```sh
   composer install
   ```

2. Create and configure `.env`, then generate the application key:

   ```sh
   php artisan key:generate
   ```

3. Run migrations:

   ```sh
   php artisan migrate
   ```

4. Start the development server:

   ```sh
   php artisan serve
   ```

The API health endpoint is `GET /api/health`.
The existing local database was preserved during cleanup; configure a fresh
database for this starter before running migrations if you want to avoid any
legacy application data.

## Local demo data

Run `php artisan migrate --seed` in the local environment to create the dedicated demo salon and its linked workflow records. Re-running the command preserves existing records.

The browser obtains a CSRF cookie through Sanctum and signs in through the session login endpoint.
When creating a salon, the platform selects one of six complete `brand_theme` presets: warm neutral, rose blush, ocean blue, sage green, royal plum, or charcoal gold. Authenticated salon accounts receive the preset as part of `salon_brand`, and the UI applies its coordinated colors throughout the shared Salon Admin and receptionist workspace.

## Redis API read cache

Composer installs Predis. To enable cache hits, run a Redis server and configure
`REDIS_HOST`, `REDIS_PORT`, and any Redis credentials in `.env`. Set
`REDIS_CLIENT=predis` and `API_READ_CACHE_ENABLED=true`. If Laravel has cached
its configuration, run `php artisan config:clear` after changing these values.

Service Catalog, package options, and opening hours cache successful reads for
up to one hour. Other cached GET endpoints use 30–60 seconds. Cache
keys distinguish the salon, branch, signed-in account, role, filters, and page.
Live floor, availability and checkout decisions, authentication, and free-text
search continue to read current data. Successful write APIs invalidate the
affected salon caches after commit. Platform writes also invalidate platform
reads. If Redis is unavailable, Laravel continues reading and writing MySQL.
Set `API_READ_CACHE_ENABLED=false` to turn off API response caching.

## Tests

Run the test suite with:

```sh
php artisan test
```
