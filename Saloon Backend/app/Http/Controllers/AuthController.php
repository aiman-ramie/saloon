<?php

namespace App\Http\Controllers;

use App\Models\Salon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;

/** Manages session sign-in, account lookup, and logout. */
class AuthController extends Controller
{
    /** Verify credentials and start a browser session. */
    public function login(Request $request): JsonResponse
    {
        $request->merge([
            'username' => is_string($request->input('username'))
                ? strtolower(trim($request->input('username')))
                : $request->input('username'),
        ]);
        $input = $request->validate([
            'username' => ['required', 'string', 'max:255'],
            'password' => ['required', 'string'],
        ]);
        $identifier = $input['username'];
        $field = str_contains($identifier, '@') ? 'email' : 'username';
        $credentials = [$field => $identifier, 'password' => $input['password']];

        if (! Auth::guard('web')->attemptWhen($credentials, fn ($user) => $user->role !== 'disabled')) {
            throw ValidationException::withMessages([
                'username' => 'The provided credentials are incorrect.',
            ]);
        }

        $request->session()->regenerate();

        return $this->me($request);
    }

    /** Return the signed-in account and its salon and branch IDs. */
    public function me(Request $request): JsonResponse
    {
        $user = $request->user('web');
        $brand = $user->salon_id ? Salon::find($user->salon_id, [
            'name', 'phone', 'address', 'city', 'country', 'timezone', 'logo_path', 'brand_color', 'brand_theme', 'brand_palette',
        ]) : null;

        return response()->json([
            'data' => $user->only(['id', 'name', 'username', 'email', 'role', 'salon_id', 'branch_id']) + ['salon_brand' => $brand],
        ]);
    }

    /** End the browser session and rotate the CSRF token. */
    public function logout(Request $request): JsonResponse
    {
        Auth::guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->json(['data' => null]);
    }
}
