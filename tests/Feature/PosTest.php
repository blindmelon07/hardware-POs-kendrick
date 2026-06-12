<?php

use App\Models\Branch;
use App\Models\Customer;
use App\Models\Inventory;
use App\Models\Product;
use App\Models\Sale;
use App\Models\StockMovement;
use App\Models\User;

function createSalePayload(Product $product, Branch $branch): array
{
    return [
        'branch_id' => $branch->id,
        'items' => [
            [
                'product_id' => $product->id,
                'uom_id' => $product->base_uom_id,
                'quantity' => 2,
                'unit_price' => (string) $product->selling_price,
                'discount_percent' => 0,
            ],
        ],
        'payments' => [
            ['method' => 'cash', 'amount' => (float) $product->selling_price * 2],
        ],
    ];
}

test('guests are redirected to the login page', function () {
    $response = $this->get(route('pos.index'));

    $response->assertRedirect(route('login'));
});

test('users without permission cannot access the pos screen', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)->get(route('pos.index'));

    $response->assertForbidden();
});

test('users with permission can access the pos screen', function () {
    $user = User::factory()->create();
    $user->givePermissionTo('access pos');

    $response = $this->actingAs($user)->get(route('pos.index'));

    $response->assertOk();
});

test('users with permission can complete a sale and stock is deducted', function () {
    $user = User::factory()->create();
    $user->givePermissionTo(['access pos', 'create sales']);

    $branch = Branch::factory()->create();
    $product = Product::factory()->create(['selling_price' => 100]);

    Inventory::create([
        'product_id' => $product->id,
        'branch_id' => $branch->id,
        'quantity_on_hand' => 10,
        'quantity_committed' => 0,
    ]);

    $response = $this->actingAs($user)->post(route('pos.store'), createSalePayload($product, $branch));

    $response->assertSessionHasNoErrors()->assertRedirect(route('pos.index'));

    $sale = Sale::query()->firstOrFail();
    expect($sale->status)->toBe('completed');
    expect((float) $sale->total_amount)->toBe(200.0);
    expect((float) $sale->amount_tendered)->toBe(200.0);
    expect((float) $sale->change_amount)->toBe(0.0);
    expect($sale->items)->toHaveCount(1);
    expect($sale->payments)->toHaveCount(1);

    $inventory = Inventory::where('product_id', $product->id)->where('branch_id', $branch->id)->first();
    expect((float) $inventory->quantity_on_hand)->toBe(8.0);

    $movement = StockMovement::where('product_id', $product->id)->first();
    expect($movement->type)->toBe('sale');
    expect((float) $movement->quantity)->toBe(-2.0);
});

test('users without permission cannot complete a sale', function () {
    $user = User::factory()->create();
    $user->givePermissionTo('access pos');

    $branch = Branch::factory()->create();
    $product = Product::factory()->create(['selling_price' => 100]);

    Inventory::create([
        'product_id' => $product->id,
        'branch_id' => $branch->id,
        'quantity_on_hand' => 10,
        'quantity_committed' => 0,
    ]);

    $response = $this->actingAs($user)->post(route('pos.store'), createSalePayload($product, $branch));

    $response->assertForbidden();
});

test('a sale cannot exceed available stock', function () {
    $user = User::factory()->create();
    $user->givePermissionTo(['access pos', 'create sales']);

    $branch = Branch::factory()->create();
    $product = Product::factory()->create(['selling_price' => 100]);

    Inventory::create([
        'product_id' => $product->id,
        'branch_id' => $branch->id,
        'quantity_on_hand' => 1,
        'quantity_committed' => 0,
    ]);

    $payload = createSalePayload($product, $branch);

    $response = $this->actingAs($user)->post(route('pos.store'), $payload);

    $response->assertSessionHasErrors('items');
    expect(Sale::query()->count())->toBe(0);
});

test('credit line payments increase customer credit balance', function () {
    $user = User::factory()->create();
    $user->givePermissionTo(['access pos', 'create sales']);

    $branch = Branch::factory()->create();
    $product = Product::factory()->create(['selling_price' => 100]);
    $customer = Customer::factory()->create(['credit_balance' => 0]);

    Inventory::create([
        'product_id' => $product->id,
        'branch_id' => $branch->id,
        'quantity_on_hand' => 10,
        'quantity_committed' => 0,
    ]);

    $payload = createSalePayload($product, $branch);
    $payload['customer_id'] = $customer->id;
    $payload['payments'] = [
        ['method' => 'credit_line', 'amount' => 200],
    ];

    $response = $this->actingAs($user)->post(route('pos.store'), $payload);

    $response->assertSessionHasNoErrors()->assertRedirect(route('pos.index'));

    expect((float) $customer->refresh()->credit_balance)->toBe(200.0);
});
