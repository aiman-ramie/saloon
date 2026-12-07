<?php

namespace App\Http\Requests\Platform;

use App\Models\Salon;
use App\Services\CurrencyCatalog;
use Illuminate\Validation\Rule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\Password;

/** Validates salon and owner onboarding fields. */
class StoreSalonRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->role === 'super_admin';
    }

    protected function prepareForValidation(): void
    {
        $email = $this->input('owner_email');

        if (is_string($email)) {
            $this->merge(['owner_email' => strtolower(trim($email))]);
        }
    }

    public function rules(): array
    {
        $paletteFields = Salon::BRAND_PALETTE_FIELDS;
        $rules = [
            'salon_name' => ['required', 'string', 'max:120'],
            'owner_name' => ['required', 'string', 'max:120'],
            'owner_phone' => ['required', 'string', 'max:30', 'regex:/^\+?[0-9][0-9 ()-]*$/', function ($attribute, $value, $fail): void {
                if (is_string($value) && strlen(preg_replace('/\D/', '', $value)) < 7) {
                    $fail('The owner phone must contain at least seven digits.');
                }
            }],
            'owner_email' => ['required', 'string', 'email', 'max:255', 'unique:users,email'],
            'initial_password' => ['bail', 'required', 'string', Password::min(8), function ($attribute, $value, $fail): void {
                if (strlen($value) > 72 || str_contains($value, "\0")) {
                    $fail('The initial password must be at most 72 bytes and cannot contain a null character.');
                }
            }],
            'currency' => ['required', Rule::in(CurrencyCatalog::codes())],
            'package_id' => ['required', 'integer', 'min:1'],
            'brand_theme' => ['sometimes', 'required', Rule::in(Salon::BRAND_THEMES)],
            'brand_color' => ['sometimes', 'required', 'string', 'regex:/^#[0-9A-Fa-f]{6}$/'],
            'brand_palette' => ['sometimes', 'nullable', 'array:'.implode(',', $paletteFields)],
        ];
        foreach ($paletteFields as $field) {
            $rules["brand_palette.{$field}"] = ['required_with:brand_palette', 'string', 'regex:/^#[0-9A-Fa-f]{6}$/'];
        }

        return $rules;
    }
}
