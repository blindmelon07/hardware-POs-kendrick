<?php

namespace Database\Factories;

use App\Models\Branch;
use App\Models\PurchaseOrder;
use App\Models\Supplier;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<PurchaseOrder>
 */
class PurchaseOrderFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'po_number' => 'PO-'.now()->format('Ymd').'-'.fake()->unique()->numerify('####'),
            'supplier_id' => Supplier::factory(),
            'branch_id' => Branch::factory(),
            'created_by' => User::factory(),
            'approved_by' => null,
            'status' => 'draft',
            'expected_date' => null,
            'total_amount' => 0,
            'notes' => null,
            'approved_at' => null,
        ];
    }
}
