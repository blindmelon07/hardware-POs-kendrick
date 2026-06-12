export type CategoryOption = {
    id: number;
    name: string;
};

export type Category = {
    id: number;
    name: string;
    parent_id: number | null;
    parent: CategoryOption | null;
    products_count: number;
};

export type Supplier = {
    id: number;
    name: string;
    contact_person: string | null;
    phone: string | null;
    email: string | null;
    address: string | null;
    tin: string | null;
    payment_terms_days: number;
    is_active: boolean;
};

export type PriceTier = 'retail' | 'contractor' | 'wholesale' | 'vip';

export type Customer = {
    id: number;
    name: string;
    business_name: string | null;
    tin: string | null;
    phone: string | null;
    email: string | null;
    address: string | null;
    price_tier: PriceTier;
    credit_limit: string;
    credit_balance: string;
    is_active: boolean;
};

export type UnitOfMeasure = {
    id: number;
    name: string;
    abbreviation: string;
};

export type ProductStatus = 'active' | 'inactive' | 'discontinued';

export type ProductUomConversion = {
    id?: number;
    uom_id: number | string;
    conversion_factor: number | string;
    selling_price: number | string | null;
    barcode: string | null;
    uom?: UnitOfMeasure;
};

export type Product = {
    id: number;
    sku: string;
    barcode: string | null;
    name: string;
    description: string | null;
    category_id: number | null;
    base_uom_id: number;
    cost_price: string;
    selling_price: string;
    contractor_price: string | null;
    wholesale_price: string | null;
    reorder_point: string;
    reorder_qty: string;
    is_vat_inclusive: boolean;
    track_serial: boolean;
    status: ProductStatus;
    category?: CategoryOption | null;
    baseUom?: UnitOfMeasure;
    uomConversions?: ProductUomConversion[];
};

export type ProductFilters = {
    category_id: number | null;
};

export type ProductOption = {
    id: number;
    sku: string;
    name: string;
    cost_price?: string;
    base_uom_id?: number;
};

export type BranchOption = {
    id: number;
    name: string;
};

export type SupplierOption = {
    id: number;
    name: string;
};

export type InventoryItem = {
    id: number;
    product_id: number;
    branch_id: number;
    quantity_on_hand: string;
    quantity_committed: string;
    available_quantity: number;
    product: {
        id: number;
        sku: string;
        name: string;
        reorder_point: string;
    };
    branch: BranchOption;
};

export type PurchaseOrderStatus =
    | 'draft'
    | 'pending_approval'
    | 'approved'
    | 'partially_received'
    | 'received'
    | 'cancelled';

export type PurchaseOrderItem = {
    id?: number;
    product_id: number | string;
    uom_id: number | string;
    quantity_ordered: number | string;
    quantity_received?: string;
    unit_cost: number | string;
    line_total?: string;
    product?: ProductOption;
    uom?: UnitOfMeasure;
};

export type PurchaseOrder = {
    id: number;
    po_number: string;
    supplier_id: number;
    branch_id: number;
    status: PurchaseOrderStatus;
    expected_date: string | null;
    total_amount: string;
    notes: string | null;
    approved_at: string | null;
    supplier?: SupplierOption;
    branch?: BranchOption;
    items?: PurchaseOrderItem[];
};

export type PosProduct = Product & {
    available_quantity: number;
};

export type ReorderItem = {
    id: number;
    product_id: number;
    branch_id: number;
    quantity_on_hand: string;
    quantity_committed: string;
    available_quantity: number;
    product: {
        id: number;
        sku: string;
        name: string;
        reorder_point: string;
        reorder_qty: string;
    };
    branch: BranchOption;
};

export type SalesSummary = {
    count: number;
    gross_sales: number;
    discount_total: number;
    net_sales: number;
};

export type ReportSale = {
    id: number;
    or_number: string;
    sold_at: string;
    subtotal: string;
    discount_amount: string;
    total_amount: string;
    cashier: { id: number; name: string } | null;
    customer: { id: number; name: string } | null;
    branch: BranchOption | null;
};

export type ReportFilters = {
    from: string;
    to: string;
};

export type SaleItem = {
    id?: number;
    product_id: number;
    uom_id: number;
    quantity: string;
    unit_price: string;
    discount_percent: string;
    discount_amount: string;
    line_total: string;
    cost_price?: string;
    product?: ProductOption;
    uom?: UnitOfMeasure;
};

export type SalePaymentMethod =
    | 'cash'
    | 'card'
    | 'check'
    | 'bank_transfer'
    | 'store_credit'
    | 'credit_line';

export type SalePayment = {
    id?: number;
    method: SalePaymentMethod;
    amount: string;
    reference: string | null;
};

export type SaleStatus = 'draft' | 'completed' | 'voided' | 'held';

export type SaleTransactionType = 'sale' | 'quotation' | 'layaway';

export type Sale = {
    id: number;
    or_number: string;
    branch_id: number;
    user_id: number;
    customer_id: number | null;
    project_name: string | null;
    status: SaleStatus;
    transaction_type: SaleTransactionType;
    subtotal: string;
    discount_amount: string;
    tax_amount: string;
    total_amount: string;
    amount_tendered: string;
    change_amount: string;
    notes: string | null;
    sold_at: string;
    items?: SaleItem[];
    payments?: SalePayment[];
    customer?: Customer | null;
    branch?: BranchOption;
};
