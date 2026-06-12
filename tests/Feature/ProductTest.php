<?php

use App\Models\Category;
use App\Models\Product;
use App\Models\UnitOfMeasure;
use App\Models\User;

test('guests are redirected to the login page', function () {
    $response = $this->get(route('products.index'));

    $response->assertRedirect(route('login'));
});

test('users without permission cannot view products', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)->get(route('products.index'));

    $response->assertForbidden();
});

test('users with permission can view products', function () {
    $user = User::factory()->create();
    $user->givePermissionTo('view products');

    Product::factory()->count(3)->create();

    $response = $this->actingAs($user)->get(route('products.index'));

    $response->assertOk();
});

test('products can be filtered by category', function () {
    $user = User::factory()->create();
    $user->givePermissionTo('view products');

    $hardware = Category::factory()->create(['name' => 'Hardware']);
    $electrical = Category::factory()->create(['name' => 'Electrical']);

    $hardwareProduct = Product::factory()->create(['category_id' => $hardware->id]);
    Product::factory()->create(['category_id' => $electrical->id]);

    $response = $this->actingAs($user)->get(route('products.index', ['category_id' => $hardware->id]));

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->where('filters.category_id', $hardware->id)
        ->where('products.data.0.id', $hardwareProduct->id)
        ->where('products.total', 1)
    );
});

test('users with permission can view the create product page', function () {
    $user = User::factory()->create();
    $user->givePermissionTo('create products');

    $response = $this->actingAs($user)->get(route('products.create'));

    $response->assertOk();
});

test('users with permission can create a product', function () {
    $user = User::factory()->create();
    $user->givePermissionTo(['view products', 'create products']);

    $category = Category::factory()->create();
    $piece = UnitOfMeasure::factory()->create(['name' => 'Piece', 'abbreviation' => 'pc']);
    $box = UnitOfMeasure::factory()->create(['name' => 'Box', 'abbreviation' => 'bx']);

    $response = $this->actingAs($user)->post(route('products.store'), [
        'sku' => 'SKU-0001',
        'barcode' => '1234567890123',
        'name' => 'Common Nail 1"',
        'description' => 'Box of common nails',
        'category_id' => $category->id,
        'base_uom_id' => $piece->id,
        'cost_price' => 1.5,
        'selling_price' => 2.5,
        'contractor_price' => 2.25,
        'wholesale_price' => 2,
        'reorder_point' => 100,
        'reorder_qty' => 500,
        'is_vat_inclusive' => true,
        'track_serial' => false,
        'status' => 'active',
        'uom_conversions' => [
            [
                'uom_id' => $box->id,
                'conversion_factor' => 100,
                'selling_price' => 220,
                'barcode' => '9999999999999',
            ],
        ],
    ]);

    $response->assertSessionHasNoErrors()->assertRedirect(route('products.index'));

    $product = Product::where('sku', 'SKU-0001')->first();
    expect($product)->not->toBeNull();
    expect($product->uomConversions)->toHaveCount(1);
    expect($product->uomConversions->first()->uom_id)->toBe($box->id);
});

test('sku must be unique', function () {
    $user = User::factory()->create();
    $user->givePermissionTo(['view products', 'create products']);

    $uom = UnitOfMeasure::factory()->create();
    Product::factory()->create(['sku' => 'SKU-0001', 'base_uom_id' => $uom->id]);

    $response = $this->actingAs($user)->post(route('products.store'), [
        'sku' => 'SKU-0001',
        'name' => 'Duplicate Product',
        'base_uom_id' => $uom->id,
        'cost_price' => 1,
        'selling_price' => 1,
        'reorder_point' => 0,
        'reorder_qty' => 0,
        'status' => 'active',
    ]);

    $response->assertSessionHasErrors('sku');
});

test('uom conversion cannot use the base unit of measure', function () {
    $user = User::factory()->create();
    $user->givePermissionTo(['view products', 'create products']);

    $uom = UnitOfMeasure::factory()->create();

    $response = $this->actingAs($user)->post(route('products.store'), [
        'sku' => 'SKU-0002',
        'name' => 'Test Product',
        'base_uom_id' => $uom->id,
        'cost_price' => 1,
        'selling_price' => 1,
        'reorder_point' => 0,
        'reorder_qty' => 0,
        'status' => 'active',
        'uom_conversions' => [
            [
                'uom_id' => $uom->id,
                'conversion_factor' => 10,
            ],
        ],
    ]);

    $response->assertSessionHasErrors('uom_conversions.0.uom_id');
});

test('users without permission cannot create a product', function () {
    $user = User::factory()->create();
    $user->givePermissionTo('view products');

    $uom = UnitOfMeasure::factory()->create();

    $response = $this->actingAs($user)->post(route('products.store'), [
        'sku' => 'SKU-0003',
        'name' => 'Test Product',
        'base_uom_id' => $uom->id,
        'cost_price' => 1,
        'selling_price' => 1,
        'reorder_point' => 0,
        'reorder_qty' => 0,
        'status' => 'active',
    ]);

    $response->assertForbidden();
});

test('users with permission can view the edit product page', function () {
    $user = User::factory()->create();
    $user->givePermissionTo('edit products');

    $product = Product::factory()->create();

    $response = $this->actingAs($user)->get(route('products.edit', $product));

    $response->assertOk();
});

test('users with permission can update a product and sync uom conversions', function () {
    $user = User::factory()->create();
    $user->givePermissionTo(['view products', 'edit products']);

    $product = Product::factory()->create(['name' => 'Old Name']);
    $box = UnitOfMeasure::factory()->create();
    $product->uomConversions()->create([
        'uom_id' => UnitOfMeasure::factory()->create()->id,
        'conversion_factor' => 10,
    ]);

    $response = $this->actingAs($user)->put(route('products.update', $product), [
        'sku' => $product->sku,
        'name' => 'New Name',
        'base_uom_id' => $product->base_uom_id,
        'cost_price' => $product->cost_price,
        'selling_price' => $product->selling_price,
        'reorder_point' => $product->reorder_point,
        'reorder_qty' => $product->reorder_qty,
        'status' => 'active',
        'uom_conversions' => [
            [
                'uom_id' => $box->id,
                'conversion_factor' => 50,
            ],
        ],
    ]);

    $response->assertSessionHasNoErrors()->assertRedirect(route('products.index'));

    $product->refresh();
    expect($product->name)->toBe('New Name');
    expect($product->uomConversions)->toHaveCount(1);
    expect($product->uomConversions->first()->uom_id)->toBe($box->id);
});

test('users with permission can delete a product', function () {
    $user = User::factory()->create();
    $user->givePermissionTo(['view products', 'delete products']);

    $product = Product::factory()->create();

    $response = $this->actingAs($user)->delete(route('products.destroy', $product));

    $response->assertSessionHasNoErrors()->assertRedirect(route('products.index'));

    expect(Product::find($product->id))->toBeNull();
});

test('users without permission cannot delete a product', function () {
    $user = User::factory()->create();
    $user->givePermissionTo('view products');

    $product = Product::factory()->create();

    $response = $this->actingAs($user)->delete(route('products.destroy', $product));

    $response->assertForbidden();
});
