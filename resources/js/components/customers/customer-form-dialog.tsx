import { Form } from '@inertiajs/react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import CustomerController from '@/actions/App/Http/Controllers/CustomerController';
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import type { Customer, PriceTier } from '@/types';

const PRICE_TIERS: { value: PriceTier; label: string }[] = [
    { value: 'retail', label: 'Retail' },
    { value: 'contractor', label: 'Contractor' },
    { value: 'wholesale', label: 'Wholesale' },
    { value: 'vip', label: 'VIP' },
];

export default function CustomerFormDialog({
    trigger,
    customer,
}: {
    trigger: ReactNode;
    customer?: Customer;
}) {
    const [open, setOpen] = useState(false);
    const [isActive, setIsActive] = useState(customer?.is_active ?? true);
    const [priceTier, setPriceTier] = useState<string>(
        customer?.price_tier ?? 'retail',
    );

    const isEdit = Boolean(customer);

    return (
        <Dialog
            open={open}
            onOpenChange={(value) => {
                setOpen(value);

                if (value) {
                    setIsActive(customer?.is_active ?? true);
                    setPriceTier(customer?.price_tier ?? 'retail');
                }
            }}
        >
            <DialogTrigger asChild>{trigger}</DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>
                        {isEdit ? 'Edit Customer' : 'New Customer'}
                    </DialogTitle>
                    <DialogDescription>
                        {isEdit
                            ? 'Update the customer details.'
                            : 'Add a new customer to your directory.'}
                    </DialogDescription>
                </DialogHeader>

                <Form
                    {...(isEdit
                        ? CustomerController.update.form(customer!)
                        : CustomerController.store.form())}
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
                                    defaultValue={customer?.name}
                                    placeholder="e.g. Juan Dela Cruz"
                                />
                                <InputError message={errors.name} />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="business_name">
                                        Business name
                                    </Label>
                                    <Input
                                        id="business_name"
                                        name="business_name"
                                        defaultValue={
                                            customer?.business_name ?? ''
                                        }
                                    />
                                    <InputError
                                        message={errors.business_name}
                                    />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="phone">Phone</Label>
                                    <Input
                                        id="phone"
                                        name="phone"
                                        defaultValue={customer?.phone ?? ''}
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
                                    defaultValue={customer?.email ?? ''}
                                />
                                <InputError message={errors.email} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="address">Address</Label>
                                <Input
                                    id="address"
                                    name="address"
                                    defaultValue={customer?.address ?? ''}
                                />
                                <InputError message={errors.address} />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="tin">TIN</Label>
                                    <Input
                                        id="tin"
                                        name="tin"
                                        defaultValue={customer?.tin ?? ''}
                                    />
                                    <InputError message={errors.tin} />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="credit_limit">
                                        Credit limit
                                    </Label>
                                    <Input
                                        id="credit_limit"
                                        name="credit_limit"
                                        type="number"
                                        min={0}
                                        step="0.01"
                                        required
                                        defaultValue={
                                            customer?.credit_limit ?? 0
                                        }
                                    />
                                    <InputError message={errors.credit_limit} />
                                </div>
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="price_tier">Price tier</Label>
                                <input
                                    type="hidden"
                                    name="price_tier"
                                    value={priceTier}
                                />
                                <Select
                                    value={priceTier}
                                    onValueChange={setPriceTier}
                                >
                                    <SelectTrigger
                                        id="price_tier"
                                        className="w-full"
                                    >
                                        <SelectValue placeholder="Select a price tier" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {PRICE_TIERS.map((tier) => (
                                            <SelectItem
                                                key={tier.value}
                                                value={tier.value}
                                            >
                                                {tier.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <InputError message={errors.price_tier} />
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
                                    <Button variant="secondary">Cancel</Button>
                                </DialogClose>
                                <Button disabled={processing}>
                                    {isEdit
                                        ? 'Save changes'
                                        : 'Create customer'}
                                </Button>
                            </DialogFooter>
                        </>
                    )}
                </Form>
            </DialogContent>
        </Dialog>
    );
}
