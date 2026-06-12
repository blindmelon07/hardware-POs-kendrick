<?php

namespace App\Concerns;

use App\Models\Product;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Validation\Rule;

trait ProductValidationRules
{
    /**
     * Get the validation rules used to validate products.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    protected function productRules(?Product $product = null): array
    {
        return [
            'sku' => ['required', 'string', 'max:255', Rule::unique('products', 'sku')->ignore($product)],
            'barcode' => ['nullable', 'string', 'max:255', Rule::unique('products', 'barcode')->ignore($product)],
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'category_id' => ['nullable', 'integer', Rule::exists('categories', 'id')],
            'base_uom_id' => ['required', 'integer', Rule::exists('units_of_measure', 'id')],
            'cost_price' => ['required', 'numeric', 'min:0'],
            'selling_price' => ['required', 'numeric', 'min:0'],
            'contractor_price' => ['nullable', 'numeric', 'min:0'],
            'wholesale_price' => ['nullable', 'numeric', 'min:0'],
            'reorder_point' => ['required', 'numeric', 'min:0'],
            'reorder_qty' => ['required', 'numeric', 'min:0'],
            'is_vat_inclusive' => ['boolean'],
            'track_serial' => ['boolean'],
            'status' => ['required', Rule::in(['active', 'inactive', 'discontinued'])],
            'uom_conversions' => ['array'],
            'uom_conversions.*.uom_id' => ['required', 'integer', 'different:base_uom_id', Rule::exists('units_of_measure', 'id')],
            'uom_conversions.*.conversion_factor' => ['required', 'numeric', 'min:0.000001'],
            'uom_conversions.*.selling_price' => ['nullable', 'numeric', 'min:0'],
            'uom_conversions.*.barcode' => ['nullable', 'string', 'max:255'],
        ];
    }
}
