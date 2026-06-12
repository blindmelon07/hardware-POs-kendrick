<?php

namespace Database\Factories;

use App\Models\Category;
use App\Models\Product;
use App\Models\UnitOfMeasure;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Product>
 */
class ProductFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'sku' => fake()->unique()->bothify('SKU-####??'),
            'barcode' => fake()->unique()->ean13(),
            'name' => fake()->words(3, true),
            'description' => fake()->sentence(),
            'category_id' => Category::factory(),
            'base_uom_id' => UnitOfMeasure::factory(),
            'cost_price' => fake()->randomFloat(4, 1, 1000),
            'selling_price' => fake()->randomFloat(4, 1, 1000),
            'contractor_price' => null,
            'wholesale_price' => null,
            'reorder_point' => fake()->randomFloat(4, 0, 50),
            'reorder_qty' => fake()->randomFloat(4, 0, 100),
            'is_vat_inclusive' => true,
            'track_serial' => false,
            'status' => 'active',
        ];
    }
}
