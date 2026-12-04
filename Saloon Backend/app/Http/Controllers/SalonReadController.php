<?php

namespace App\Http\Controllers;

use App\Models\Branch;
use App\Models\Salon;
use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Query\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;

/** Shares tenant checks, filter validation, and pagination across read APIs. */
abstract class SalonReadController extends Controller
{
    // Session roles and branch access.
    protected function staff(Request $request, bool $adminOnly = true): User
    {
        $user = $request->user();
        $roles = $adminOnly ? ['salon_admin'] : ['salon_admin', 'receptionist'];
        abort_unless(in_array($user->role, $roles, true)
            && Branch::where('salon_id', $user->salon_id)->whereKey($user->branch_id)->exists(), 403);

        return $user;
    }

    // Shared filters and search.
    protected function filters(Request $request, array $rules = []): array
    {
        return $request->validate($rules + [
            'search' => ['nullable', 'string', 'max:120'],
            'page' => ['sometimes', 'integer', 'min:1'],
            'per_page' => ['sometimes', 'integer', 'between:1,100'],
            'from' => ['nullable', 'date_format:Y-m-d'],
            'to' => ['nullable', 'date_format:Y-m-d', ...($request->filled('from') ? ['after_or_equal:from'] : [])],
        ]);
    }

    protected function search(Builder $query, array $columns, ?string $search): Builder
    {
        if ($search === null) {
            return $query;
        }
        $pattern = '%'.strtr(mb_strtolower($search), ['!' => '!!', '%' => '!%', '_' => '!_']).'%';

        return $query->where(function (Builder $group) use ($columns, $pattern): void {
            foreach ($columns as $column) {
                $group->orWhereRaw("LOWER($column) LIKE ? ESCAPE '!'", [$pattern]);
            }
        });
    }

    protected function dates(Builder $query, string $column, array $input): Builder
    {
        if (isset($input['from'])) {
            $query->where($column, '>=', $input['from']);
        }
        if (isset($input['to'])) {
            $query->where($column, '<', Carbon::parse($input['to'])->addDay()->toDateString());
        }

        return $query;
    }

    protected function equalFilters(Builder $query, array $columns, array $input): Builder
    {
        foreach ($columns as $key => $column) {
            if (isset($input[$key])) {
                $query->where($column, $input[$key]);
            }
        }

        return $query;
    }

    // Pagination and common display formatting.
    protected function page(Builder $query, array $input, string $pageName = 'page'): LengthAwarePaginator
    {
        return $query->paginate($input['per_page'] ?? 10, ['*'], $pageName)->withQueryString();
    }

    protected function timezone(User $user): string
    {
        return Salon::findOrFail($user->salon_id)->timezone ?? config('app.timezone');
    }

    protected function money(mixed $amount): string
    {
        return number_format((float) $amount, 2, '.', '');
    }
}
