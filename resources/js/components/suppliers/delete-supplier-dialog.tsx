import { Form } from '@inertiajs/react';
import type { ReactNode } from 'react';
import SupplierController from '@/actions/App/Http/Controllers/SupplierController';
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
import type { Supplier } from '@/types';

export default function DeleteSupplierDialog({
    trigger,
    supplier,
}: {
    trigger: ReactNode;
    supplier: Supplier;
}) {
    return (
        <Dialog>
            <DialogTrigger asChild>{trigger}</DialogTrigger>
            <DialogContent>
                <DialogTitle>Delete supplier?</DialogTitle>
                <DialogDescription>
                    Are you sure you want to delete{' '}
                    <span className="font-medium">{supplier.name}</span>?
                    This cannot be undone.
                </DialogDescription>

                <Form
                    {...SupplierController.destroy.form(supplier)}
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
