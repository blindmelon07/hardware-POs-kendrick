<?php

use App\Http\Controllers\CategoryController;
use App\Http\Controllers\CustomerController;
use App\Http\Controllers\InventoryController;
use App\Http\Controllers\PosController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\PurchaseOrderController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\SupplierController;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');

    Route::get('pos', [PosController::class, 'index'])
        ->name('pos.index')
        ->middleware('permission:access pos');
    Route::post('pos', [PosController::class, 'store'])
        ->name('pos.store')
        ->middleware('permission:create sales');

    Route::resource('products', ProductController::class)
        ->only(['index', 'create', 'store', 'edit', 'update', 'destroy'])
        ->middlewareFor(['index'], 'permission:view products')
        ->middlewareFor(['create', 'store'], 'permission:create products')
        ->middlewareFor(['edit', 'update'], 'permission:edit products')
        ->middlewareFor('destroy', 'permission:delete products');

    Route::resource('categories', CategoryController::class)
        ->only(['index', 'store', 'update', 'destroy'])
        ->middlewareFor('index', 'permission:view categories')
        ->middlewareFor('store', 'permission:create categories')
        ->middlewareFor('update', 'permission:edit categories')
        ->middlewareFor('destroy', 'permission:delete categories');

    Route::get('inventory', [InventoryController::class, 'index'])
        ->name('inventory.index')
        ->middleware('permission:view inventory');
    Route::post('inventory/adjust', [InventoryController::class, 'adjust'])
        ->name('inventory.adjust')
        ->middleware('permission:adjust inventory');

    Route::resource('purchase-orders', PurchaseOrderController::class)
        ->only(['index', 'create', 'store', 'edit', 'update', 'destroy'])
        ->parameters(['purchase-orders' => 'purchaseOrder'])
        ->middlewareFor('index', 'permission:view purchase orders')
        ->middlewareFor(['create', 'store'], 'permission:create purchase orders')
        ->middlewareFor(['edit', 'update'], 'permission:edit purchase orders')
        ->middlewareFor('destroy', 'permission:delete purchase orders');

    Route::post('purchase-orders/{purchaseOrder}/approve', [PurchaseOrderController::class, 'approve'])
        ->name('purchase-orders.approve')
        ->middleware('permission:approve purchase orders');

    Route::post('purchase-orders/{purchaseOrder}/receive', [PurchaseOrderController::class, 'receive'])
        ->name('purchase-orders.receive')
        ->middleware('permission:receive purchase orders');

    Route::resource('suppliers', SupplierController::class)
        ->only(['index', 'store', 'update', 'destroy'])
        ->middlewareFor('index', 'permission:view suppliers')
        ->middlewareFor('store', 'permission:create suppliers')
        ->middlewareFor('update', 'permission:edit suppliers')
        ->middlewareFor('destroy', 'permission:delete suppliers');

    Route::resource('customers', CustomerController::class)
        ->only(['index', 'store', 'update', 'destroy'])
        ->middlewareFor('index', 'permission:view customers')
        ->middlewareFor('store', 'permission:create customers')
        ->middlewareFor('update', 'permission:edit customers')
        ->middlewareFor('destroy', 'permission:delete customers');

    Route::get('reports', [ReportController::class, 'index'])
        ->name('reports.index')
        ->middleware('permission:view reports');
});

require __DIR__.'/settings.php';
