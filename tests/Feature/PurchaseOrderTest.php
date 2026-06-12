<?php

use App\Models\Branch;
use App\Models\Inventory;
use App\Models\Product;
use App\Models\PurchaseOrder;
use App\Models\StockMovement;
use App\Models\Supplier;
use App\Models\User;

function createPurchaseOrderPayload(Product $product, Supplier $supplier, Branch $branch): array
{
    return [
        'supplier_id' => $supplier->id,
        'branch_id' => $branch->id,
        'expected_date' => null,
        'notes' => 'Initial order',
        'items' => [
            [
                'product_id' => $product->id,
                'uom_id' => $product->base_uom_id,
                'quantity_ordered' => 10,
                'unit_cost' => 50,
            ],
        ],
    ];
}

test('guests are redirected to the login page', function () {
    $response = $this->get(route('purchase-orders.index'));

    $response->assertRedirect(route('login'));
});

test('users without permission cannot view purchase orders', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)->get(route('purchase-orders.index'));

    $response->assertForbidden();
});

test('users with permission can view purchase orders', function () {
    $user = User::factory()->create();
    $user->givePermissionTo('view purchase orders');

    PurchaseOrder::factory()->create();

    $response = $this->actingAs($user)->get(route('purchase-orders.index'));

    $response->assertOk();
});

test('users with permission can create a purchase order', function () {
    $user = User::factory()->create();
    $user->givePermissionTo(['view purchase orders', 'create purchase orders']);

    $product = Product::factory()->create();
    $supplier = Supplier::factory()->create();
    $branch = Branch::factory()->create();

    $response = $this->actingAs($user)->post(
        route('purchase-orders.store'),
        createPurchaseOrderPayload($product, $supplier, $branch)
    );

    $response->assertSessionHasNoErrors()->assertRedirect(route('purchase-orders.index'));

    $purchaseOrder = PurchaseOrder::query()->firstOrFail();
    expect($purchaseOrder->supplier_id)->toBe($supplier->id);
    expect($purchaseOrder->status)->toBe('draft');
    expect((float) $purchaseOrder->total_amount)->toBe(500.0);
    expect($purchaseOrder->items)->toHaveCount(1);
});

test('users without permission cannot create a purchase order', function () {
    $user = User::factory()->create();
    $user->givePermissionTo('view purchase orders');

    $product = Product::factory()->create();
    $supplier = Supplier::factory()->create();
    $branch = Branch::factory()->create();

    $response = $this->actingAs($user)->post(
        route('purchase-orders.store'),
        createPurchaseOrderPayload($product, $supplier, $branch)
    );

    $response->assertForbidden();
});

test('users with permission can update a draft purchase order', function () {
    $user = User::factory()->create();
    $user->givePermissionTo(['view purchase orders', 'edit purchase orders']);

    $product = Product::factory()->create();
    $supplier = Supplier::factory()->create();
    $branch = Branch::factory()->create();

    $purchaseOrder = PurchaseOrder::factory()->create([
        'supplier_id' => $supplier->id,
        'branch_id' => $branch->id,
        'status' => 'draft',
    ]);
    $purchaseOrder->items()->create([
        'product_id' => $product->id,
        'uom_id' => $product->base_uom_id,
        'quantity_ordered' => 5,
        'unit_cost' => 20,
        'line_total' => 100,
    ]);

    $payload = createPurchaseOrderPayload($product, $supplier, $branch);
    $payload['items'][0]['quantity_ordered'] = 20;

    $response = $this->actingAs($user)->put(
        route('purchase-orders.update', $purchaseOrder),
        $payload
    );

    $response->assertSessionHasNoErrors()->assertRedirect(route('purchase-orders.index'));

    $purchaseOrder->refresh();
    expect((float) $purchaseOrder->total_amount)->toBe(1000.0);
    expect($purchaseOrder->items)->toHaveCount(1);
    expect((float) $purchaseOrder->items->first()->quantity_ordered)->toBe(20.0);
});

test('non draft purchase orders cannot be updated', function () {
    $user = User::factory()->create();
    $user->givePermissionTo(['view purchase orders', 'edit purchase orders']);

    $product = Product::factory()->create();
    $supplier = Supplier::factory()->create();
    $branch = Branch::factory()->create();

    $purchaseOrder = PurchaseOrder::factory()->create([
        'supplier_id' => $supplier->id,
        'branch_id' => $branch->id,
        'status' => 'approved',
    ]);

    $response = $this->actingAs($user)->put(
        route('purchase-orders.update', $purchaseOrder),
        createPurchaseOrderPayload($product, $supplier, $branch)
    );

    $response->assertRedirect(route('purchase-orders.index'));
    expect($purchaseOrder->refresh()->status)->toBe('approved');
});

test('users with permission can delete a draft purchase order', function () {
    $user = User::factory()->create();
    $user->givePermissionTo(['view purchase orders', 'delete purchase orders']);

    $purchaseOrder = PurchaseOrder::factory()->create(['status' => 'draft']);

    $response = $this->actingAs($user)->delete(route('purchase-orders.destroy', $purchaseOrder));

    $response->assertRedirect(route('purchase-orders.index'));
    expect(PurchaseOrder::query()->find($purchaseOrder->id))->toBeNull();
});

