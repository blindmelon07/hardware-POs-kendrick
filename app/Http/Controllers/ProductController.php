<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreProductRequest;
use App\Http\Requests\UpdateProductRequest;
use App\Models\Category;
use App\Models\Product;
use App\Models\UnitOfMeasure;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ProductController extends Controller
{
    /**
     * Display a listing of the products.
     */
    public function index(Request $request): Response
    {
        $categoryId = $request->integer('category_id') ?: null;

        return Inertia::render('products/index', [
            'products' => Product::query()
                ->with(['category:id,name', 'baseUom:id,name,abbreviation'])
                ->when($categoryId, fn ($query) => $query->where('category_id', $categoryId))
                ->orderBy('name')
                ->paginate(15)
                ->withQueryString(),
            'categories' => Category::query()->orderBy('name')->get(['id', 'name']),
            'filters' => [
                'category_id' => $categoryId,
            ],
        ]);
    }

    /**
     * Show the form for creating a new product.
     */
    public function create(): Response
    {
        return Inertia::render('products/create', [
            'categories' => Category::query()->orderBy('name')->get(['id', 'name']),
            'unitsOfMeasure' => UnitOfMeasure::query()->orderBy('name')->get(['id', 'name', 'abbreviation']),
        ]);
    }

    /**
     * Store a newly created product.
     */
    public function store(StoreProductRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $conversions = $data['uom_conversions'] ?? [];
        unset($data['uom_conversions']);

        $product = Product::create($data);

        foreach ($conversions as $conversion) {
            $product->uomConversions()->create($conversion);
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Product created.')]);

        return to_route('products.index');
    }

    /**
     * Show the form for editing the specified product.
     */
    public function edit(Product $product): Response
    {
        $product->load(['uomConversions.uom:id,name,abbreviation']);

        return Inertia::render('products/edit', [
            'product' => $product,
            'categories' => Category::query()->orderBy('name')->get(['id', 'name']),
            'unitsOfMeasure' => UnitOfMeasure::query()->orderBy('name')->get(['id', 'name', 'abbreviation']),
        ]);
    }

    /**
     * Update the specified product.
     */
    public function update(UpdateProductRequest $request, Product $product): RedirectResponse
    {
        $data = $request->validated();
        $conversions = $data['uom_conversions'] ?? [];
        unset($data['uom_conversions']);

        $product->update($data);

        $product->uomConversions()->delete();

        foreach ($conversions as $conversion) {
            $product->uomConversions()->create($conversion);
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Product updated.')]);

        return to_route('products.index');
    }

    /**
     * Remove the specified product.
     */
    public function destroy(Product $product): RedirectResponse
    {
        $product->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Product deleted.')]);

        return to_route('products.index');
    }
}
