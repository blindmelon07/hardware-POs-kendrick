import { Head } from '@inertiajs/react';
import PurchaseOrderForm from '@/components/purchase-orders/purchase-order-form';
import { dashboard } from '@/routes';
import {
    edit as purchaseOrdersEdit,
    index as purchaseOrdersIndex,
} from '@/routes/purchase-orders';
import type {
    BranchOption,
    ProductOption,
    PurchaseOrder,
    SupplierOption,
    UnitOfMeasure,
} from '@/types';

export default function PurchaseOrdersEdit({
    purchaseOrder,
    suppliers,
    branches,
    products,
    unitsOfMeasure,
}: {
    purchaseOrder: PurchaseOrder;
    suppliers: SupplierOption[];
    branches: BranchOption[];
    products: ProductOption[];
    unitsOfMeasure: UnitOfMeasure[];
}) {
    return (
        <>
            <Head title={`Edit ${purchaseOrder.po_number}`} />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <div className="space-y-1">
                    <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
                        Purchase Orders
                    </p>
                    <h1 className="font-display text-2xl font-semibold tracking-tight uppercase">
                        Edit Purchase Order
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Update {purchaseOrder.po_number} while it is still a
                        draft.
                    </p>
                </div>

                <PurchaseOrderForm
                    purchaseOrder={purchaseOrder}
                    suppliers={suppliers}
                    branches={branches}
                    products={products}
                    unitsOfMeasure={unitsOfMeasure}
                />
            </div>
        </>
    );
}

PurchaseOrdersEdit.layout = (props: { purchaseOrder: PurchaseOrder }) => ({
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Purchase Orders', href: purchaseOrdersIndex() },
        {
            title: props.purchaseOrder.po_number,
            href: purchaseOrdersEdit(props.purchaseOrder),
        },
    ],
});
