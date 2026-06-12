<?php

namespace App\Services;

use App\Models\Branch;
use App\Models\Inventory;
use App\Models\Product;
use App\Models\StockMovement;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class InventoryService
{
    /**
     * Record a stock movement and update the inventory summary for the affected product and branch.
     *
     * @param  array<string, mixed>  $data
     */
    public function recordMovement(array $data): StockMovement
    {
        return DB::transaction(function () use ($data) {
            $movement = StockMovement::create($data);

            Inventory::updateOrCreate(
                ['product_id' => $data['product_id'], 'branch_id' => $data['branch_id']],
                []
            )->increment('quantity_on_hand', $data['quantity']);

            return $movement;
        });
    }

    /**
     * Record a manual stock adjustment for the given product and branch.
     */
    public function adjustStock(Product $product, Branch $branch, float $quantity, User $user, ?string $notes = null): StockMovement
    {
        return $this->recordMovement([
            'product_id' => $product->id,
            'branch_id' => $branch->id,
            'user_id' => $user->id,
            'type' => 'adjustment',
            'quantity' => $quantity,
            'cost_price' => $product->cost_price,
            'notes' => $notes,
            'moved_at' => now(),
        ]);
    }
}
