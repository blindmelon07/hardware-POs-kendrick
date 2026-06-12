import { Form } from '@inertiajs/react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import InventoryController from '@/actions/App/Http/Controllers/InventoryController';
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import type { BranchOption, ProductOption } from '@/types';

export default function AdjustStockDialog({
    trigger,
    products,
    branches,
    productId,
    branchId,
}: {
    trigger: ReactNode;
    products: ProductOption[];
    branches: BranchOption[];
    productId?: number;
    branchId?: number;
}) {
    const [open, setOpen] = useState(false);
    const [selectedProductId, setSelectedProductId] = useState<string>(
        productId ? String(productId) : '',
    );
    const [selectedBranchId, setSelectedBranchId] = useState<string>(
        branchId ? String(branchId) : '',
    );

    return (
        <Dialog
            open={open}
            onOpenChange={(value) => {
                setOpen(value);

                if (value) {
                    setSelectedProductId(productId ? String(productId) : '');
                    setSelectedBranchId(branchId ? String(branchId) : '');
                }
            }}
        >
            <DialogTrigger asChild>{trigger}</DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Adjust Stock</DialogTitle>
                    <DialogDescription>
                        Record a manual stock adjustment. Use a positive
                        quantity to add stock, or a negative quantity to remove
                        stock.
                    </DialogDescription>
                </DialogHeader>

                <Form
                    {...InventoryController.adjust.form()}
                    options={{ preserveScroll: true }}
                    onSuccess={() => setOpen(false)}
                    resetOnSuccess
                    className="space-y-4"
                >
                    {({ processing, errors }) => (
                        <>
                            <div className="grid gap-2">
                                <Label htmlFor="product_id">Product</Label>
                                <input
                                    type="hidden"
                                    name="product_id"
                                    value={selectedProductId}
                                />
                                <Select
                                    value={selectedProductId}
                                    onValueChange={setSelectedProductId}
                                >
                                    <SelectTrigger
                                        id="product_id"
                                        className="w-full"
                                    >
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
                                <InputError message={errors.product_id} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="branch_id">Branch</Label>
                                <input
                                    type="hidden"
                                    name="branch_id"
                                    value={selectedBranchId}
                                />
                                <Select
                                    value={selectedBranchId}
                                    onValueChange={setSelectedBranchId}
                                >
                                    <SelectTrigger
                                        id="branch_id"
                                        className="w-full"
                                    >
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
                                <Label htmlFor="quantity">
                                    Quantity adjustment
                                </Label>
                                <Input
                                    id="quantity"
                                    name="quantity"
                                    type="number"
                                    step="0.0001"
                                    required
                                    placeholder="e.g. 10 or -5"
                                />
                                <InputError message={errors.quantity} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="notes">Notes</Label>
                                <Input
                                    id="notes"
                                    name="notes"
                                    placeholder="Reason for adjustment"
                                />
                                <InputError message={errors.notes} />
                            </div>

                            <DialogFooter className="gap-2">
                                <DialogClose asChild>
                                    <Button variant="secondary">Cancel</Button>
                                </DialogClose>
                                <Button disabled={processing}>
                                    Save adjustment
                                </Button>
                            </DialogFooter>
                        </>
                    )}
                </Form>
            </DialogContent>
        </Dialog>
    );
}
