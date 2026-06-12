<?php

namespace App\Services;

use App\Models\PurchaseOrder;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class PurchaseOrderService
{
    public function __construct(private readonly InventoryService $inventoryService) {}

    /**
     * Create a purchase order with its line items.
     *
     * @param  array<string, mixed>  $data
     */
    public function createPurchaseOrder(array $data, User $user): PurchaseOrder
    {
        return DB::transaction(function () use ($data, $user) {
            $purchaseOrder = PurchaseOrder::create([
                'po_number' => $this->generatePoNumber(),
                'supplier_id' => $data['supplier_id'],
                'branch_id' => $data['branch_id'],
                'created_by' => $user->id,
                'status' => 'draft',
                'expected_date' => $data['expected_date'] ?? null,
                'notes' => $data['notes'] ?? null,
                'total_amount' => $this->calculateTotal($data['items']),
            ]);

            $this->syncItems($purchaseOrder, $data['items']);

            return $purchaseOrder;
        });
    }

    /**
     * Update a draft purchase order and replace its line items.
     *
     * @param  array<string, mixed>  $data
     */
    public function updatePurchaseOrder(PurchaseOrder $purchaseOrder, array $data): PurchaseOrder
    {
        return DB::transaction(function () use ($purchaseOrder, $data) {
            $purchaseOrder->update([
                'supplier_id' => $data['supplier_id'],
                'branch_id' => $data['branch_id'],
                'expected_date' => $data['expected_date'] ?? null,
                'notes' => $data['notes'] ?? null,
                'total_amount' => $this->calculateTotal($data['items']),
            ]);

            $purchaseOrder->items()->delete();
            $this->syncItems($purchaseOrder, $data['items']);

            return $purchaseOrder;
        });
    }

    /**
     * Approve a purchase order.
     */
    public function approve(PurchaseOrder $purchaseOrder, User $user): PurchaseOrder
    {
        $purchaseOrder->update([
            'status' => 'approved',
            'approved_by' => $user->id,
            'approved_at' => now(),
        ]);

        return $purchaseOrder;
    }

    /**
     * Receive stock against a purchase order's line items.
     *
     * @param  array<int, array{purchase_order_item_id: int, quantity: float|string}>  $receivedItems
     */
    public function receive(PurchaseOrder $purchaseOrder, array $receivedItems, User $user): PurchaseOrder
    {
        return DB::transaction(function () use ($purchaseOrder, $receivedItems, $user) {
            foreach ($receivedItems as $received) {
                $quantity = (float) $received['quantity'];

                if ($quantity <= 0) {
                    continue;
                }

                $item = $purchaseOrder->items()->whereKey($received['purchase_order_item_id'])->firstOrFail();

                $item->increment('quantity_received', $quantity);

                $this->inventoryService->recordMovement([
                    'product_id' => $item->product_id,
                    'branch_id' => $purchaseOrder->branch_id,
                    'user_id' => $user->id,
                    'type' => 'purchase_receipt',
                    'quantity' => $quantity,
                    'cost_price' => $item->unit_cost,
                    'reference_type' => PurchaseOrder::class,
                    'reference_id' => $purchaseOrder->id,
                    'moved_at' => now(),
                ]);
            }

            $purchaseOrder->refresh();

            $allReceived = $purchaseOrder->items->every(
                fn ($item) => (float) $item->quantity_received >= (float) $item->quantity_ordered
            );
            $anyReceived = $purchaseOrder->items->contains(
                fn ($item) => (float) $item->quantity_received > 0
            );

            $purchaseOrder->update([
                'status' => $allReceived ? 'received' : ($anyReceived ? 'partially_received' : $purchaseOrder->status),
            ]);

            return $purchaseOrder;
        });
    }

    /**
     * @param  array<int, array{quantity_ordered: float|string, unit_cost: float|string}>  $items
     */
    private function calculateTotal(array $items): float
    {
        return array_sum(array_map(
            fn (array $item): float => (float) $item['quantity_ordered'] * (float) $item['unit_cost'],
            $items
        ));
    }

    /**
     * @param  array<int, array{product_id: int, uom_id: int, quantity_ordered: float|string, unit_cost: float|string}>  $items
     */
    private function syncItems(PurchaseOrder $purchaseOrder, array $items): void
    {
        foreach ($items as $item) {
            $purchaseOrder->items()->create([
                'product_id' => $item['product_id'],
                'uom_id' => $item['uom_id'],
                'quantity_ordered' => $item['quantity_ordered'],
                'unit_cost' => $item['unit_cost'],
                'line_total' => (float) $item['quantity_ordered'] * (float) $item['unit_cost'],
            ]);
        }
    }

    private function generatePoNumber(): string
    {
        $date = now()->format('Ymd');
        $sequence = PurchaseOrder::query()->whereDate('created_at', now())->count() + 1;

        return sprintf('PO-%s-%04d', $date, $sequence);
    }
}
