<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class RoleAndPermissionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $permissions = [
            'view products', 'create products', 'edit products', 'delete products',
            'view categories', 'create categories', 'edit categories', 'delete categories',
            'view suppliers', 'create suppliers', 'edit suppliers', 'delete suppliers',
            'view customers', 'create customers', 'edit customers', 'delete customers',
            'view inventory', 'adjust inventory', 'transfer inventory',
            'view purchase orders', 'create purchase orders', 'edit purchase orders',
            'approve purchase orders', 'receive purchase orders', 'delete purchase orders',
            'access pos', 'create sales', 'void sales', 'apply discounts',
            'hold sales', 'view sales history',
            'open cash register', 'close cash register',
            'view reports',
            'manage branches', 'manage units of measure', 'manage users', 'view activity log',
        ];

        foreach ($permissions as $permission) {
            Permission::firstOrCreate(['name' => $permission, 'guard_name' => 'web']);
        }

        app(PermissionRegistrar::class)->forgetCachedPermissions();

        $superAdmin = Role::firstOrCreate(['name' => 'super_admin', 'guard_name' => 'web']);
        $superAdmin->syncPermissions($permissions);

        $manager = Role::firstOrCreate(['name' => 'manager', 'guard_name' => 'web']);
        $manager->syncPermissions([
            'view products', 'create products', 'edit products',
            'view categories', 'create categories', 'edit categories',
            'view suppliers', 'create suppliers', 'edit suppliers',
            'view customers', 'create customers', 'edit customers',
            'view inventory', 'adjust inventory', 'transfer inventory',
            'view purchase orders', 'create purchase orders', 'edit purchase orders',
            'approve purchase orders', 'receive purchase orders',
            'access pos', 'create sales', 'void sales', 'apply discounts',
            'hold sales', 'view sales history',
            'open cash register', 'close cash register',
            'view reports', 'view activity log',
        ]);

        $cashier = Role::firstOrCreate(['name' => 'cashier', 'guard_name' => 'web']);
        $cashier->syncPermissions([
            'view products', 'view customers', 'create customers',
            'access pos', 'create sales', 'hold sales', 'view sales history',
            'open cash register', 'close cash register',
        ]);

        $inventoryClerk = Role::firstOrCreate(['name' => 'inventory_clerk', 'guard_name' => 'web']);
        $inventoryClerk->syncPermissions([
            'view products', 'create products', 'edit products',
            'view categories', 'create categories', 'edit categories',
            'view inventory', 'adjust inventory', 'transfer inventory',
            'view suppliers',
        ]);

        $purchasingOfficer = Role::firstOrCreate(['name' => 'purchasing_officer', 'guard_name' => 'web']);
        $purchasingOfficer->syncPermissions([
            'view products', 'view inventory',
            'view suppliers', 'create suppliers', 'edit suppliers',
            'view purchase orders', 'create purchase orders', 'edit purchase orders',
            'receive purchase orders',
        ]);
    }
}
