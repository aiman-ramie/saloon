<?php

namespace App\Http\Requests\Platform;

use Illuminate\Foundation\Http\FormRequest;

/** Validates subscription renewal and package change submissions. */
class ChangeSubscriptionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->role === 'super_admin';
    }

    public function rules(): array
    {
        return [
            'action' => ['required', 'in:renew,change_package'],
            'package_id' => ['required_if:action,change_package', 'prohibited_if:action,renew', 'integer', 'min:1'],
            'renewal_note' => ['nullable', 'string', 'max:1000'],
            'starts_on' => ['required', 'date_format:Y-m-d', 'after_or_equal:today'],
        ];
    }
}
