import { Head, usePage } from '@inertiajs/react';
import { Boxes, Plus, SlidersHorizontal } from 'lucide-react';
import AdjustStockDialog from '@/components/inventory/adjust-stock-dialog';
import Pagination from '@/components/pagination';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { dashboard } from '@/routes';
import { index as inventoryIndex } from '@/routes/inventory';
import type {
    Auth,
    BranchOption,
    InventoryItem,
    Paginated,
    ProductOption,
} from '@/types';

type PageProps = {
    auth: Auth;
};

export default function InventoryIndex({
    inventory,
    products,
    branches,
}: {
    inventory: Paginated<InventoryItem>;
    products: ProductOption[];
    branches: BranchOption[];
}) {
    const { auth } = usePage<PageProps>().props;
    const can = (permission: string) => auth.permissions.includes(permission);

    return (
        <>
            <Head title="Inventory" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div className="space-y-1">
                        <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
                            Inventory
                        </p>
                        <h1 className="font-display text-2xl font-semibold tracking-tight uppercase">
                            Inventory
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            View stock levels per branch and make manual
                            adjustments.
                        </p>
                    </div>
                    {can('adjust inventory') && (
                        <AdjustStockDialog
                            products={products}
                            branches={branches}
                            trigger={
                                <Button>
                                    <Plus className="size-4" />
                                    Adjust Stock
                                </Button>
                            }
                        />
                    )}
                </div>

                <Card>
                    <CardContent>
                        {inventory.data.length === 0 ? (
                            <div className="flex flex-col items-center gap-2 py-12 text-center">
                                <span className="flex size-12 items-center justify-center rounded-md bg-primary/10 text-primary">
                                    <Boxes className="size-6" />
                                </span>
                                <p className="text-sm text-muted-foreground">
                                    No inventory records yet. Adjust stock to
                                    get started.
                                </p>
                            </div>
                        ) : (
                            <div className="overflow-hidden rounded-lg border">
                                <table className="w-full text-sm">
                                    <thead className="bg-muted/50 text-xs font-semibold tracking-widest text-muted-foreground uppercase">
                                        <tr>
                                            <th className="px-4 py-2 text-left">
                                                Product
                                            </th>
                                            <th className="hidden px-4 py-2 text-left sm:table-cell">
                                                Branch
                                            </th>
                                            <th className="px-4 py-2 text-right">
                                                On Hand
                                            </th>
                                            <th className="hidden px-4 py-2 text-right sm:table-cell">
                                                Committed
                                            </th>
                                            <th className="px-4 py-2 text-right">
                                                Available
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
                                        {inventory.data.map((item) => {
                                            const reorderPoint = Number(
                                                item.product.reorder_point,
                                            );
                                            const isLow =
                                                item.available_quantity <=
                                                reorderPoint;

                                            return (
                                                <tr key={item.id}>
                                                    <td className="px-4 py-2.5">
                                                        <div className="font-medium">
                                                            {item.product.name}
                                                        </div>
                                                        <div className="font-mono text-xs text-muted-foreground">
                                                            {item.product.sku}
                                                        </div>
                                                    </td>
                                                    <td className="hidden px-4 py-2.5 text-muted-foreground sm:table-cell">
                                                        {item.branch.name}
                                                    </td>
                                                    <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                                                        {item.quantity_on_hand}
                                                    </td>
                                                    <td className="hidden px-4 py-2.5 text-right font-mono tabular-nums sm:table-cell">
                                                        {
                                                            item.quantity_committed
                                                        }
                                                    </td>
                                                    <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                                                        {
                                                            item.available_quantity
                                                        }
                                                    </td>
                                                    <td className="px-4 py-2.5 text-right">
                                                        <Badge
                                                            variant={
                                                                isLow
                                                                    ? 'destructive'
                                                                    : 'outline'
                                                            }
                                                            className={
                                                                isLow
                                                                    ? ''
                                                                    : 'border-primary/40 text-primary'
                                                            }
                                                        >
                                                            {isLow
                                                                ? 'Low stock'
                                                                : 'In stock'}
                                                        </Badge>
                                                    </td>
                                                    <td className="px-4 py-2.5 text-right">
                                                        {can(
                                                            'adjust inventory',
                                                        ) && (
                                                            <AdjustStockDialog
                                                                products={
                                                                    products
                                                                }
                                                                branches={
                                                                    branches
                                                                }
                                                                productId={
                                                                    item.product_id
                                                                }
                                                                branchId={
                                                                    item.branch_id
                                                                }
                                                                trigger={
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="icon"
                                                                    >
                                                                        <SlidersHorizontal className="size-4" />
                                                                        <span className="sr-only">
                                                                            Adjust
                                                                        </span>
                                                                    </Button>
                                                                }
                                                            />
                                                        )}
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </CardContent>
                </Card>

                <Pagination paginated={inventory} />
            </div>
        </>
    );
}

InventoryIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Inventory', href: inventoryIndex() },
    ],
};
