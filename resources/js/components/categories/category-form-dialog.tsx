import { Form } from '@inertiajs/react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import CategoryController from '@/actions/App/Http/Controllers/CategoryController';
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
import type { Category, CategoryOption } from '@/types';

const NO_PARENT = 'none';

export default function CategoryFormDialog({
    trigger,
    category,
    parentOptions,
}: {
    trigger: ReactNode;
    category?: Category;
    parentOptions: CategoryOption[];
}) {
    const [open, setOpen] = useState(false);
    const [parentId, setParentId] = useState<string>(
        category?.parent_id ? String(category.parent_id) : NO_PARENT,
    );

    const isEdit = Boolean(category);
    const availableParents = parentOptions.filter(
        (option) => option.id !== category?.id,
    );

    return (
        <Dialog
            open={open}
            onOpenChange={(value) => {
                setOpen(value);

                if (value) {
                    setParentId(
                        category?.parent_id
                            ? String(category.parent_id)
                            : NO_PARENT,
                    );
                }
            }}
        >
            <DialogTrigger asChild>{trigger}</DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>
                        {isEdit ? 'Edit Category' : 'New Category'}
                    </DialogTitle>
                    <DialogDescription>
                        {isEdit
                            ? 'Update the category name or parent category.'
                            : 'Create a new category or subcategory.'}
                    </DialogDescription>
                </DialogHeader>

                <Form
                    {...(isEdit
                        ? CategoryController.update.form(category!)
                        : CategoryController.store.form())}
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
                                    defaultValue={category?.name}
                                    placeholder="e.g. Power Tools"
                                />
                                <InputError message={errors.name} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="parent_id">
                                    Parent category
                                </Label>
                                <input
                                    type="hidden"
                                    name="parent_id"
                                    value={
                                        parentId === NO_PARENT ? '' : parentId
                                    }
                                />
                                <Select
                                    value={parentId}
                                    onValueChange={setParentId}
                                >
                                    <SelectTrigger
                                        id="parent_id"
                                        className="w-full"
                                    >
                                        <SelectValue placeholder="No parent" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value={NO_PARENT}>
                                            No parent
                                        </SelectItem>
                                        {availableParents.map((option) => (
                                            <SelectItem
                                                key={option.id}
                                                value={String(option.id)}
                                            >
                                                {option.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <InputError message={errors.parent_id} />
                            </div>

                            <DialogFooter className="gap-2">
                                <DialogClose asChild>
                                    <Button variant="secondary">
                                        Cancel
                                    </Button>
                                </DialogClose>
                                <Button disabled={processing}>
                                    {isEdit ? 'Save changes' : 'Create category'}
                                </Button>
                            </DialogFooter>
                        </>
                    )}
                </Form>
            </DialogContent>
        </Dialog>
    );
}
