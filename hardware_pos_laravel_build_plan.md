# Hardware POS — Laravel + React + Inertia Build Plan

## Stack
- **Backend:** Laravel 13
- **Frontend:** React + Inertia.js
- **Styling:** Tailwind CSS
- **Auth:** Laravel Breeze (Inertia/React variant) + Spatie Laravel Permission (RBAC)
- **DB:** MySQL 
- **Printing:** Laravel PDF (Spatie/Browsershot or barryvdh/laravel-dompdf)
- **Barcode:** react-zxing (camera) or USB HID keyboard wedge (native input)

---

## PHASE 1 — Foundation (Do This First)

### 1.1 Install Required Packages

```bash
# Backend
composer require spatie/laravel-permission
composer require barryvdh/laravel-dompdf
composer require spatie/laravel-activitylog

# Frontend
npm install @inertiajs/react
npm install @headlessui/react
npm install lucide-react
npm install react-hot-toast
npm install react-to-print
npm install dayjs
npm install numeral          # number/currency formatting
```

### 1.2 Laravel Config
- Set up `.env` with DB, mail (for reports), app timezone = `Asia/Manila`
- Enable `APP_TIMEZONE=Asia/Manila` in `config/app.php`
- Install Spatie Permission: `php artisan vendor:publish --provider="Spatie\Permission\PermissionServiceProvider"`

---

## PHASE 2 — Database Schema (Migrations Order)

Run in this exact order to respect foreign keys.

### Core Tables

