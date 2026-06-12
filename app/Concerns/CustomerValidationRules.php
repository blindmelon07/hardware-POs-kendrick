<?php

namespace App\Concerns;

use App\Models\Customer;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Validation\Rule;

trait CustomerValidationRules
{
    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    protected function customerRules(?Customer $customer = null): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'business_name' => ['nullable', 'string', 'max:255'],
            'tin' => ['nullable', 'string', 'max:255'],
            'phone' => ['nullable', 'string', 'max:255'],
            'email' => ['nullable', 'email', 'max:255', Rule::unique('customers', 'email')->ignore($customer)],
            'address' => ['nullable', 'string'],
            'price_tier' => ['required', Rule::in(['retail', 'contractor', 'wholesale', 'vip'])],
            'credit_limit' => ['required', 'numeric', 'min:0'],
            'is_active' => ['boolean'],
        ];
    }
}
