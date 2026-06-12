<?php

namespace App\Http\Controllers;

use App\Http\Requests\ReceivePurchaseOrderRequest;
use App\Http\Requests\StorePurchaseOrderRequest;
use App\Http\Requests\UpdatePurchaseOrderRequest;
use App\Models\Branch;
use App\Models\Product;
use App\Models\PurchaseOrder;
use App\Models\Supplier;
use App\Models\UnitOfMeasure;
use App\Services\PurchaseOrderService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PurchaseOrderController extends Controller
{
    public function __construct(private readonly PurchaseOrderService $purchaseOrderService) {}

    /**
     * Display a listing of the purchase orders.
     */
    public function index(): Response
    {
        return Inertia::render('purchase-orders/index', [
            'purchaseOrders' => PurchaseOrder::query()
                ->with(['supplier:id,name', 'branch:id,name', 'items'])
                ->orderByDesc('id')
                ->paginate(15)
                ->withQueryString(),
        ]);
    }

    /**
     * Show the form for creating a new purchase order.
     */
    public function create(): Response
    {
        return Inertia::render('purchase-orders/create', $this->formOptions());
    }

    /**
     * Store a newly created purchase order.
     */
    public function store(StorePurchaseOrderRequest $request): RedirectResponse
    {
        $this->purchaseOrderService->createPurchaseOrder($request->validated(), $request->user());

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Purchase order created.')]);

        return to_route('purchase-orders.index');
    }

    /**
     * Show the form for editing a purchase order.
     */
    public function edit(PurchaseOrder $purchaseOrder): Response
    {
        return Inertia::render('purchase-orders/edit', [
            'purchaseOrder' => $purchaseOrder->load('items'),
            ...$this->formOptions(),
        ]);
    }

    /**
     * Update a draft purchase order.
     */
    public function update(UpdatePurchaseOrderRequest $request, PurchaseOrder $purchaseOrder): RedirectResponse
    {
        if ($purchaseOrder->status !== 'draft') {
            Inertia::flash('toast', ['type' => 'error', 'message' => __('Only draft purchase orders can be edited.')]);

            return to_route('purchase-orders.index');
        }

        $this->purchaseOrderService->updatePurchaseOrder($purchaseOrder, $request->validated());

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Purchase order updated.')]);

        return to_route('purchase-orders.index');
    }

    /**
     * Remove a draft purchase order.
     */
    public function destroy(PurchaseOrder $purchaseOrder): RedirectResponse
    {
        if ($purchaseOrder->status !== 'draft') {
            Inertia::flash('toast', ['type' => 'error', 'message' => __('Only draft purchase orders can be deleted.')]);

            return to_route('purchase-orders.index');
        }

        $purchaseOrder->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Purchase order deleted.')]);

        return to_route('purchase-orders.index');
    }

    /**
     * Approve a purchase order.
     */
    public function approve(Request $request, PurchaseOrder $purchaseOrder): RedirectResponse
    {
        if (! in_array($purchaseOrder->status, ['draft', 'pending_approval'], true)) {
            Inertia::flash('toast', ['type' => 'error', 'message' => __('This purchase order cannot be approved.')]);

            return to_route('purchase-orders.index');
        }

        $this->purchaseOrderService->approve($purchaseOrder, $request->user());

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Purchase order approved.')]);

        return to_route('purchase-orders.index');
    }

    /**
     * Receive stock against a purchase order.
     */
    public function receive(ReceivePurchaseOrderRequest $request, PurchaseOrder $purchaseOrder): RedirectResponse
    {
        if (! in_array($purchaseOrder->status, ['approved', 'partially_received'], true)) {
            Inertia::flash('toast', ['type' => 'error', 'message' => __('This purchase order is not ready to receive.')]);

            return to_route('purchase-orders.index');
        }

        $this->purchaseOrderService->receive($purchaseOrder, $request->validated()['items'], $request->user());

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Stock received.')]);

        return to_route('purchase-orders.index');
    }

    /**
     * @return array<string, mixed>
     */
    private function formOptions(): array
    {
        return [
            'suppliers' => Supplier::query()->orderBy('name')->get(['id', 'name']),
            'branches' => Branch::query()->orderBy('name')->get(['id', 'name']),
            'products' => Product::query()->orderBy('name')->get(['id', 'sku', 'name', 'cost_price', 'base_uom_id']),
            'unitsOfMeasure' => UnitOfMeasure::query()->orderBy('name')->get(['id', 'name', 'abbreviation']),
        ];
    }
}