test('non draft purchase orders cannot be deleted', function () {
    $user = User::factory()->create();
    $user->givePermissionTo(['view purchase orders', 'delete purchase orders']);

    $purchaseOrder = PurchaseOrder::factory()->create(['status' => 'approved']);

    $response = $this->actingAs($user)->delete(route('purchase-orders.destroy', $purchaseOrder));

    $response->assertRedirect(route('purchase-orders.index'));
    expect(PurchaseOrder::query()->find($purchaseOrder->id))->not->toBeNull();
});

test('users with permission can approve a draft purchase order', function () {
    $user = User::factory()->create();
    $user->givePermissionTo(['view purchase orders', 'approve purchase orders']);

    $purchaseOrder = PurchaseOrder::factory()->create(['status' => 'draft']);

    $response = $this->actingAs($user)->post(route('purchase-orders.approve', $purchaseOrder));

    $response->assertRedirect(route('purchase-orders.index'));

    $purchaseOrder->refresh();
    expect($purchaseOrder->status)->toBe('approved');
    expect($purchaseOrder->approved_by)->toBe($user->id);
    expect($purchaseOrder->approved_at)->not->toBeNull();
});

test('users without permission cannot approve a purchase order', function () {
    $user = User::factory()->create();
    $user->givePermissionTo('view purchase orders');

    $purchaseOrder = PurchaseOrder::factory()->create(['status' => 'draft']);

    $response = $this->actingAs($user)->post(route('purchase-orders.approve', $purchaseOrder));

    $response->assertForbidden();
});

test('users with permission can receive stock against an approved purchase order', function () {
    $user = User::factory()->create();
    $user->givePermissionTo(['view purchase orders', 'receive purchase orders']);

    $product = Product::factory()->create();
    $branch = Branch::factory()->create();

    $purchaseOrder = PurchaseOrder::factory()->create([
        'branch_id' => $branch->id,
        'status' => 'approved',
    ]);
    $item = $purchaseOrder->items()->create([
        'product_id' => $product->id,
        'uom_id' => $product->base_uom_id,
        'quantity_ordered' => 10,
        'unit_cost' => 50,
        'line_total' => 500,
    ]);

    $response = $this->actingAs($user)->post(route('purchase-orders.receive', $purchaseOrder), [
        'items' => [
            ['purchase_order_item_id' => $item->id, 'quantity' => 4],
        ],
    ]);

    $response->assertSessionHasNoErrors()->assertRedirect(route('purchase-orders.index'));

    $item->refresh();
    expect((float) $item->quantity_received)->toBe(4.0);
    expect($purchaseOrder->refresh()->status)->toBe('partially_received');

    $inventory = Inventory::where('product_id', $product->id)->where('branch_id', $branch->id)->first();
    expect((float) $inventory->quantity_on_hand)->toBe(4.0);

    $movement = StockMovement::where('product_id', $product->id)->first();
    expect($movement->type)->toBe('purchase_receipt');
    expect((float) $movement->quantity)->toBe(4.0);
});

test('receiving the full quantity marks a purchase order as received', function () {
    $user = User::factory()->create();
    $user->givePermissionTo(['view purchase orders', 'receive purchase orders']);

    $product = Product::factory()->create();
    $branch = Branch::factory()->create();

    $purchaseOrder = PurchaseOrder::factory()->create([
        'branch_id' => $branch->id,
        'status' => 'approved',
    ]);
    $item = $purchaseOrder->items()->create([
        'product_id' => $product->id,
        'uom_id' => $product->base_uom_id,
        'quantity_ordered' => 10,
        'unit_cost' => 50,
        'line_total' => 500,
    ]);

    $response = $this->actingAs($user)->post(route('purchase-orders.receive', $purchaseOrder), [
        'items' => [
            ['purchase_order_item_id' => $item->id, 'quantity' => 10],
        ],
    ]);

    $response->assertSessionHasNoErrors()->assertRedirect(route('purchase-orders.index'));

    expect($purchaseOrder->refresh()->status)->toBe('received');
});

test('users without permission cannot receive stock', function () {
    $user = User::factory()->create();
    $user->givePermissionTo('view purchase orders');

    $product = Product::factory()->create();
    $branch = Branch::factory()->create();

    $purchaseOrder = PurchaseOrder::factory()->create([
        'branch_id' => $branch->id,
        'status' => 'approved',
    ]);
    $item = $purchaseOrder->items()->create([
        'product_id' => $product->id,
        'uom_id' => $product->base_uom_id,
        'quantity_ordered' => 10,
        'unit_cost' => 50,
        'line_total' => 500,
    ]);

    $response = $this->actingAs($user)->post(route('purchase-orders.receive', $purchaseOrder), [
        'items' => [
            ['purchase_order_item_id' => $item->id, 'quantity' => 4],
        ],
    ]);

    $response->assertForbidden();
});