```php
// 1. branches
Schema::create('branches', function (Blueprint $table) {
    $table->id();
    $table->string('name');
    $table->string('address')->nullable();
    $table->string('phone')->nullable();
    $table->boolean('is_active')->default(true);
    $table->timestamps();
});

// 2. units_of_measure
Schema::create('units_of_measure', function (Blueprint $table) {
    $table->id();
    $table->string('name');        // e.g., "Piece", "Box", "Bag", "Sheet"
    $table->string('abbreviation'); // e.g., "pc", "box", "bag", "sht"
    $table->timestamps();
});

// 3. categories
Schema::create('categories', function (Blueprint $table) {
    $table->id();
    $table->string('name');
    $table->foreignId('parent_id')->nullable()->constrained('categories')->nullOnDelete();
    $table->timestamps();
});

// 4. suppliers
Schema::create('suppliers', function (Blueprint $table) {
    $table->id();
    $table->string('name');
    $table->string('contact_person')->nullable();
    $table->string('phone')->nullable();
    $table->string('email')->nullable();
    $table->string('address')->nullable();
    $table->string('tin')->nullable();
    $table->integer('payment_terms_days')->default(30);
    $table->boolean('is_active')->default(true);
    $table->timestamps();
});

// 5. products
Schema::create('products', function (Blueprint $table) {
    $table->id();
    $table->string('sku')->unique();
    $table->string('barcode')->nullable()->index();
    $table->string('name');
    $table->text('description')->nullable();
    $table->foreignId('category_id')->nullable()->constrained()->nullOnDelete();
    $table->foreignId('base_uom_id')->constrained('units_of_measure');
    $table->decimal('cost_price', 12, 4)->default(0);
    $table->decimal('selling_price', 12, 4)->default(0);      // retail
    $table->decimal('contractor_price', 12, 4)->nullable();
    $table->decimal('wholesale_price', 12, 4)->nullable();
    $table->decimal('reorder_point', 12, 4)->default(0);
    $table->decimal('reorder_qty', 12, 4)->default(0);
    $table->boolean('is_vat_inclusive')->default(false);
    $table->boolean('track_serial')->default(false);
    $table->enum('status', ['active', 'inactive', 'discontinued'])->default('active');
    $table->timestamps();
    $table->softDeletes();
});

// 6. product_uom_conversions (alternate UOMs)
Schema::create('product_uom_conversions', function (Blueprint $table) {
    $table->id();
    $table->foreignId('product_id')->constrained()->cascadeOnDelete();
    $table->foreignId('uom_id')->constrained('units_of_measure');
    $table->decimal('conversion_factor', 12, 6); // 1 box = 100 pcs → factor = 100
    $table->decimal('selling_price', 12, 4)->nullable(); // optional override per UOM
    $table->string('barcode')->nullable();
    $table->timestamps();
});

// 7. product_suppliers
Schema::create('product_suppliers', function (Blueprint $table) {
    $table->id();
    $table->foreignId('product_id')->constrained()->cascadeOnDelete();
    $table->foreignId('supplier_id')->constrained()->cascadeOnDelete();
    $table->string('supplier_sku')->nullable();
    $table->decimal('supplier_price', 12, 4)->default(0);
    $table->integer('lead_time_days')->default(7);
    $table->boolean('is_preferred')->default(false);
    $table->timestamps();
});

// 8. inventory (stock levels per product per branch)
Schema::create('inventory', function (Blueprint $table) {
    $table->id();
    $table->foreignId('product_id')->constrained()->cascadeOnDelete();
    $table->foreignId('branch_id')->constrained()->cascadeOnDelete();
    $table->decimal('quantity_on_hand', 12, 4)->default(0);
    $table->decimal('quantity_committed', 12, 4)->default(0);
    $table->unique(['product_id', 'branch_id']);
    $table->timestamps();
});

// 9. stock_movements (ledger — NEVER UPDATE, only INSERT)
Schema::create('stock_movements', function (Blueprint $table) {
    $table->id();
    $table->foreignId('product_id')->constrained();
    $table->foreignId('branch_id')->constrained();
    $table->foreignId('user_id')->constrained();
    $table->enum('type', [
        'sale', 'return', 'purchase_receipt', 'adjustment',
        'transfer_out', 'transfer_in', 'opening'
    ]);
    $table->decimal('quantity', 12, 4);   // positive = in, negative = out
    $table->decimal('cost_price', 12, 4)->default(0);
    $table->string('reference_type')->nullable(); // e.g., "App\Models\Sale"
    $table->unsignedBigInteger('reference_id')->nullable();
    $table->text('notes')->nullable();
    $table->timestamp('moved_at');
    $table->timestamps();
    $table->index(['product_id', 'branch_id']);
});

// 10. customers
Schema::create('customers', function (Blueprint $table) {
    $table->id();
    $table->string('name');
    $table->string('business_name')->nullable();
    $table->string('tin')->nullable();
    $table->string('phone')->nullable();
    $table->string('email')->nullable();
    $table->text('address')->nullable();
    $table->enum('price_tier', ['retail', 'contractor', 'wholesale', 'vip'])->default('retail');
    $table->decimal('credit_limit', 12, 2)->default(0);
    $table->decimal('credit_balance', 12, 2)->default(0); // outstanding
    $table->boolean('is_active')->default(true);
    $table->timestamps();
    $table->softDeletes();
});

// 11. sales (transaction header)
Schema::create('sales', function (Blueprint $table) {
    $table->id();
    $table->string('or_number')->unique();
    $table->foreignId('branch_id')->constrained();
    $table->foreignId('user_id')->constrained();    // cashier
    $table->foreignId('customer_id')->nullable()->constrained()->nullOnDelete();
    $table->string('project_name')->nullable();
    $table->enum('status', ['draft', 'completed', 'voided', 'held'])->default('draft');
    $table->enum('transaction_type', ['sale', 'quotation', 'layaway'])->default('sale');
    $table->decimal('subtotal', 12, 2)->default(0);
    $table->decimal('discount_amount', 12, 2)->default(0);
    $table->decimal('tax_amount', 12, 2)->default(0);
    $table->decimal('total_amount', 12, 2)->default(0);
    $table->decimal('amount_tendered', 12, 2)->default(0);
    $table->decimal('change_amount', 12, 2)->default(0);
    $table->text('notes')->nullable();
    $table->timestamp('sold_at');
    $table->timestamps();
    $table->softDeletes();
});

// 12. sale_items
Schema::create('sale_items', function (Blueprint $table) {
    $table->id();
    $table->foreignId('sale_id')->constrained()->cascadeOnDelete();
    $table->foreignId('product_id')->constrained();
    $table->foreignId('uom_id')->constrained('units_of_measure');
    $table->decimal('quantity', 12, 4);
    $table->decimal('unit_price', 12, 4);
    $table->decimal('discount_percent', 5, 2)->default(0);
    $table->decimal('discount_amount', 12, 4)->default(0);
    $table->decimal('line_total', 12, 4);
    $table->decimal('cost_price', 12, 4)->default(0); // snapshot at time of sale
    $table->timestamps();
});

// 13. sale_payments
Schema::create('sale_payments', function (Blueprint $table) {
    $table->id();
    $table->foreignId('sale_id')->constrained()->cascadeOnDelete();
    $table->enum('method', ['cash', 'card', 'check', 'bank_transfer', 'store_credit', 'credit_line']);
    $table->decimal('amount', 12, 2);
    $table->string('reference')->nullable(); // check number, bank ref, etc.
    $table->timestamps();
});

// 14. purchase_orders
Schema::create('purchase_orders', function (Blueprint $table) {
    $table->id();
    $table->string('po_number')->unique();
    $table->foreignId('supplier_id')->constrained();
    $table->foreignId('branch_id')->constrained();
    $table->foreignId('created_by')->constrained('users');
    $table->foreignId('approved_by')->nullable()->constrained('users');
    $table->enum('status', ['draft','pending_approval','approved','partially_received','received','cancelled'])->default('draft');
    $table->date('expected_date')->nullable();
    $table->decimal('total_amount', 12, 2)->default(0);
    $table->text('notes')->nullable();
    $table->timestamp('approved_at')->nullable();
    $table->timestamps();
    $table->softDeletes();
});

// 15. purchase_order_items
Schema::create('purchase_order_items', function (Blueprint $table) {
    $table->id();
    $table->foreignId('purchase_order_id')->constrained()->cascadeOnDelete();
    $table->foreignId('product_id')->constrained();
    $table->foreignId('uom_id')->constrained('units_of_measure');
    $table->decimal('quantity_ordered', 12, 4);
    $table->decimal('quantity_received', 12, 4)->default(0);
    $table->decimal('unit_cost', 12, 4);
    $table->decimal('line_total', 12, 4);
    $table->timestamps();
});

// 16. cash_registers (shift sessions)
Schema::create('cash_registers', function (Blueprint $table) {
    $table->id();
    $table->foreignId('branch_id')->constrained();
    $table->foreignId('user_id')->constrained();
    $table->decimal('opening_float', 12, 2)->default(0);
    $table->decimal('closing_cash', 12, 2)->nullable();
    $table->decimal('expected_cash', 12, 2)->nullable();
    $table->decimal('discrepancy', 12, 2)->nullable();
    $table->timestamp('opened_at');
    $table->timestamp('closed_at')->nullable();
    $table->timestamps();
});
```

