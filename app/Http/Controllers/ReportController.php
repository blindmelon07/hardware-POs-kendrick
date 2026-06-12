<?php

namespace App\Http\Controllers;

use App\Models\Inventory;
use App\Models\Sale;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;

class ReportController extends Controller
{
    /**
     * Display sales and inventory reports.
     */
    public function index(Request $request): Response
    {
        $validated = $request->validate([
            'from' => ['nullable', 'date'],
            'to' => ['nullable', 'date'],
        ]);

        $from = isset($validated['from']) ? Carbon::parse($validated['from'])->startOfDay() : now()->startOfMonth();
        $to = isset($validated['to']) ? Carbon::parse($validated['to'])->endOfDay() : now()->endOfDay();

        $salesQuery = Sale::query()
            ->where('status', 'completed')
            ->whereBetween('sold_at', [$from, $to]);

        $salesSummary = [
            'count' => (clone $salesQuery)->count(),
            'gross_sales' => (float) (clone $salesQuery)->sum('subtotal'),
            'discount_total' => (float) (clone $salesQuery)->sum('discount_amount'),
            'net_sales' => (float) (clone $salesQuery)->sum('total_amount'),
        ];

        $sales = $salesQuery
            ->with(['cashier:id,name', 'customer:id,name', 'branch:id,name'])
            ->orderByDesc('sold_at')
            ->paginate(15)
            ->withQueryString();

        $reorderItems = Inventory::query()
            ->with(['product:id,sku,name,reorder_point,reorder_qty', 'branch:id,name'])
            ->get()
            ->filter(fn (Inventory $inventory): bool => $inventory->product !== null
                && (float) $inventory->quantity_on_hand <= (float) $inventory->product->reorder_point)
            ->values();

        return Inertia::render('reports/index', [
            'filters' => [
                'from' => $from->toDateString(),
                'to' => $to->toDateString(),
            ],
            'salesSummary' => $salesSummary,
            'sales' => $sales,
            'reorderItems' => $reorderItems,
        ]);
    }
}
