<?php

namespace App\Services;

use App\Models\Inventory;
use App\Models\Product;
use App\Models\Sale;
use App\Models\User;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class SaleService
{
    public function __construct(private readonly InventoryService $inventoryService) {}

    /**
     * Create a completed sale, deduct stock, and record payments.
     *
     * @param  array<string, mixed>  $data
     */
    public function createSale(array $data, User $user): Sale
    {
        return DB::transaction(function () use ($data, $user) {
            /** @var array<int, array{product_id: int|string, uom_id: int|string, quantity: float|string, unit_price: float|string, discount_percent?: float|string|null}> $items */
            $items = $data['items'];

            /** @var array<int, array{method: string, amount: float|string, reference?: string|null}> $payments */
            $payments = $data['payments'];

            $products = Product::query()
                ->with('uomConversions')
                ->whereIn('id', collect($items)->pluck('product_id'))
                ->get()
                ->keyBy('id');

            $lines = $this->buildLines($items, $products);

            $subtotal = $lines->sum('line_gross');
            $discountTotal = $lines->sum('discount_amount');
            $totalAmount = $subtotal - $discountTotal;
            $amountTendered = collect($payments)->sum(fn (array $payment): float => (float) $payment['amount']);
            $changeAmount = max($amountTendered - $totalAmount, 0);

            $this->assertSufficientStock($lines, $products, (int) $data['branch_id']);

            $sale = Sale::create([
                'or_number' => $this->generateOrNumber(),
                'branch_id' => $data['branch_id'],
                'user_id' => $user->id,
                'customer_id' => $data['customer_id'] ?? null,
                'project_name' => $data['project_name'] ?? null,
                'status' => 'completed',
                'transaction_type' => 'sale',
                'subtotal' => $subtotal,
                'discount_amount' => $discountTotal,
                'tax_amount' => 0,
                'total_amount' => $totalAmount,
                'amount_tendered' => $amountTendered,
                'change_amount' => $changeAmount,
                'notes' => $data['notes'] ?? null,
                'sold_at' => now(),
            ]);

            foreach ($lines as $line) {
                $sale->items()->create([
                    'product_id' => $line['product_id'],
                    'uom_id' => $line['uom_id'],
                    'quantity' => $line['quantity'],
                    'unit_price' => $line['unit_price'],
                    'discount_percent' => $line['discount_percent'],
                    'discount_amount' => $line['discount_amount'],
                    'line_total' => $line['line_total'],
                    'cost_price' => $line['cost_price'],
                ]);

                $this->inventoryService->recordMovement([
                    'product_id' => $line['product_id'],
                    'branch_id' => $data['branch_id'],
                    'user_id' => $user->id,
                    'type' => 'sale',
                    'quantity' => -$line['base_quantity'],
                    'cost_price' => $line['cost_price'],
                    'reference_type' => Sale::class,
                    'reference_id' => $sale->id,
                    'moved_at' => now(),
                ]);
            }

            foreach ($payments as $payment) {
                $sale->payments()->create([
                    'method' => $payment['method'],
                    'amount' => $payment['amount'],
                    'reference' => $payment['reference'] ?? null,
                ]);

                if ($payment['method'] === 'credit_line' && $sale->customer_id !== null) {
                    $sale->customer?->increment('credit_balance', (float) $payment['amount']);
                }
            }

            return $sale->load(['items.product', 'items.uom', 'payments', 'customer', 'branch']);
        });
    }

    /**
     * @param  array<int, array{product_id: int|string, uom_id: int|string, quantity: float|string, unit_price: float|string, discount_percent?: float|string|null}>  $items
     * @param  Collection<int, Product>  $products
     * @return Collection<int, array{product_id: int, uom_id: int, quantity: float, unit_price: float, discount_percent: float, discount_amount: float, line_gross: float, line_total: float, cost_price: float, base_quantity: float}>
     */
    private function buildLines(array $items, Collection $products): Collection
    {
        return collect($items)->map(function (array $item) use ($products): array {
            $product = $products->get((int) $item['product_id']);
            $quantity = (float) $item['quantity'];
            $unitPrice = (float) $item['unit_price'];
            $discountPercent = (float) ($item['discount_percent'] ?? 0);
            $lineGross = $quantity * $unitPrice;
            $lineDiscount = $lineGross * ($discountPercent / 100);

            return [
                'product_id' => (int) $item['product_id'],
                'uom_id' => (int) $item['uom_id'],
                'quantity' => $quantity,
                'unit_price' => $unitPrice,
                'discount_percent' => $discountPercent,
                'discount_amount' => $lineDiscount,
                'line_gross' => $lineGross,
                'line_total' => $lineGross - $lineDiscount,
                'cost_price' => $product !== null ? (float) $product->cost_price : 0.0,
                'base_quantity' => $this->toBaseQuantity($product, (int) $item['uom_id'], $quantity),
            ];
        });
    }

    /**
     * @param  Collection<int, array{product_id: int, uom_id: int, quantity: float, unit_price: float, discount_percent: float, discount_amount: float, line_gross: float, line_total: float, cost_price: float, base_quantity: float}>  $lines
     * @param  Collection<int, Product>  $products
     */
    private function assertSufficientStock(Collection $lines, Collection $products, int $branchId): void
    {
        $inventory = Inventory::query()
            ->where('branch_id', $branchId)
            ->whereIn('product_id', $lines->pluck('product_id'))
            ->get()
            ->keyBy('product_id');

        foreach ($lines as $line) {
            $record = $inventory->get($line['product_id']);
            $available = $record !== null ? (float) $record->available_quantity : 0.0;

            if ($line['base_quantity'] > $available) {
                $product = $products->get($line['product_id']);

                throw ValidationException::withMessages([
                    'items' => __('Insufficient stock for :product. Available: :available', [
                        'product' => $product !== null ? $product->name : 'product',
                        'available' => $available,
                    ]),
                ]);
            }
        }
    }

    private function toBaseQuantity(?Product $product, int $uomId, float $quantity): float
    {
        if (! $product || $uomId === $product->base_uom_id) {
            return $quantity;
        }

        $conversion = $product->uomConversions->firstWhere('uom_id', $uomId);

        return $conversion ? $quantity * (float) $conversion->conversion_factor : $quantity;
    }

    private function generateOrNumber(): string
    {
        $date = now()->format('Ymd');
        $sequence = Sale::query()->whereDate('created_at', now())->count() + 1;

        return sprintf('OR-%s-%04d', $date, $sequence);
    }
}
