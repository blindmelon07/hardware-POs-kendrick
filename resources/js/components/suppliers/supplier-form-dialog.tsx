import { Form } from '@inertiajs/react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import SupplierController from '@/actions/App/Http/Controllers/SupplierController';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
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
import type { Supplier } from '@/types';

export default function SupplierFormDialog({
    trigger,
    supplier,
}: {
    trigger: ReactNode;
    supplier?: Supplier;
}) {
    const [open, setOpen] = useState(false);
    const [isActive, setIsActive] = useState(supplier?.is_active ?? true);

    const isEdit = Boolean(supplier);

    return (
        <Dialog
            open={open}
            onOpenChange={(value) => {
                setOpen(value);

                if (value) {
                    setIsActive(supplier?.is_active ?? true);
                }
            }}
        >
            <DialogTrigger asChild>{trigger}</DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>
                        {isEdit ? 'Edit Supplier' : 'New Supplier'}
                    </DialogTitle>
                    <DialogDescription>
                        {isEdit
                            ? 'Update the supplier details.'
                            : 'Add a new supplier to your directory.'}
                    </DialogDescription>
                </DialogHeader>

                <Form
                    {...(isEdit
                        ? SupplierController.update.form(supplier!)
                        : SupplierController.store.form())}
                    options={{ preserveScroll: true }}
                    onSuccess={() => setOpen(false)}
                    resetOnSuccess
                    className="space-y-4"
                >
                    {({ processing, errors }) => (
                        <>
                            <div className="grid gap-2">
                                <Label htmlFor="name">Name</Label>
                                <Input
                                    id="name"
                                    name="name"
                                    required
                                    defaultValue={supplier?.name}
                                    placeholder="e.g. Stanley Supply Co."
                                />
                                <InputError message={errors.name} />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="contact_person">
                                        Contact person
                                    </Label>
                                    <Input
                                        id="contact_person"
                                        name="contact_person"
                                        defaultValue={
                                            supplier?.contact_person ?? ''
                                        }
                                    />
                                    <InputError
                                        message={errors.contact_person}
                                    />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="phone">Phone</Label>
                                    <Input
                                        id="phone"
                                        name="phone"
                                        defaultValue={supplier?.phone ?? ''}
                                    />
                                    <InputError message={errors.phone} />
                                </div>
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="email">Email</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    name="email"
                                    defaultValue={supplier?.email ?? ''}
                                />
                                <InputError message={errors.email} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="address">Address</Label>
                                <Input
                                    id="address"
                                    name="address"
                                    defaultValue={supplier?.address ?? ''}
                                />
                                <InputError message={errors.address} />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="tin">TIN</Label>
                                    <Input
                                        id="tin"
                                        name="tin"
                                        defaultValue={supplier?.tin ?? ''}
                                    />
                                    <InputError message={errors.tin} />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="payment_terms_days">
                                        Payment terms (days)
                                    </Label>
                                    <Input
                                        id="payment_terms_days"
                                        name="payment_terms_days"
                                        type="number"
                                        min={0}
                                        required
                                        defaultValue={
                                            supplier?.payment_terms_days ?? 30
                                        }
                                    />
                                    <InputError
                                        message={errors.payment_terms_days}
                                    />
                                </div>
                            </div>

                            <div className="flex items-center gap-2">
                                <input
                                    type="hidden"
                                    name="is_active"
                                    value={isActive ? '1' : '0'}
                                />
                                <Checkbox
                                    id="is_active"
                                    checked={isActive}
                                    onCheckedChange={(checked) =>
                                        setIsActive(checked === true)
                                    }
                                />
                                <Label htmlFor="is_active">Active</Label>
                                <InputError message={errors.is_active} />
                            </div>

                            <DialogFooter className="gap-2">
                                <DialogClose asChild>
                                    <Button variant="secondary">
                                        Cancel
                                    </Button>
                                </DialogClose>
                                <Button disabled={processing}>
                                    {isEdit ? 'Save changes' : 'Create supplier'}
                                </Button>
                            </DialogFooter>
                        </>
                    )}
                </Form>
            </DialogContent>
        </Dialog>
    );
}
