<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $categories = [
            'Hand Tools' => [],
            'Power Tools' => [],
            'Electrical' => [],
            'Plumbing' => [],
            'Paint & Supplies' => [],
            'Building Materials' => [],
            'Safety Equipment' => [],
            'Adhesives & Sealants' => [],
            'Garden & Outdoor' => [],
            'Fasteners & Hardware' => ['Nails', 'Screws & Bolts', 'Anchors & Fixings'],
        ];

        foreach ($categories as $name => $children) {
            $parent = Category::firstOrCreate(['name' => $name, 'parent_id' => null]);

            foreach ($children as $childName) {
                Category::firstOrCreate(['name' => $childName, 'parent_id' => $parent->id]);
            }
        }
    }
}