---

## PHASE 3 — Laravel Architecture

### 3.1 Models & Relationships

Each model should have full relationships. Key ones:

```php
// Product.php
public function category(): BelongsTo
public function baseUom(): BelongsTo
public function uomConversions(): HasMany
public function suppliers(): BelongsToMany (via product_suppliers)
public function inventory(): HasMany
public function stockMovements(): HasMany

// Sale.php
public function items(): HasMany
public function payments(): HasMany
public function customer(): BelongsTo
public function cashier(): BelongsTo ('user_id')

// Inventory.php — computed attributes
public function getAvailableQuantityAttribute()
{
    return $this->quantity_on_hand - $this->quantity_committed;
}
```

### 3.2 Services (Business Logic Layer)

Create `app/Services/` directory with:

```
SaleService.php         — createSale(), voidSale(), holdSale()
InventoryService.php    — deductStock(), receiveStock(), adjustStock(), transferStock()
PurchaseOrderService.php — createPO(), approvePO(), receivePO()
ReportService.php       — dailySales(), stockValuation(), reorderReport()
ReceiptService.php      — generatePDF(), formatForThermal()
```

### 3.3 Key Service Logic

```php
// InventoryService — ALWAYS use this pattern for stock changes
public function recordMovement(array $data): StockMovement
{
    return DB::transaction(function () use ($data) {
        $movement = StockMovement::create($data);
        
        // Update the inventory summary table
        Inventory::updateOrCreate(
            ['product_id' => $data['product_id'], 'branch_id' => $data['branch_id']],
            []
        )->increment('quantity_on_hand', $data['quantity']); // negative for deductions
        
        return $movement;
    });
}
```

### 3.4 Routes Structure

