<?php

use App\Models\Supplier;
use App\Models\User;

test('guests are redirected to the login page', function () {
    $response = $this->get(route('suppliers.index'));

    $response->assertRedirect(route('login'));
});

test('users without permission cannot view suppliers', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)->get(route('suppliers.index'));

    $response->assertForbidden();
});

test('users with permission can view suppliers', function () {
    $user = User::factory()->create();
    $user->givePermissionTo('view suppliers');

    Supplier::factory()->count(3)->create();

    $response = $this->actingAs($user)->get(route('suppliers.index'));

    $response->assertOk();
});

test('users with permission can create a supplier', function () {
    $user = User::factory()->create();
    $user->givePermissionTo(['view suppliers', 'create suppliers']);

    $response = $this->actingAs($user)->post(route('suppliers.store'), [
        'name' => 'Stanley Supply Co.',
        'contact_person' => 'John Doe',
        'phone' => '0917-123-4567',
        'email' => 'john@stanleysupply.test',
        'address' => '123 Main St',
        'tin' => '123-456-789-000',
        'payment_terms_days' => 45,
        'is_active' => true,
    ]);

    $response->assertSessionHasNoErrors()->assertRedirect(route('suppliers.index'));

    expect(Supplier::where('name', 'Stanley Supply Co.')->where('payment_terms_days', 45)->exists())->toBeTrue();
});

test('supplier name must be unique', function () {
    $user = User::factory()->create();
    $user->givePermissionTo(['view suppliers', 'create suppliers']);

    Supplier::factory()->create(['name' => 'Acme Hardware']);

    $response = $this->actingAs($user)->post(route('suppliers.store'), [
        'name' => 'Acme Hardware',
        'payment_terms_days' => 30,
    ]);

    $response->assertSessionHasErrors('name');
});

test('users without permission cannot create a supplier', function () {
    $user = User::factory()->create();
    $user->givePermissionTo('view suppliers');

    $response = $this->actingAs($user)->post(route('suppliers.store'), [
        'name' => 'Acme Hardware',
        'payment_terms_days' => 30,
    ]);

    $response->assertForbidden();
});

test('users with permission can update a supplier', function () {
    $user = User::factory()->create();
    $user->givePermissionTo(['view suppliers', 'edit suppliers']);

    $supplier = Supplier::factory()->create(['name' => 'Old Name', 'is_active' => true]);

    $response = $this->actingAs($user)->put(route('suppliers.update', $supplier), [
        'name' => 'New Name',
        'payment_terms_days' => 60,
        'is_active' => false,
    ]);

    $response->assertSessionHasNoErrors()->assertRedirect(route('suppliers.index'));

    $supplier->refresh();
    expect($supplier->name)->toBe('New Name');
    expect($supplier->payment_terms_days)->toBe(60);
    expect($supplier->is_active)->toBeFalse();
});

test('users with permission can delete a supplier', function () {
    $user = User::factory()->create();
    $user->givePermissionTo(['view suppliers', 'delete suppliers']);

    $supplier = Supplier::factory()->create();

    $response = $this->actingAs($user)->delete(route('suppliers.destroy', $supplier));

    $response->assertSessionHasNoErrors()->assertRedirect(route('suppliers.index'));

    expect(Supplier::find($supplier->id))->toBeNull();
});

test('users without permission cannot delete a supplier', function () {
    $user = User::factory()->create();
    $user->givePermissionTo('view suppliers');

    $supplier = Supplier::factory()->create();

    $response = $this->actingAs($user)->delete(route('suppliers.destroy', $supplier));

    $response->assertForbidden();
});
