import { Form, Head, Link, usePage } from '@inertiajs/react';
import { Pencil, Plus, ShoppingBasket, Trash2, Truck } from 'lucide-react';
import PurchaseOrderController from '@/actions/App/Http/Controllers/PurchaseOrderController';
import Pagination from '@/components/pagination';
import DeletePurchaseOrderDialog from '@/components/purchase-orders/delete-purchase-order-dialog';
import ReceivePurchaseOrderDialog from '@/components/purchase-orders/receive-purchase-order-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { dashboard } from '@/routes';
import {
    create as purchaseOrdersCreate,
    edit as purchaseOrdersEdit,
    index as purchaseOrdersIndex,
} from '@/routes/purchase-orders';
import type {
    Auth,
    Paginated,
    PurchaseOrder,
    PurchaseOrderStatus,
} from '@/types';

type PageProps = {
    auth: Auth;
};

const STATUS_VARIANTS: Record<
    PurchaseOrderStatus,
    { label: string; className: string }
> = {
    draft: { label: 'Draft', className: '' },
    pending_approval: {
        label: 'Pending Approval',
        className: 'border-amber-500/40 text-amber-600',
    },
    approved: {
        label: 'Approved',
        className: 'border-primary/40 text-primary',
    },
    partially_received: {
        label: 'Partially Received',
        className: 'border-amber-500/40 text-amber-600',
    },
    received: {
        label: 'Received',
        className: 'border-emerald-500/40 text-emerald-600',
    },
    cancelled: { label: 'Cancelled', className: 'text-muted-foreground' },
};

