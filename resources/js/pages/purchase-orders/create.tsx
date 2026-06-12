import { Head } from '@inertiajs/react';
import PurchaseOrderForm from '@/components/purchase-orders/purchase-order-form';
import { dashboard } from '@/routes';
import {
    create as purchaseOrdersCreate,
    index as purchaseOrdersIndex,
} from '@/routes/purchase-orders';
import type {
    BranchOption,
    ProductOption,
    SupplierOption,
    UnitOfMeasure,
} from '@/types';

export default function PurchaseOrdersCreate({
    suppliers,
    branches,
    products,
    unitsOfMeasure,
}: {
    suppliers: SupplierOption[];
    branches: BranchOption[];
    products: ProductOption[];
    unitsOfMeasure: UnitOfMeasure[];
}) {
    return (
        <>
            <Head title="New Purchase Order" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <div className="space-y-1">
                    <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
                        Purchase Orders
                    </p>
                    <h1 className="font-display text-2xl font-semibold tracking-tight uppercase">
                        New Purchase Order
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Create a draft purchase order for a supplier.
                    </p>
                </div>

                <PurchaseOrderForm
                    suppliers={suppliers}
                    branches={branches}
                    products={products}
                    unitsOfMeasure={unitsOfMeasure}
                />
            </div>
        </>
    );
}

PurchaseOrdersCreate.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Purchase Orders', href: purchaseOrdersIndex() },
        { title: 'New Purchase Order', href: purchaseOrdersCreate() },
    ],
};
