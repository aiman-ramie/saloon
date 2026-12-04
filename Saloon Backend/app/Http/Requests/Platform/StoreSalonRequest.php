<?php

namespace App\Http\Requests\Platform;

use App\Models\Salon;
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
        return [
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
            'currency' => ['required', Rule::in(Salon::CURRENCIES)],
            'package_id' => ['required', 'integer', 'min:1'],
        ];
    }
}
