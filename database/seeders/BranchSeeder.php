<?php

namespace Database\Seeders;

use App\Models\Branch;
use Illuminate\Database\Seeder;

class BranchSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        Branch::firstOrCreate(
            ['name' => 'Main Branch'],
            [
                'address' => 'Main Branch Address',
                'phone' => null,
                'is_active' => true,
            ],
        );
    }
}
