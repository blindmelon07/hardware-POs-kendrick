<?php

use App\Models\Customer;
use App\Models\User;

test('guests are redirected to the login page', function () {
    $response = $this->get(route('customers.index'));

    $response->assertRedirect(route('login'));
});

test('users without permission cannot view customers', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)->get(route('customers.index'));

    $response->assertForbidden();
});

test('users with permission can view customers', function () {
    $user = User::factory()->create();
    $user->givePermissionTo('view customers');

    Customer::factory()->count(3)->create();

    $response = $this->actingAs($user)->get(route('customers.index'));

    $response->assertOk();
});

test('users with permission can create a customer', function () {
    $user = User::factory()->create();
    $user->givePermissionTo(['view customers', 'create customers']);

    $response = $this->actingAs($user)->post(route('customers.store'), [
        'name' => 'Juan Dela Cruz',
        'business_name' => 'Dela Cruz Hardware',
        'phone' => '0917-123-4567',
        'email' => 'juan@example.test',
        'address' => '123 Main St',
        'tin' => '123-456-789-000',
        'price_tier' => 'contractor',
        'credit_limit' => 5000,
        'is_active' => true,
    ]);

    $response->assertSessionHasNoErrors()->assertRedirect(route('customers.index'));

    expect(Customer::where('name', 'Juan Dela Cruz')->where('price_tier', 'contractor')->exists())->toBeTrue();
});

test('customer email must be unique', function () {
    $user = User::factory()->create();
    $user->givePermissionTo(['view customers', 'create customers']);

    Customer::factory()->create(['email' => 'juan@example.test']);

    $response = $this->actingAs($user)->post(route('customers.store'), [
        'name' => 'Another Customer',
        'email' => 'juan@example.test',
        'price_tier' => 'retail',
        'credit_limit' => 0,
    ]);

    $response->assertSessionHasErrors('email');
});

test('users without permission cannot create a customer', function () {
    $user = User::factory()->create();
    $user->givePermissionTo('view customers');

    $response = $this->actingAs($user)->post(route('customers.store'), [
        'name' => 'Juan Dela Cruz',
        'price_tier' => 'retail',
        'credit_limit' => 0,
    ]);

    $response->assertForbidden();
});

test('users with permission can update a customer', function () {
    $user = User::factory()->create();
    $user->givePermissionTo(['view customers', 'edit customers']);

    $customer = Customer::factory()->create(['name' => 'Old Name', 'is_active' => true]);

    $response = $this->actingAs($user)->put(route('customers.update', $customer), [
        'name' => 'New Name',
        'price_tier' => 'wholesale',
        'credit_limit' => 10000,
        'is_active' => false,
    ]);

    $response->assertSessionHasNoErrors()->assertRedirect(route('customers.index'));

    $customer->refresh();
    expect($customer->name)->toBe('New Name');
    expect($customer->price_tier)->toBe('wholesale');
    expect($customer->is_active)->toBeFalse();
});

test('users with permission can delete a customer', function () {
    $user = User::factory()->create();
    $user->givePermissionTo(['view customers', 'delete customers']);

    $customer = Customer::factory()->create();

    $response = $this->actingAs($user)->delete(route('customers.destroy', $customer));

    $response->assertSessionHasNoErrors()->assertRedirect(route('customers.index'));

    expect(Customer::find($customer->id))->toBeNull();
});

test('users without permission cannot delete a customer', function () {
    $user = User::factory()->create();
    $user->givePermissionTo('view customers');

    $customer = Customer::factory()->create();

    $response = $this->actingAs($user)->delete(route('customers.destroy', $customer));

    $response->assertForbidden();
});
