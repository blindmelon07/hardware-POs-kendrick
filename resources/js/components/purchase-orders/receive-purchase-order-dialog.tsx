import { useForm } from '@inertiajs/react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import PurchaseOrderController from '@/actions/App/Http/Controllers/PurchaseOrderController';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { PurchaseOrder } from '@/types';

type ReceiveFormData = {
    items: { purchase_order_item_id: number; quantity: string }[];
};

function remaining(item: NonNullable<PurchaseOrder['items']>[number]): number {
    const ordered = Number(item.quantity_ordered) || 0;
    const received = Number(item.quantity_received ?? 0) || 0;

    return Math.max(ordered - received, 0);
}

export default function ReceivePurchaseOrderDialog({
    trigger,
    purchaseOrder,
}: {
    trigger: ReactNode;
    purchaseOrder: PurchaseOrder;
}) {
    const [open, setOpen] = useState(false);
    const items = purchaseOrder.items ?? [];

    const { data, setData, post, processing, errors, reset } =
        useForm<ReceiveFormData>({
            items: items.map((item) => ({
                purchase_order_item_id: Number(item.id),
                quantity: String(remaining(item)),
            })),
        });

    function updateQuantity(index: number, value: string) {
        const next = [...data.items];
        next[index] = { ...next[index], quantity: value };
        setData('items', next);
    }

    function handleSubmit() {
        post(PurchaseOrderController.receive.url(purchaseOrder), {
            preserveScroll: true,
            onSuccess: () => {
                setOpen(false);
                reset();
            },
        });
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>{trigger}</DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Receive {purchaseOrder.po_number}</DialogTitle>
                    <DialogDescription>
                        Enter the quantity received for each line item. Stock
                        will be added to the destination branch.
                    </DialogDescription>
                </DialogHeader>

                <InputError message={errors.items} />

                <div className="space-y-3">
                    {items.map((item, index) => (
                        <div
                            key={item.id}
                            className="grid grid-cols-3 items-end gap-2 rounded-lg border p-3"
                        >
                            <div className="col-span-2 text-sm">
                                <p className="font-medium">
                                    {item.product?.sku} — {item.product?.name}
                                </p>
                                <p className="text-muted-foreground">
                                    Ordered: {item.quantity_ordered} · Received:{' '}
                                    {item.quantity_received ?? 0} · Remaining:{' '}
                                    {remaining(item)}
                                </p>
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor={`quantity-${item.id}`}>
                                    Receive now
                                </Label>
                                <Input
                                    id={`quantity-${item.id}`}
                                    type="number"
                                    step="0.0001"
                                    min={0}
                                    value={data.items[index]?.quantity ?? ''}
                                    onChange={(e) =>
                                        updateQuantity(index, e.target.value)
                                    }
                                />
                                <InputError
                                    message={
                                        errors[
                                            `items.${index}.quantity` as keyof typeof errors
                                        ]
                                    }
                                />
                            </div>
                        </div>
                    ))}
                </div>

                <DialogFooter className="gap-2">
                    <DialogClose asChild>
                        <Button variant="secondary">Cancel</Button>
                    </DialogClose>
                    <Button disabled={processing} onClick={handleSubmit}>
                        Receive stock
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
