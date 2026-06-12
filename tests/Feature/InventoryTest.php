<?php

use App\Models\Branch;
use App\Models\Inventory;
use App\Models\Product;
use App\Models\StockMovement;
use App\Models\User;

test('guests are redirected to the login page', function () {
    $response = $this->get(route('inventory.index'));

    $response->assertRedirect(route('login'));
});

test('users without permission cannot view inventory', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)->get(route('inventory.index'));

    $response->assertForbidden();
});

test('users with permission can view inventory', function () {
    $user = User::factory()->create();
    $user->givePermissionTo('view inventory');

    $product = Product::factory()->create();
    $branch = Branch::factory()->create();

    Inventory::create([
        'product_id' => $product->id,
        'branch_id' => $branch->id,
        'quantity_on_hand' => 10,
        'quantity_committed' => 0,
    ]);

    $response = $this->actingAs($user)->get(route('inventory.index'));

    $response->assertOk();
});

test('users with permission can adjust stock upward', function () {
    $user = User::factory()->create();
    $user->givePermissionTo(['view inventory', 'adjust inventory']);

    $product = Product::factory()->create();
    $branch = Branch::factory()->create();

    $response = $this->actingAs($user)->post(route('inventory.adjust'), [
        'product_id' => $product->id,
        'branch_id' => $branch->id,
        'quantity' => 25,
        'notes' => 'Initial stock',
    ]);

    $response->assertSessionHasNoErrors()->assertRedirect(route('inventory.index'));

    $inventory = Inventory::where('product_id', $product->id)->where('branch_id', $branch->id)->first();
    expect((float) $inventory->quantity_on_hand)->toBe(25.0);

    $movement = StockMovement::where('product_id', $product->id)->first();
    expect($movement->type)->toBe('adjustment');
    expect((float) $movement->quantity)->toBe(25.0);
    expect($movement->user_id)->toBe($user->id);
});

test('stock adjustments increment existing inventory', function () {
    $user = User::factory()->create();
    $user->givePermissionTo(['view inventory', 'adjust inventory']);

    $product = Product::factory()->create();
    $branch = Branch::factory()->create();

    Inventory::create([
        'product_id' => $product->id,
        'branch_id' => $branch->id,
        'quantity_on_hand' => 10,
        'quantity_committed' => 0,
    ]);

    $response = $this->actingAs($user)->post(route('inventory.adjust'), [
        'product_id' => $product->id,
        'branch_id' => $branch->id,
        'quantity' => -4,
        'notes' => 'Damaged stock',
    ]);

    $response->assertSessionHasNoErrors()->assertRedirect(route('inventory.index'));

    $inventory = Inventory::where('product_id', $product->id)->where('branch_id', $branch->id)->first();
    expect((float) $inventory->quantity_on_hand)->toBe(6.0);
});

test('quantity cannot be zero', function () {
    $user = User::factory()->create();
    $user->givePermissionTo(['view inventory', 'adjust inventory']);

    $product = Product::factory()->create();
    $branch = Branch::factory()->create();

    $response = $this->actingAs($user)->post(route('inventory.adjust'), [
        'product_id' => $product->id,
        'branch_id' => $branch->id,
        'quantity' => 0,
    ]);

    $response->assertSessionHasErrors('quantity');
});

test('users without permission cannot adjust stock', function () {
    $user = User::factory()->create();
    $user->givePermissionTo('view inventory');

    $product = Product::factory()->create();
    $branch = Branch::factory()->create();

    $response = $this->actingAs($user)->post(route('inventory.adjust'), [
        'product_id' => $product->id,
        'branch_id' => $branch->id,
        'quantity' => 5,
    ]);

    $response->assertForbidden();
});