export default function PurchaseOrdersIndex({
    purchaseOrders,
}: {
    purchaseOrders: Paginated<PurchaseOrder>;
}) {
    const { auth } = usePage<PageProps>().props;
    const can = (permission: string) => auth.permissions.includes(permission);

    return (
        <>
            <Head title="Purchase Orders" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div className="space-y-1">
                        <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
                            Purchase Orders
                        </p>
                        <h1 className="font-display text-2xl font-semibold tracking-tight uppercase">
                            Purchase Orders
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Create purchase orders, send them for approval, and
                            receive goods.
                        </p>
                    </div>
                    {can('create purchase orders') && (
                        <Button asChild>
                            <Link href={purchaseOrdersCreate()}>
                                <Plus className="size-4" />
                                New Purchase Order
                            </Link>
                        </Button>
                    )}
                </div>

                <Card>
                    <CardContent>
                        {purchaseOrders.data.length === 0 ? (
                            <div className="flex flex-col items-center gap-2 py-12 text-center">
                                <span className="flex size-12 items-center justify-center rounded-md bg-primary/10 text-primary">
                                    <Truck className="size-6" />
                                </span>
                                <p className="text-sm text-muted-foreground">
                                    No purchase orders yet. Create your first
                                    purchase order to get started.
                                </p>
                            </div>
                        ) : (
                            <div className="overflow-hidden rounded-lg border">
                                <table className="w-full text-sm">
                                    <thead className="bg-muted/50 text-xs font-semibold tracking-widest text-muted-foreground uppercase">
                                        <tr>
                                            <th className="px-4 py-2 text-left">
                                                PO Number
                                            </th>
                                            <th className="px-4 py-2 text-left">
                                                Supplier
                                            </th>
                                            <th className="hidden px-4 py-2 text-left sm:table-cell">
                                                Branch
                                            </th>
                                            <th className="px-4 py-2 text-right">
                                                Total
                                            </th>
                                            <th className="hidden px-4 py-2 text-left md:table-cell">
                                                Expected Date
                                            </th>
                                            <th className="px-4 py-2 text-right">
                                                Status
                                            </th>
                                            <th className="px-4 py-2 text-right">
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border">
                                        {purchaseOrders.data.map(
                                            (purchaseOrder) => (
                                                <tr key={purchaseOrder.id}>
                                                    <td className="px-4 py-2.5 font-mono text-xs font-medium">
                                                        {
                                                            purchaseOrder.po_number
                                                        }
                                                    </td>
                                                    <td className="px-4 py-2.5">
                                                        {purchaseOrder.supplier
                                                            ?.name ?? '—'}
                                                    </td>
                                                    <td className="hidden px-4 py-2.5 text-muted-foreground sm:table-cell">
                                                        {purchaseOrder.branch
                                                            ?.name ?? '—'}
                                                    </td>
                                                    <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                                                        {
                                                            purchaseOrder.total_amount
                                                        }
                                                    </td>
                                                    <td className="hidden px-4 py-2.5 text-muted-foreground md:table-cell">
                                                        {purchaseOrder.expected_date ??
                                                            '—'}
                                                    </td>
                                                    <td className="px-4 py-2.5 text-right">
                                                        <Badge
                                                            variant="outline"
                                                            className={
                                                                STATUS_VARIANTS[
                                                                    purchaseOrder
                                                                        .status
                                                                ].className
                                                            }
                                                        >
                                                            {
                                                                STATUS_VARIANTS[
                                                                    purchaseOrder
                                                                        .status
                                                                ].label
                                                            }
                                                        </Badge>
                                                    </td>
                                                    <td className="px-4 py-2.5 text-right">
                                                        <div className="flex justify-end gap-2">
                                                            {purchaseOrder.status ===
                                                                'draft' &&
                                                                can(
                                                                    'edit purchase orders',
                                                                ) && (
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="icon"
                                                                        asChild
                                                                    >
                                                                        <Link
                                                                            href={purchaseOrdersEdit(
                                                                                purchaseOrder,
                                                                            )}
                                                                        >
                                                                            <Pencil className="size-4" />
                                                                            <span className="sr-only">
                                                                                Edit
                                                                            </span>
                                                                        </Link>
                                                                    </Button>
                                                                )}
                                                            {(purchaseOrder.status ===
                                                                'draft' ||
                                                                purchaseOrder.status ===
                                                                    'pending_approval') &&
                                                                can(
                                                                    'approve purchase orders',
                                                                ) && (
                                                                    <Form
                                                                        {...PurchaseOrderController.approve.form(
                                                                            purchaseOrder,
                                                                        )}
                                                                        options={{
                                                                            preserveScroll: true,
                                                                        }}
                                                                    >
                                                                        {({
                                                                            processing,
                                                                        }) => (
                                                                            <Button
                                                                                variant="outline"
                                                                                size="sm"
                                                                                disabled={
                                                                                    processing
                                                                                }
                                                                                asChild
                                                                            >
                                                                                <button type="submit">
                                                                                    Approve
                                                                                </button>
                                                                            </Button>
                                                                        )}
                                                                    </Form>
                                                                )}
                                                            {(purchaseOrder.status ===
                                                                'approved' ||
                                                                purchaseOrder.status ===
                                                                    'partially_received') &&
                                                                can(
                                                                    'receive purchase orders',
                                                                ) && (
                                                                    <ReceivePurchaseOrderDialog
                                                                        purchaseOrder={
                                                                            purchaseOrder
                                                                        }
                                                                        trigger={
                                                                            <Button
                                                                                variant="outline"
                                                                                size="sm"
                                                                            >
                                                                                <ShoppingBasket className="size-4" />
                                                                                Receive
                                                                            </Button>
                                                                        }
                                                                    />
                                                                )}
                                                            {purchaseOrder.status ===
                                                                'draft' &&
                                                                can(
                                                                    'delete purchase orders',
                                                                ) && (
                                                                    <DeletePurchaseOrderDialog
                                                                        purchaseOrder={
                                                                            purchaseOrder
                                                                        }
                                                                        trigger={
                                                                            <Button
                                                                                variant="ghost"
                                                                                size="icon"
                                                                            >
                                                                                <Trash2 className="size-4" />
                                                                                <span className="sr-only">
                                                                                    Delete
                                                                                </span>
                                                                            </Button>
                                                                        }
                                                                    />
                                                                )}
                                                        </div>
                                                    </td>
                                                </tr>
                                            ),
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </CardContent>
                </Card>

                <Pagination paginated={purchaseOrders} />
            </div>
        </>
    );
}

PurchaseOrdersIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Purchase Orders', href: purchaseOrdersIndex() },
    ],
};