```php
// routes/web.php — grouped by module
Route::middleware(['auth', 'verified'])->group(function () {

    // POS
    Route::get('/pos', [PosController::class, 'index'])->name('pos.index');
    Route::post('/pos/sale', [PosController::class, 'store'])->name('pos.sale.store');
    Route::post('/pos/sale/{sale}/void', [PosController::class, 'void']);
    Route::get('/pos/products/search', [PosController::class, 'searchProducts']);

    // Inventory
    Route::resource('products', ProductController::class);
    Route::resource('categories', CategoryController::class);
    Route::get('inventory', [InventoryController::class, 'index']);
    Route::post('inventory/adjust', [InventoryController::class, 'adjust']);
    Route::post('inventory/transfer', [InventoryController::class, 'transfer']);

    // Purchase Orders
    Route::resource('purchase-orders', PurchaseOrderController::class);
    Route::post('purchase-orders/{po}/approve', [PurchaseOrderController::class, 'approve']);
    Route::post('purchase-orders/{po}/receive', [PurchaseOrderController::class, 'receive']);

    // Customers & Suppliers
    Route::resource('customers', CustomerController::class);
    Route::resource('suppliers', SupplierController::class);

    // Reports
    Route::prefix('reports')->name('reports.')->group(function () {
        Route::get('sales', [ReportController::class, 'sales']);
        Route::get('inventory', [ReportController::class, 'inventory']);
        Route::get('reorder', [ReportController::class, 'reorder']);
    });

    // Settings
    Route::prefix('settings')->group(function () {
        Route::resource('branches', BranchController::class);
        Route::resource('units-of-measure', UomController::class);
        Route::resource('users', UserController::class);
    });
});
```

---

## PHASE 4 — React/Inertia Frontend Structure

### 4.1 File Structure

```
resources/js/
├── Components/
│   ├── POS/
│   │   ├── ProductSearch.jsx       ← barcode + name search
│   │   ├── CartItem.jsx
│   │   ├── PaymentModal.jsx
│   │   └── ReceiptModal.jsx
│   ├── Inventory/
│   │   ├── StockBadge.jsx          ← color-coded stock indicator
│   │   └── MovementLog.jsx
│   ├── UI/
│   │   ├── DataTable.jsx
│   │   ├── Modal.jsx
│   │   ├── CurrencyInput.jsx
│   │   └── BarcodeInput.jsx
│   └── Layout/
│       ├── AppLayout.jsx
│       └── Sidebar.jsx
├── Pages/
│   ├── POS/
│   │   └── Index.jsx               ← main POS screen
│   ├── Products/
│   │   ├── Index.jsx
│   │   ├── Create.jsx
│   │   └── Edit.jsx
│   ├── Inventory/
│   │   ├── Index.jsx
│   │   └── Adjustments.jsx
│   ├── PurchaseOrders/
│   │   ├── Index.jsx
│   │   ├── Create.jsx
│   │   └── Receive.jsx
│   ├── Customers/Index.jsx
│   ├── Reports/
│   │   ├── Sales.jsx
│   │   └── Inventory.jsx
│   └── Dashboard.jsx
└── Layouts/
    └── AuthenticatedLayout.jsx
```

### 4.2 POS Page — Key State

```jsx
// Pages/POS/Index.jsx
const [cart, setCart] = useState([]);
const [customer, setCustomer] = useState(null);
const [discount, setDiscount] = useState({ type: 'percent', value: 0 });
const [payments, setPayments] = useState([]);
const [heldTransactions, setHeldTransactions] = useState([]);
const [searchQuery, setSearchQuery] = useState('');

// Product search — debounced Inertia call
const searchProducts = useDebouncedCallback((query) => {
    router.get('/pos/products/search', { q: query }, {
        preserveState: true,
        only: ['searchResults'],
    });
}, 200);

// Add to cart
const addToCart = (product, uom, qty = 1) => {
    setCart(prev => {
        const existing = prev.find(i => i.product_id === product.id && i.uom_id === uom.id);
        if (existing) {
            return prev.map(i => i === existing ? { ...i, qty: i.qty + qty } : i);
        }
        return [...prev, {
            product_id: product.id,
            name: product.name,
            uom_id: uom.id,
            uom_label: uom.abbreviation,
            unit_price: uom.selling_price ?? product.selling_price,
            qty,
            discount_percent: 0,
        }];
    });
};
```

### 4.3 Inertia Controller Pattern

```php
// PosController.php
public function index(): Response
{
    return Inertia::render('POS/Index', [
        'branch' => auth()->user()->branch,
        'cashRegister' => CashRegister::openForUser(auth()->id()),
    ]);
}

public function searchProducts(Request $request): Response
{
    $products = Product::with(['baseUom', 'uomConversions.uom'])
        ->where('status', 'active')
        ->where(function($q) use ($request) {
            $q->where('name', 'like', "%{$request->q}%")
              ->orWhere('sku', $request->q)
              ->orWhere('barcode', $request->q);
        })
        ->limit(20)
        ->get();

    return back()->with('searchResults', $products);
}

public function store(StoreSaleRequest $request): RedirectResponse
{
    $sale = $this->saleService->createSale($request->validated());
    
    return redirect()->back()->with([
        'success' => 'Sale completed.',
        'receipt' => $sale->load('items', 'payments', 'customer'),
    ]);
}
```

