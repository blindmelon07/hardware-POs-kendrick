import { Form } from '@inertiajs/react';
import type { ReactNode } from 'react';
import PurchaseOrderController from '@/actions/App/Http/Controllers/PurchaseOrderController';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import type { PurchaseOrder } from '@/types';

export default function DeletePurchaseOrderDialog({
    trigger,
    purchaseOrder,
}: {
    trigger: ReactNode;
    purchaseOrder: PurchaseOrder;
}) {
    return (
        <Dialog>
            <DialogTrigger asChild>{trigger}</DialogTrigger>
            <DialogContent>
                <DialogTitle>Delete purchase order?</DialogTitle>
                <DialogDescription>
                    Are you sure you want to delete{' '}
                    <span className="font-medium">
                        {purchaseOrder.po_number}
                    </span>
                    ? This cannot be undone.
                </DialogDescription>

                <Form
                    {...PurchaseOrderController.destroy.form(purchaseOrder)}
                    options={{ preserveScroll: true }}
                >
                    {({ processing }) => (
                        <DialogFooter className="gap-2">
                            <DialogClose asChild>
                                <Button variant="secondary">Cancel</Button>
                            </DialogClose>
                            <Button
                                variant="destructive"
                                disabled={processing}
                                asChild
                            >
                                <button type="submit">Delete</button>
                            </Button>
                        </DialogFooter>
                    )}
                </Form>
            </DialogContent>
        </Dialog>
    );
}
