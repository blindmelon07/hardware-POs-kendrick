import { useForm } from '@inertiajs/react';
import { Plus, Trash2 } from 'lucide-react';
import type { FormEvent } from 'react';
import PurchaseOrderController from '@/actions/App/Http/Controllers/PurchaseOrderController';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import type {
    BranchOption,
    ProductOption,
    PurchaseOrder,
    PurchaseOrderItem,
    SupplierOption,
    UnitOfMeasure,
} from '@/types';

type PurchaseOrderFormData = {
    supplier_id: string;
    branch_id: string;
    expected_date: string;
    notes: string;
    items: PurchaseOrderItem[];
};

function emptyItem(): PurchaseOrderItem {
    return {
        product_id: '',
        uom_id: '',
        quantity_ordered: '',
        unit_cost: '',
    };
}

export default function PurchaseOrderForm({
    purchaseOrder,
    suppliers,
    branches,
    products,
    unitsOfMeasure,
}: {
    purchaseOrder?: PurchaseOrder;
    suppliers: SupplierOption[];
    branches: BranchOption[];
    products: ProductOption[];
    unitsOfMeasure: UnitOfMeasure[];
}) {
    const isEdit = Boolean(purchaseOrder);

    const { data, setData, post, put, processing, errors } =
        useForm<PurchaseOrderFormData>({
            supplier_id: purchaseOrder?.supplier_id
                ? String(purchaseOrder.supplier_id)
                : '',
            branch_id: purchaseOrder?.branch_id
                ? String(purchaseOrder.branch_id)
                : '',
            expected_date: purchaseOrder?.expected_date ?? '',
            notes: purchaseOrder?.notes ?? '',
            items: purchaseOrder?.items?.length
                ? purchaseOrder.items.map((item) => ({
                      id: item.id,
                      product_id: String(item.product_id),
                      uom_id: String(item.uom_id),
                      quantity_ordered: String(item.quantity_ordered),
                      unit_cost: String(item.unit_cost),
                  }))
                : [emptyItem()],
        });

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (isEdit && purchaseOrder) {
            put(PurchaseOrderController.update.url(purchaseOrder), {
                preserveScroll: true,
            });
        } else {
            post(PurchaseOrderController.store.url(), {
                preserveScroll: true,
            });
        }
    }

    function updateItem(
        index: number,
        field: keyof PurchaseOrderItem,
        value: string,
    ) {
        const items = [...data.items];
        items[index] = { ...items[index], [field]: value };
        setData('items', items);
    }

    function selectProduct(index: number, productId: string) {
        const product = products.find((p) => String(p.id) === productId);
        const items = [...data.items];
        items[index] = {
            ...items[index],
            product_id: productId,
            unit_cost:
                items[index].unit_cost ||
                (product?.cost_price ?? items[index].unit_cost),
            uom_id:
                items[index].uom_id ||
                (product?.base_uom_id
                    ? String(product.base_uom_id)
                    : items[index].uom_id),
        };
        setData('items', items);
    }

    function removeItem(index: number) {
        if (data.items.length === 1) {
            return;
        }

        setData(
            'items',
            data.items.filter((_, i) => i !== index),
        );
    }

    function addItem() {
        setData('items', [...data.items, emptyItem()]);
    }

    function lineTotal(item: PurchaseOrderItem): number {
        const quantity = Number(item.quantity_ordered) || 0;
        const cost = Number(item.unit_cost) || 0;

        return quantity * cost;
    }

    const total = data.items.reduce((sum, item) => sum + lineTotal(item), 0);

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="font-display text-base font-semibold tracking-wide uppercase">
                        Order Details
                    </CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4 sm:grid-cols-2">
                    <div className="grid gap-2">
                        <Label htmlFor="supplier_id">Supplier</Label>
                        <Select
                            value={data.supplier_id}
                            onValueChange={(value) =>
                                setData('supplier_id', value)
                            }
                        >
                            <SelectTrigger id="supplier_id" className="w-full">
                                <SelectValue placeholder="Select a supplier" />
                            </SelectTrigger>
                            <SelectContent>
                                {suppliers.map((supplier) => (
                                    <SelectItem
                                        key={supplier.id}
                                        value={String(supplier.id)}
                                    >
                                        {supplier.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <InputError message={errors.supplier_id} />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="branch_id">Branch</Label>
                        <Select
                            value={data.branch_id}
                            onValueChange={(value) =>
                                setData('branch_id', value)
                            }
                        >
                            <SelectTrigger id="branch_id" className="w-full">
                                <SelectValue placeholder="Select a branch" />
                            </SelectTrigger>
                            <SelectContent>
                                {branches.map((branch) => (
                                    <SelectItem
                                        key={branch.id}
                                        value={String(branch.id)}
                                    >
                                        {branch.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <InputError message={errors.branch_id} />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="expected_date">Expected date</Label>
                        <Input
                            id="expected_date"
                            type="date"
                            value={data.expected_date ?? ''}
                            onChange={(e) =>
                                setData('expected_date', e.target.value)
                            }
                        />
                        <InputError message={errors.expected_date} />
                    </div>

                    <div className="grid gap-2 sm:col-span-2">
                        <Label htmlFor="notes">Notes</Label>
                        <Input
                            id="notes"
                            value={data.notes ?? ''}
                            onChange={(e) => setData('notes', e.target.value)}
                        />
                        <InputError message={errors.notes} />
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="flex-row items-center justify-between">
                    <CardTitle className="font-display text-base font-semibold tracking-wide uppercase">
                        Items
                    </CardTitle>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={addItem}
                    >
                        <Plus className="size-4" />
                        Add item
                    </Button>
                </CardHeader>
                <CardContent className="space-y-4">
                    <InputError message={errors.items} />
                    {data.items.map((item, index) => (
                        <div
                            key={index}
                            className="grid gap-4 rounded-lg border p-4 sm:grid-cols-5"
                        >
                            <div className="grid gap-2 sm:col-span-2">
                                <Label>Product</Label>
                                <Select
                                    value={String(item.product_id)}
                                    onValueChange={(value) =>
                                        selectProduct(index, value)
                                    }
                                >
                                    <SelectTrigger className="w-full">
                                        <SelectValue placeholder="Select a product" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {products.map((product) => (
                                            <SelectItem
                                                key={product.id}
                                                value={String(product.id)}
                                            >
                                                {product.sku} — {product.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <InputError
                                    message={
                                        errors[
                                            `items.${index}.product_id` as keyof typeof errors
                                        ]
                                    }
                                />
                            </div>

                            <div className="grid gap-2">
                                <Label>Unit</Label>
                                <Select
                                    value={String(item.uom_id)}
                                    onValueChange={(value) =>
                                        updateItem(index, 'uom_id', value)
                                    }
                                >
                                    <SelectTrigger className="w-full">
                                        <SelectValue placeholder="Unit" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {unitsOfMeasure.map((uom) => (
                                            <SelectItem
                                                key={uom.id}
                                                value={String(uom.id)}
                                            >
                                                {uom.abbreviation}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <InputError
                                    message={
                                        errors[
                                            `items.${index}.uom_id` as keyof typeof errors
                                        ]
                                    }
                                />
                            </div>

                            <div className="grid gap-2">
                                <Label>Quantity</Label>
                                <Input
                                    type="number"
                                    step="0.0001"
                                    min={0}
                                    value={item.quantity_ordered}
                                    onChange={(e) =>
                                        updateItem(
                                            index,
                                            'quantity_ordered',
                                            e.target.value,
                                        )
                                    }
                                />
                                <InputError
                                    message={
                                        errors[
                                            `items.${index}.quantity_ordered` as keyof typeof errors
                                        ]
                                    }
                                />
                            </div>

                            <div className="flex items-end gap-2">
                                <div className="grid flex-1 gap-2">
                                    <Label>Unit cost</Label>
                                    <Input
                                        type="number"
                                        step="0.0001"
                                        min={0}
                                        value={item.unit_cost}
                                        onChange={(e) =>
                                            updateItem(
                                                index,
                                                'unit_cost',
                                                e.target.value,
                                            )
                                        }
                                    />
                                    <InputError
                                        message={
                                            errors[
                                                `items.${index}.unit_cost` as keyof typeof errors
                                            ]
                                        }
                                    />
                                </div>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => removeItem(index)}
                                    disabled={data.items.length === 1}
                                >
                                    <Trash2 className="size-4" />
                                    <span className="sr-only">Remove</span>
                                </Button>
                            </div>

                            <div className="text-sm text-muted-foreground sm:col-span-5">
                                Line total:{' '}
                                <span className="font-mono tabular-nums">
                                    {lineTotal(item).toFixed(2)}
                                </span>
                            </div>
                        </div>
                    ))}

                    <div className="flex justify-end text-sm font-semibold">
                        Total:{' '}
                        <span className="ml-2 font-mono tabular-nums">
                            {total.toFixed(2)}
                        </span>
                    </div>
                </CardContent>
            </Card>

            <div className="flex justify-end gap-2">
                <Button type="submit" disabled={processing}>
                    {isEdit ? 'Save changes' : 'Create purchase order'}
                </Button>
            </div>
        </form>
    );
}
