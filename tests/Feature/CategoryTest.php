<?php

use App\Models\Category;
use App\Models\User;

test('guests are redirected to the login page', function () {
    $response = $this->get(route('categories.index'));

    $response->assertRedirect(route('login'));
});

test('users without permission cannot view categories', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)->get(route('categories.index'));

    $response->assertForbidden();
});

test('users with permission can view categories', function () {
    $user = User::factory()->create();
    $user->givePermissionTo('view categories');

    Category::factory()->count(3)->create();

    $response = $this->actingAs($user)->get(route('categories.index'));

    $response->assertOk();
});

test('users with permission can create a category', function () {
    $user = User::factory()->create();
    $user->givePermissionTo(['view categories', 'create categories']);

    $parent = Category::factory()->create();

    $response = $this->actingAs($user)->post(route('categories.store'), [
        'name' => 'Power Tools',
        'parent_id' => $parent->id,
    ]);

    $response->assertSessionHasNoErrors()->assertRedirect(route('categories.index'));

    expect(Category::where('name', 'Power Tools')->where('parent_id', $parent->id)->exists())->toBeTrue();
});

test('category name must be unique', function () {
    $user = User::factory()->create();
    $user->givePermissionTo(['view categories', 'create categories']);

    Category::factory()->create(['name' => 'Plumbing']);

    $response = $this->actingAs($user)->post(route('categories.store'), [
        'name' => 'Plumbing',
    ]);

    $response->assertSessionHasErrors('name');
});

test('users without permission cannot create a category', function () {
    $user = User::factory()->create();
    $user->givePermissionTo('view categories');

    $response = $this->actingAs($user)->post(route('categories.store'), [
        'name' => 'Power Tools',
    ]);

    $response->assertForbidden();
});

test('users with permission can update a category', function () {
    $user = User::factory()->create();
    $user->givePermissionTo(['view categories', 'edit categories']);

    $category = Category::factory()->create(['name' => 'Old Name']);

    $response = $this->actingAs($user)->put(route('categories.update', $category), [
        'name' => 'New Name',
        'parent_id' => null,
    ]);

    $response->assertSessionHasNoErrors()->assertRedirect(route('categories.index'));

    expect($category->refresh()->name)->toBe('New Name');
});

test('a category cannot be its own parent', function () {
    $user = User::factory()->create();
    $user->givePermissionTo(['view categories', 'edit categories']);

    $category = Category::factory()->create();

    $response = $this->actingAs($user)->put(route('categories.update', $category), [
        'name' => $category->name,
        'parent_id' => $category->id,
    ]);

    $response->assertSessionHasErrors('parent_id');
});

test('users with permission can delete a category and its children become top-level', function () {
    $user = User::factory()->create();
    $user->givePermissionTo(['view categories', 'delete categories']);

    $parent = Category::factory()->create();
    $child = Category::factory()->create(['parent_id' => $parent->id]);

    $response = $this->actingAs($user)->delete(route('categories.destroy', $parent));

    $response->assertSessionHasNoErrors()->assertRedirect(route('categories.index'));

    expect(Category::find($parent->id))->toBeNull();
    expect($child->refresh()->parent_id)->toBeNull();
});

test('users without permission cannot delete a category', function () {
    $user = User::factory()->create();
    $user->givePermissionTo('view categories');

    $category = Category::factory()->create();

    $response = $this->actingAs($user)->delete(route('categories.destroy', $category));

    $response->assertForbidden();
});
