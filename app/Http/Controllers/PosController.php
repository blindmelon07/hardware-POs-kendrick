<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreSaleRequest;
use App\Models\Branch;
use App\Models\Customer;
use App\Models\Inventory;
use App\Models\Product;
use App\Services\SaleService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PosController extends Controller
{
    public function __construct(private readonly SaleService $saleService) {}

    /**
     * Display the point of sale screen.
     */
    public function index(Request $request): Response
    {
        $branchId = $request->user()->branch_id ?? Branch::query()->where('is_active', true)->value('id');

        $inventory = Inventory::query()
            ->where('branch_id', $branchId)
            ->get(['product_id', 'quantity_on_hand', 'quantity_committed'])
            ->keyBy('product_id');

        $products = Product::query()
            ->where('status', 'active')
            ->with(['category:id,name', 'baseUom:id,name,abbreviation', 'uomConversions.uom:id,name,abbreviation'])
            ->orderBy('name')
            ->get()
            ->map(function (Product $product) use ($inventory) {
                $record = $inventory->get($product->id);
                $product->setAttribute('available_quantity', $record !== null ? (float) $record->available_quantity : 0.0);

                return $product;
            });

        return Inertia::render('pos/index', [
            'products' => $products,
            'customers' => Customer::query()->where('is_active', true)->orderBy('name')->get(['id', 'name', 'price_tier', 'credit_limit', 'credit_balance']),
            'branchId' => $branchId,
        ]);
    }

    /**
     * Record a completed sale.
     */
    public function store(StoreSaleRequest $request): RedirectResponse
    {
        $sale = $this->saleService->createSale($request->validated(), $request->user());

        Inertia::flash('sale', $sale);
        Inertia::flash('toast', ['type' => 'success', 'message' => __('Sale completed: :or', ['or' => $sale->or_number])]);

        return to_route('pos.index');
    }
}
