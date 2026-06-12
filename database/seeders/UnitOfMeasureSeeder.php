<?php

namespace Database\Seeders;

use App\Models\UnitOfMeasure;
use Illuminate\Database\Seeder;

class UnitOfMeasureSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $units = [
            ['name' => 'Piece', 'abbreviation' => 'pc'],
            ['name' => 'Box', 'abbreviation' => 'box'],
            ['name' => 'Bag', 'abbreviation' => 'bag'],
            ['name' => 'Sheet', 'abbreviation' => 'sht'],
            ['name' => 'Meter', 'abbreviation' => 'm'],
            ['name' => 'Foot', 'abbreviation' => 'ft'],
            ['name' => 'Kilogram', 'abbreviation' => 'kg'],
            ['name' => 'Liter', 'abbreviation' => 'L'],
            ['name' => 'Gallon', 'abbreviation' => 'gal'],
            ['name' => 'Roll', 'abbreviation' => 'roll'],
            ['name' => 'Set', 'abbreviation' => 'set'],
            ['name' => 'Pair', 'abbreviation' => 'pr'],
            ['name' => 'Pack', 'abbreviation' => 'pack'],
        ];

        foreach ($units as $unit) {
            UnitOfMeasure::firstOrCreate(
                ['abbreviation' => $unit['abbreviation']],
                ['name' => $unit['name']],
            );
        }
    }
}
