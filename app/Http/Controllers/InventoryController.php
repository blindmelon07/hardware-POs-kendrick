<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreInventoryAdjustmentRequest;
use App\Models\Branch;
use App\Models\Inventory;
use App\Models\Product;
use App\Services\InventoryService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class InventoryController extends Controller
{
    public function __construct(private readonly InventoryService $inventoryService) {}

    /**
     * Display the inventory levels for every product and branch.
     */
    public function index(): Response
    {
        return Inertia::render('inventory/index', [
            'inventory' => Inventory::query()
                ->with(['product:id,sku,name,reorder_point', 'branch:id,name'])
                ->orderBy('branch_id')
                ->paginate(15)
                ->withQueryString(),
            'products' => Product::query()->orderBy('name')->get(['id', 'sku', 'name']),
            'branches' => Branch::query()->orderBy('name')->get(['id', 'name']),
        ]);
    }

    /**
     * Apply a manual stock adjustment for a product at a branch.
     */
    public function adjust(StoreInventoryAdjustmentRequest $request): RedirectResponse
    {
        $data = $request->validated();

        $product = Product::query()->where('id', $data['product_id'])->firstOrFail();
        $branch = Branch::query()->where('id', $data['branch_id'])->firstOrFail();

        $this->inventoryService->adjustStock(
            $product,
            $branch,
            (float) $data['quantity'],
            $request->user(),
            $data['notes'] ?? null,
        );

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Inventory adjusted.')]);

        return to_route('inventory.index');
    }
}
