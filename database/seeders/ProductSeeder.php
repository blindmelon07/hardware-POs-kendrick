<?php

namespace Database\Seeders;

use App\Models\Branch;
use App\Models\Category;
use App\Models\Inventory;
use App\Models\Product;
use App\Models\UnitOfMeasure;
use Illuminate\Database\Seeder;

class ProductSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $categories = Category::all()->keyBy('name');
        $units = UnitOfMeasure::all()->keyBy('abbreviation');
        $branch = Branch::query()->where('name', 'Main Branch')->first();

        $products = [
            // Hand Tools
            ['sku' => 'HW-1001', 'name' => 'Claw Hammer 16oz', 'description' => 'Stanley fiberglass-handle claw hammer, 16oz head.', 'category' => 'Hand Tools', 'uom' => 'pc', 'cost' => 180, 'price' => 280, 'reorder_point' => 5, 'reorder_qty' => 10, 'stock' => 18],
            ['sku' => 'HW-1002', 'name' => 'Adjustable Wrench 10"', 'description' => 'Tolsen drop-forged adjustable wrench, 10 inches.', 'category' => 'Hand Tools', 'uom' => 'pc', 'cost' => 150, 'price' => 230, 'reorder_point' => 5, 'reorder_qty' => 10, 'stock' => 14],
            ['sku' => 'HW-1003', 'name' => 'Pliers Set 3-Piece', 'description' => 'Combination, long nose, and diagonal cutting pliers set.', 'category' => 'Hand Tools', 'uom' => 'set', 'cost' => 320, 'price' => 480, 'reorder_point' => 3, 'reorder_qty' => 6, 'stock' => 9],
            ['sku' => 'HW-1004', 'name' => 'Screwdriver Set 6-Piece', 'description' => 'Assorted flathead and Phillips screwdrivers.', 'category' => 'Hand Tools', 'uom' => 'set', 'cost' => 180, 'price' => 280, 'reorder_point' => 4, 'reorder_qty' => 8, 'stock' => 12],
            ['sku' => 'HW-1005', 'name' => 'Tape Measure 5m', 'description' => 'Komelon self-retracting steel tape measure, 5 meters.', 'category' => 'Hand Tools', 'uom' => 'pc', 'cost' => 90, 'price' => 150, 'reorder_point' => 6, 'reorder_qty' => 12, 'stock' => 22],
            ['sku' => 'HW-1006', 'name' => 'Hacksaw Frame 12" with Blade', 'description' => 'Adjustable hacksaw frame with bi-metal blade.', 'category' => 'Hand Tools', 'uom' => 'pc', 'cost' => 120, 'price' => 195, 'reorder_point' => 4, 'reorder_qty' => 8, 'stock' => 10],

            // Power Tools
            ['sku' => 'HW-1007', 'name' => 'Impact Drill 13mm 650W (Bosch GSB 13 RE)', 'description' => 'Corded impact drill with keyless chuck.', 'category' => 'Power Tools', 'uom' => 'pc', 'cost' => 3200, 'price' => 4500, 'reorder_point' => 2, 'reorder_qty' => 4, 'stock' => 5],
            ['sku' => 'HW-1008', 'name' => 'Angle Grinder 4" 720W (Makita GA4030)', 'description' => 'Corded angle grinder for cutting and grinding.', 'category' => 'Power Tools', 'uom' => 'pc', 'cost' => 1800, 'price' => 2650, 'reorder_point' => 2, 'reorder_qty' => 4, 'stock' => 6],
            ['sku' => 'HW-1009', 'name' => 'Circular Saw 7-1/4" 1200W (Makita 5007NB)', 'description' => 'Corded circular saw for wood cutting.', 'category' => 'Power Tools', 'uom' => 'pc', 'cost' => 4200, 'price' => 5800, 'reorder_point' => 1, 'reorder_qty' => 2, 'stock' => 3],

            // Electrical
            ['sku' => 'HW-1010', 'name' => 'THHN Wire #12 75m (Phelps Dodge)', 'description' => 'Stranded copper THHN wire, 75-meter roll.', 'category' => 'Electrical', 'uom' => 'roll', 'cost' => 1800, 'price' => 2400, 'reorder_point' => 3, 'reorder_qty' => 6, 'stock' => 8],
            ['sku' => 'HW-1011', 'name' => 'Duplex Convenience Outlet', 'description' => 'Universal duplex convenience outlet, flush-type.', 'category' => 'Electrical', 'uom' => 'pc', 'cost' => 45, 'price' => 75, 'reorder_point' => 10, 'reorder_qty' => 20, 'stock' => 35],
            ['sku' => 'HW-1012', 'name' => 'LED Bulb 9W Daylight (Panasonic)', 'description' => 'Energy-saving LED bulb, daylight color.', 'category' => 'Electrical', 'uom' => 'pc', 'cost' => 60, 'price' => 95, 'reorder_point' => 15, 'reorder_qty' => 30, 'stock' => 48],
            ['sku' => 'HW-1013', 'name' => 'Circuit Breaker 20A Plug-in', 'description' => 'Plug-in type miniature circuit breaker, 20A.', 'category' => 'Electrical', 'uom' => 'pc', 'cost' => 150, 'price' => 230, 'reorder_point' => 5, 'reorder_qty' => 10, 'stock' => 16],
            ['sku' => 'HW-1014', 'name' => 'Electrical Tape 19mm (Tape-It)', 'description' => 'PVC electrical insulation tape, 19mm x 16m.', 'category' => 'Electrical', 'uom' => 'pc', 'cost' => 18, 'price' => 30, 'reorder_point' => 20, 'reorder_qty' => 40, 'stock' => 60],
            ['sku' => 'HW-1015', 'name' => 'PVC Conduit Pipe 1/2" x 3m (Moldex)', 'description' => 'Orange PVC electrical conduit pipe.', 'category' => 'Electrical', 'uom' => 'pc', 'cost' => 35, 'price' => 55, 'reorder_point' => 15, 'reorder_qty' => 30, 'stock' => 40],

            // Plumbing
            ['sku' => 'HW-1016', 'name' => 'PVC Pipe 1/2" S-1000 x 3m (Neltex)', 'description' => 'Polyvinyl chloride pipe for cold water lines.', 'category' => 'Plumbing', 'uom' => 'pc', 'cost' => 85, 'price' => 130, 'reorder_point' => 15, 'reorder_qty' => 30, 'stock' => 36],
            ['sku' => 'HW-1017', 'name' => 'PVC Elbow 90° 1/2"', 'description' => 'PVC elbow fitting, 90-degree, 1/2 inch.', 'category' => 'Plumbing', 'uom' => 'pc', 'cost' => 8, 'price' => 15, 'reorder_point' => 30, 'reorder_qty' => 60, 'stock' => 80],
            ['sku' => 'HW-1018', 'name' => 'Faucet Single Lever Kitchen Mixer', 'description' => 'Single lever kitchen sink faucet, chrome finish.', 'category' => 'Plumbing', 'uom' => 'pc', 'cost' => 250, 'price' => 380, 'reorder_point' => 4, 'reorder_qty' => 8, 'stock' => 10],
            ['sku' => 'HW-1019', 'name' => 'Teflon Tape Thread Seal', 'description' => 'PTFE thread seal tape for plumbing joints.', 'category' => 'Plumbing', 'uom' => 'pc', 'cost' => 8, 'price' => 15, 'reorder_point' => 30, 'reorder_qty' => 60, 'stock' => 90],
            ['sku' => 'HW-1020', 'name' => 'GI Pipe 1/2" x 6m Schedule 40', 'description' => 'Galvanized iron pipe, threaded both ends.', 'category' => 'Plumbing', 'uom' => 'pc', 'cost' => 220, 'price' => 320, 'reorder_point' => 8, 'reorder_qty' => 16, 'stock' => 22],

            // Paint & Supplies
            ['sku' => 'HW-1021', 'name' => 'Permacoat Latex Paint White 4L (Boysen)', 'description' => 'Flat latex paint for interior and exterior walls.', 'category' => 'Paint & Supplies', 'uom' => 'gal', 'cost' => 580, 'price' => 780, 'reorder_point' => 6, 'reorder_qty' => 12, 'stock' => 15],
            ['sku' => 'HW-1022', 'name' => 'Epoxy Enamel Black 1L (Davies)', 'description' => 'Quick-dry epoxy enamel paint, gloss black.', 'category' => 'Paint & Supplies', 'uom' => 'L', 'cost' => 220, 'price' => 320, 'reorder_point' => 6, 'reorder_qty' => 12, 'stock' => 18],
            ['sku' => 'HW-1023', 'name' => 'Paint Brush 2" (Boysen)', 'description' => 'Natural bristle paint brush, 2-inch.', 'category' => 'Paint & Supplies', 'uom' => 'pc', 'cost' => 35, 'price' => 60, 'reorder_point' => 15, 'reorder_qty' => 30, 'stock' => 40],
            ['sku' => 'HW-1024', 'name' => 'Paint Roller Set 7"', 'description' => 'Paint roller frame with foam and fabric covers.', 'category' => 'Paint & Supplies', 'uom' => 'set', 'cost' => 90, 'price' => 150, 'reorder_point' => 10, 'reorder_qty' => 20, 'stock' => 24],
            ['sku' => 'HW-1025', 'name' => 'Lacquer Thinner 1L', 'description' => 'Fast-drying solvent for thinning lacquer and enamel paints.', 'category' => 'Paint & Supplies', 'uom' => 'L', 'cost' => 60, 'price' => 95, 'reorder_point' => 10, 'reorder_qty' => 20, 'stock' => 28],

            // Building Materials
            ['sku' => 'HW-1026', 'name' => 'Portland Cement 40kg (Republic)', 'description' => 'Type 1 Portland cement, 40kg bag.', 'category' => 'Building Materials', 'uom' => 'bag', 'cost' => 245, 'price' => 290, 'contractor' => 275, 'wholesale' => 260, 'reorder_point' => 30, 'reorder_qty' => 60, 'stock' => 80],
            ['sku' => 'HW-1027', 'name' => 'Concrete Hollow Blocks 4" (CHB)', 'description' => 'Standard 4-inch concrete hollow block.', 'category' => 'Building Materials', 'uom' => 'pc', 'cost' => 11, 'price' => 16, 'contractor' => 14, 'wholesale' => 12.5, 'reorder_point' => 200, 'reorder_qty' => 400, 'stock' => 600],
            ['sku' => 'HW-1028', 'name' => 'Marine Plywood 3/4" 4x8ft', 'description' => 'Water-resistant marine plywood sheet.', 'category' => 'Building Materials', 'uom' => 'sht', 'cost' => 850, 'price' => 1100, 'contractor' => 1050, 'wholesale' => 1000, 'reorder_point' => 8, 'reorder_qty' => 16, 'stock' => 20],
            ['sku' => 'HW-1029', 'name' => 'Eternit Flat Sheet 4mm 4x8ft', 'description' => 'Fiber cement flat sheet for ceilings and partitions.', 'category' => 'Building Materials', 'uom' => 'sht', 'cost' => 650, 'price' => 850, 'reorder_point' => 6, 'reorder_qty' => 12, 'stock' => 14],
            ['sku' => 'HW-1030', 'name' => 'Deformed Steel Bar 10mm x 6m', 'description' => 'Deformed reinforcing steel bar for concrete works.', 'category' => 'Building Materials', 'uom' => 'pc', 'cost' => 180, 'price' => 240, 'contractor' => 225, 'wholesale' => 210, 'reorder_point' => 40, 'reorder_qty' => 80, 'stock' => 100],
            ['sku' => 'HW-1031', 'name' => 'GI Sheet Corrugated Gauge 26, 8ft (Long Span)', 'description' => 'Galvanized iron corrugated roofing sheet.', 'category' => 'Building Materials', 'uom' => 'sht', 'cost' => 420, 'price' => 560, 'contractor' => 530, 'wholesale' => 500, 'reorder_point' => 10, 'reorder_qty' => 20, 'stock' => 30],

            // Safety Equipment
            ['sku' => 'HW-1032', 'name' => 'Safety Helmet (Hard Hat)', 'description' => 'ABS hard hat with adjustable headband.', 'category' => 'Safety Equipment', 'uom' => 'pc', 'cost' => 120, 'price' => 195, 'reorder_point' => 10, 'reorder_qty' => 20, 'stock' => 25],
            ['sku' => 'HW-1033', 'name' => 'Safety Goggles Clear Lens', 'description' => 'Anti-fog clear lens safety goggles.', 'category' => 'Safety Equipment', 'uom' => 'pc', 'cost' => 45, 'price' => 80, 'reorder_point' => 15, 'reorder_qty' => 30, 'stock' => 36],
            ['sku' => 'HW-1034', 'name' => 'Leather Palm Work Gloves', 'description' => 'Cowhide leather palm gloves with cotton back.', 'category' => 'Safety Equipment', 'uom' => 'pr', 'cost' => 60, 'price' => 100, 'reorder_point' => 20, 'reorder_qty' => 40, 'stock' => 50],
            ['sku' => 'HW-1035', 'name' => 'Disposable Dust Mask (Box of 50)', 'description' => 'Non-woven disposable dust masks, box of 50.', 'category' => 'Safety Equipment', 'uom' => 'box', 'cost' => 150, 'price' => 230, 'reorder_point' => 5, 'reorder_qty' => 10, 'stock' => 14],
            ['sku' => 'HW-1036', 'name' => 'Steel-Toe Safety Shoes', 'description' => 'Leather safety shoes with steel toe cap.', 'category' => 'Safety Equipment', 'uom' => 'pr', 'cost' => 650, 'price' => 950, 'reorder_point' => 6, 'reorder_qty' => 12, 'stock' => 16],

            // Adhesives & Sealants
            ['sku' => 'HW-1037', 'name' => 'Silicone Sealant Clear 300mL (Bostik)', 'description' => 'General-purpose silicone sealant, clear.', 'category' => 'Adhesives & Sealants', 'uom' => 'pc', 'cost' => 110, 'price' => 175, 'reorder_point' => 12, 'reorder_qty' => 24, 'stock' => 30],
            ['sku' => 'HW-1038', 'name' => 'Epoxy Adhesive 2-Part (Bondex)', 'description' => 'Two-part epoxy adhesive for metal, wood, and concrete.', 'category' => 'Adhesives & Sealants', 'uom' => 'pc', 'cost' => 65, 'price' => 110, 'reorder_point' => 12, 'reorder_qty' => 24, 'stock' => 28],
            ['sku' => 'HW-1039', 'name' => 'Contact Cement 1L (Vulca Seal)', 'description' => 'Multi-purpose contact adhesive for laminates and rubber.', 'category' => 'Adhesives & Sealants', 'uom' => 'pc', 'cost' => 180, 'price' => 260, 'reorder_point' => 8, 'reorder_qty' => 16, 'stock' => 18],

            // Garden & Outdoor
            ['sku' => 'HW-1040', 'name' => 'Garden Hose 1/2" x 20m', 'description' => 'Flexible PVC garden hose, 20 meters.', 'category' => 'Garden & Outdoor', 'uom' => 'pc', 'cost' => 350, 'price' => 520, 'reorder_point' => 5, 'reorder_qty' => 10, 'stock' => 12],
            ['sku' => 'HW-1041', 'name' => 'Round Point Shovel', 'description' => 'Steel round-point shovel with wooden handle.', 'category' => 'Garden & Outdoor', 'uom' => 'pc', 'cost' => 220, 'price' => 340, 'reorder_point' => 6, 'reorder_qty' => 12, 'stock' => 18],
            ['sku' => 'HW-1042', 'name' => 'Bolo (Sundang) 12" Blade', 'description' => 'Traditional Filipino bolo with wooden handle.', 'category' => 'Garden & Outdoor', 'uom' => 'pc', 'cost' => 180, 'price' => 280, 'reorder_point' => 6, 'reorder_qty' => 12, 'stock' => 15],

            // Fasteners & Hardware — Nails
            ['sku' => 'HW-1043', 'name' => 'Common Wire Nails 2"', 'description' => 'Bright common wire nails, 2-inch, sold by the kilo.', 'category' => 'Nails', 'uom' => 'kg', 'cost' => 65, 'price' => 85, 'reorder_point' => 20, 'reorder_qty' => 40, 'stock' => 60],
            ['sku' => 'HW-1044', 'name' => 'Concrete Nails 3"', 'description' => 'Hardened steel concrete nails, 3-inch, sold by the kilo.', 'category' => 'Nails', 'uom' => 'kg', 'cost' => 80, 'price' => 105, 'reorder_point' => 15, 'reorder_qty' => 30, 'stock' => 45],

            // Fasteners & Hardware — Screws & Bolts
            ['sku' => 'HW-1045', 'name' => 'Tekscrew 1" (Box of 100)', 'description' => 'Self-drilling screws for metal framing, box of 100.', 'category' => 'Screws & Bolts', 'uom' => 'box', 'cost' => 95, 'price' => 140, 'reorder_point' => 10, 'reorder_qty' => 20, 'stock' => 25],
            ['sku' => 'HW-1046', 'name' => 'Bolt and Nut 1/2" x 4"', 'description' => 'Hex head bolt with matching nut, 1/2 inch x 4 inch.', 'category' => 'Screws & Bolts', 'uom' => 'pc', 'cost' => 12, 'price' => 20, 'reorder_point' => 40, 'reorder_qty' => 80, 'stock' => 100],
            ['sku' => 'HW-1047', 'name' => 'Machine Screw Assortment (Box)', 'description' => 'Assorted machine screws, various sizes, boxed.', 'category' => 'Screws & Bolts', 'uom' => 'box', 'cost' => 70, 'price' => 110, 'reorder_point' => 8, 'reorder_qty' => 16, 'stock' => 20],

            // Fasteners & Hardware — Anchors & Fixings
            ['sku' => 'HW-1048', 'name' => 'Plastic Anchor 1/4" (Box of 100)', 'description' => 'Plastic wall anchors for drywall and concrete, box of 100.', 'category' => 'Anchors & Fixings', 'uom' => 'box', 'cost' => 60, 'price' => 95, 'reorder_point' => 8, 'reorder_qty' => 16, 'stock' => 22],
            ['sku' => 'HW-1049', 'name' => 'Toggle Bolt 1/4" x 3"', 'description' => 'Spring-wing toggle bolt for hollow walls.', 'category' => 'Anchors & Fixings', 'uom' => 'pc', 'cost' => 8, 'price' => 15, 'reorder_point' => 30, 'reorder_qty' => 60, 'stock' => 75],
        ];

        foreach ($products as $data) {
            $uom = $units->get($data['uom']);

            if ($uom === null) {
                continue;
            }

            $category = $categories->get($data['category']);

            $product = Product::firstOrCreate(
                ['sku' => $data['sku']],
                [
                    'name' => $data['name'],
                    'description' => $data['description'],
                    'category_id' => $category?->id,
                    'base_uom_id' => $uom->id,
                    'cost_price' => $data['cost'],
                    'selling_price' => $data['price'],
                    'contractor_price' => $data['contractor'] ?? null,
                    'wholesale_price' => $data['wholesale'] ?? null,
                    'reorder_point' => $data['reorder_point'],
                    'reorder_qty' => $data['reorder_qty'],
                    'is_vat_inclusive' => true,
                    'track_serial' => false,
                    'status' => 'active',
                ],
            );

            if ($branch !== null) {
                Inventory::firstOrCreate(
                    ['product_id' => $product->id, 'branch_id' => $branch->id],
                    ['quantity_on_hand' => $data['stock'], 'quantity_committed' => 0],
                );
            }
        }
    }
}