---

## PHASE 5 — Build Order (Step-by-Step)

Follow this sequence to always have something working:

```
Week 1 — Core Data
  ✅ Migrations (all tables above)
  ✅ Models + relationships
  ✅ Seeders (branches, UOMs, categories, 1 admin user)
  ✅ Spatie Roles: super_admin, manager, cashier, inventory_clerk, purchasing_officer
  ✅ AppLayout + Sidebar navigation

Week 2 — Products & Inventory
  ✅ Product CRUD (with UOM conversions)
  ✅ Category management
  ✅ Stock Movements ledger
  ✅ Inventory index (current stock per branch)
  ✅ Manual stock adjustment

Week 3 — POS Core
  ✅ POS screen layout (2-column: search/cart left, summary right)
  ✅ Product search (name + barcode)
  ✅ Cart management (add, remove, qty, line discount)
  ✅ Payment modal (cash only first)
  ✅ Receipt generation (PDF)
  ✅ Stock deduction on sale

Week 4 — POS Full Feature
  ✅ Multiple payment methods + split payment
  ✅ Customer lookup + attach to sale
  ✅ Hold/park transaction
  ✅ Void sale (with reason)
  ✅ Sales history + reprint receipt
  ✅ Cash register open/close + Z-Report

Week 5 — Purchase Orders
  ✅ Supplier CRUD
  ✅ PO creation
  ✅ PO approval workflow
  ✅ Receive goods against PO
  ✅ Stock auto-update on receipt

Week 6 — Customers + Reports
  ✅ Customer CRUD + price tier
  ✅ Credit line tracking
  ✅ Daily sales report
  ✅ Reorder report
  ✅ Stock valuation report
  ✅ Dashboard with KPIs

Week 7 — Polish
  ✅ Barcode label printing
  ✅ Low stock alerts
  ✅ User management + permissions
  ✅ Settings (OR number series, VAT config)
  ✅ Activity log viewer
```

---

## PHASE 6 — Printing

### PDF Receipts (dompdf)
```php
// In SaleController or ReceiptService
$pdf = PDF::loadView('receipts.sale', compact('sale'));
return $pdf->stream("OR-{$sale->or_number}.pdf");
```

### Thermal Printer (ESC/POS)
For USB thermal printers, use a small Node/Electron bridge OR print via browser `window.print()` with a `@media print` CSS stylesheet that hides everything except the receipt div at 80mm width.

```css
@media print {
    body * { visibility: hidden; }
    #receipt, #receipt * { visibility: visible; }
    #receipt { position: absolute; left: 0; top: 0; width: 80mm; }
}
```

---

## KEY LARAVEL HELPERS TO USE

```php
// Auto-generate OR numbers
'or_number' => $this->generateNumber('OR', Sale::class)

// Spatie Permission — gate checks
$this->authorize('create', Sale::class);
// or in blade/Inertia props:
'can' => [
    'void_sale' => auth()->user()->can('void sales'),
    'apply_discount' => auth()->user()->can('apply discounts'),
]

// Activity Log (Spatie)
activity()->on($sale)->log('Sale voided');

// Inertia shared data (AppServiceProvider or HandleInertiaRequests)
'auth' => [
    'user' => $request->user()?->only('id', 'name', 'email'),
    'roles' => $request->user()?->getRoleNames(),
    'permissions' => $request->user()?->getAllPermissions()->pluck('name'),
    'branch' => $request->user()?->branch,
],
```

---

## WHAT TO BUILD FIRST RIGHT NOW

1. `php artisan make:migration create_branches_table` → run all migrations in order
2. `php artisan db:seed` with a `DatabaseSeeder` that creates roles, permissions, 1 branch, 1 admin
3. Modify `HandleInertiaRequests` middleware to share auth + branch data
4. Build the `AppLayout` sidebar with all module links
5. Start with `Products` CRUD — it's the foundation everything else depends on

That's your launchpad. Want me to generate the actual migration files, seeders, or any specific controller/page next?
