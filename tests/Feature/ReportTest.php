<?php

use App\Models\Branch;
use App\Models\Inventory;
use App\Models\Product;
use App\Models\Sale;
use App\Models\User;

test('guests are redirected to the login page', function () {
    $response = $this->get(route('reports.index'));

    $response->assertRedirect(route('login'));
});

test('users without permission cannot view reports', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)->get(route('reports.index'));

    $response->assertForbidden();
});

test('users with permission can view the sales and reorder reports', function () {
    $user = User::factory()->create();
    $user->givePermissionTo('view reports');

    $branch = Branch::factory()->create();
    $product = Product::factory()->create(['reorder_point' => 10]);

    Inventory::create([
        'product_id' => $product->id,
        'branch_id' => $branch->id,
        'quantity_on_hand' => 2,
        'quantity_committed' => 0,
    ]);

    $sale = Sale::create([
        'or_number' => 'OR-20260101-0001',
        'branch_id' => $branch->id,
        'user_id' => $user->id,
        'status' => 'completed',
        'transaction_type' => 'sale',
        'subtotal' => 100,
        'discount_amount' => 10,
        'tax_amount' => 0,
        'total_amount' => 90,
        'amount_tendered' => 90,
        'change_amount' => 0,
        'sold_at' => now(),
    ]);

    $response = $this->actingAs($user)->get(route('reports.index'));

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('reports/index')
        ->where('salesSummary.count', 1)
        ->where('salesSummary.net_sales', 90)
        ->where('sales.data.0.id', $sale->id)
        ->where('reorderItems.0.product_id', $product->id)
    );
});

test('the sales report respects the date range filter', function () {
    $user = User::factory()->create();
    $user->givePermissionTo('view reports');

    $branch = Branch::factory()->create();

    Sale::create([
        'or_number' => 'OR-20260101-0001',
        'branch_id' => $branch->id,
        'user_id' => $user->id,
        'status' => 'completed',
        'transaction_type' => 'sale',
        'subtotal' => 100,
        'discount_amount' => 0,
        'tax_amount' => 0,
        'total_amount' => 100,
        'amount_tendered' => 100,
        'change_amount' => 0,
        'sold_at' => now()->subMonths(2),
    ]);

    $response = $this->actingAs($user)->get(route('reports.index', [
        'from' => now()->startOfMonth()->toDateString(),
        'to' => now()->endOfMonth()->toDateString(),
    ]));

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('reports/index')
        ->where('salesSummary.count', 0)
    );
});
