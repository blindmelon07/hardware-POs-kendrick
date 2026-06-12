import { useForm } from '@inertiajs/react';
import { Plus, Trash2 } from 'lucide-react';
import type { FormEvent } from 'react';
import ProductController from '@/actions/App/Http/Controllers/ProductController';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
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
    CategoryOption,
    Product,
    ProductStatus,
    ProductUomConversion,
    UnitOfMeasure,
} from '@/types';

const NO_CATEGORY = 'none';

const STATUS_OPTIONS: { value: ProductStatus; label: string }[] = [
    { value: 'active', label: 'Active' },
    { value: 'inactive', label: 'Inactive' },
    { value: 'discontinued', label: 'Discontinued' },
];

type ProductFormData = {
    sku: string;
    barcode: string;
    name: string;
    description: string;
    category_id: string;
    base_uom_id: string;
    cost_price: string;
    selling_price: string;
    contractor_price: string;
    wholesale_price: string;
    reorder_point: string;
    reorder_qty: string;
    is_vat_inclusive: boolean;
    track_serial: boolean;
    status: ProductStatus;
    uom_conversions: ProductUomConversion[];
};

function emptyConversion(): ProductUomConversion {
    return {
        uom_id: '',
        conversion_factor: '',
        selling_price: '',
        barcode: '',
    };
}

export default function ProductForm({
    product,
    categories,
    unitsOfMeasure,
}: {
    product?: Product;
    categories: CategoryOption[];
    unitsOfMeasure: UnitOfMeasure[];
}) {
    const isEdit = Boolean(product);

    const { data, setData, post, put, processing, errors } =
        useForm<ProductFormData>({
            sku: product?.sku ?? '',
            barcode: product?.barcode ?? '',
            name: product?.name ?? '',
            description: product?.description ?? '',
            category_id: product?.category_id
                ? String(product.category_id)
                : NO_CATEGORY,
            base_uom_id: product?.base_uom_id
                ? String(product.base_uom_id)
                : '',
            cost_price: product?.cost_price ?? '0',
            selling_price: product?.selling_price ?? '0',
            contractor_price: product?.contractor_price ?? '',
            wholesale_price: product?.wholesale_price ?? '',
            reorder_point: product?.reorder_point ?? '0',
            reorder_qty: product?.reorder_qty ?? '0',
            is_vat_inclusive: product?.is_vat_inclusive ?? false,
            track_serial: product?.track_serial ?? false,
            status: product?.status ?? 'active',
            uom_conversions:
                product?.uomConversions?.map((conversion) => ({
                    id: conversion.id,
                    uom_id: String(conversion.uom_id),
                    conversion_factor: String(conversion.conversion_factor),
                    selling_price: conversion.selling_price ?? '',
                    barcode: conversion.barcode ?? '',
                })) ?? [],
        });

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const payload = {
            ...data,
            category_id:
                data.category_id === NO_CATEGORY ? null : data.category_id,
        };

        if (isEdit && product) {
            put(ProductController.update.url(product), {
                ...payload,
                preserveScroll: true,
            } as never);
        } else {
            post(ProductController.store.url(), {
                ...payload,
                preserveScroll: true,
            } as never);
        }
    }

    function updateConversion(
        index: number,
        field: keyof ProductUomConversion,
        value: string,
    ) {
        const conversions = [...data.uom_conversions];
        conversions[index] = { ...conversions[index], [field]: value };
        setData('uom_conversions', conversions);
    }

    function removeConversion(index: number) {
        setData(
            'uom_conversions',
            data.uom_conversions.filter((_, i) => i !== index),
        );
    }

    function addConversion() {
        setData('uom_conversions', [
            ...data.uom_conversions,
            emptyConversion(),
        ]);
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="font-display text-base font-semibold tracking-wide uppercase">
                        Basic Information
                    </CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4 sm:grid-cols-2">
                    <div className="grid gap-2">
                        <Label htmlFor="sku">SKU</Label>
                        <Input
                            id="sku"
                            value={data.sku}
                            onChange={(e) => setData('sku', e.target.value)}
                            required
                        />
                        <InputError message={errors.sku} />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="barcode">Barcode</Label>
                        <Input
                            id="barcode"
                            value={data.barcode}
                            onChange={(e) => setData('barcode', e.target.value)}
                        />
                        <InputError message={errors.barcode} />
                    </div>

                    <div className="grid gap-2 sm:col-span-2">
                        <Label htmlFor="name">Name</Label>
                        <Input
                            id="name"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            required
                        />
                        <InputError message={errors.name} />
                    </div>

                    <div className="grid gap-2 sm:col-span-2">
                        <Label htmlFor="description">Description</Label>
                        <Input
                            id="description"
                            value={data.description}
                            onChange={(e) =>
                                setData('description', e.target.value)
                            }
                        />
                        <InputError message={errors.description} />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="category_id">Category</Label>
                        <Select
                            value={data.category_id}
                            onValueChange={(value) =>
                                setData('category_id', value)
                            }
                        >
                            <SelectTrigger id="category_id" className="w-full">
                                <SelectValue placeholder="No category" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value={NO_CATEGORY}>
                                    No category
                                </SelectItem>
                                {categories.map((category) => (
                                    <SelectItem
                                        key={category.id}
                                        value={String(category.id)}
                                    >
                                        {category.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <InputError message={errors.category_id} />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="status">Status</Label>
                        <Select
                            value={data.status}
                            onValueChange={(value) =>
                                setData('status', value as ProductStatus)
                            }
                        >
                            <SelectTrigger id="status" className="w-full">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {STATUS_OPTIONS.map((option) => (
                                    <SelectItem
                                        key={option.value}
                                        value={option.value}
                                    >
                                        {option.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <InputError message={errors.status} />
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="font-display text-base font-semibold tracking-wide uppercase">
                        Unit &amp; Pricing
                    </CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4 sm:grid-cols-2">
                    <div className="grid gap-2">
                        <Label htmlFor="base_uom_id">
                            Base unit of measure
                        </Label>
                        <Select
                            value={data.base_uom_id}
                            onValueChange={(value) =>
                                setData('base_uom_id', value)
                            }
                        >
                            <SelectTrigger id="base_uom_id" className="w-full">
                                <SelectValue placeholder="Select a unit" />
                            </SelectTrigger>
                            <SelectContent>
                                {unitsOfMeasure.map((uom) => (
                                    <SelectItem
                                        key={uom.id}
                                        value={String(uom.id)}
                                    >
                                        {uom.name} ({uom.abbreviation})
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <InputError message={errors.base_uom_id} />
                    </div>

                    <div />

                    <div className="grid gap-2">
                        <Label htmlFor="cost_price">Cost price</Label>
                        <Input
                            id="cost_price"
                            type="number"
                            step="0.0001"
                            min={0}
                            value={data.cost_price}
                            onChange={(e) =>
                                setData('cost_price', e.target.value)
                            }
                            required
                        />
                        <InputError message={errors.cost_price} />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="selling_price">Selling price</Label>
                        <Input
                            id="selling_price"
                            type="number"
                            step="0.0001"
                            min={0}
                            value={data.selling_price}
                            onChange={(e) =>
                                setData('selling_price', e.target.value)
                            }
                            required
                        />
                        <InputError message={errors.selling_price} />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="contractor_price">
                            Contractor price
                        </Label>
                        <Input
                            id="contractor_price"
                            type="number"
                            step="0.0001"
                            min={0}
                            value={data.contractor_price}
                            onChange={(e) =>
                                setData('contractor_price', e.target.value)
                            }
                        />
                        <InputError message={errors.contractor_price} />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="wholesale_price">Wholesale price</Label>
                        <Input
                            id="wholesale_price"
                            type="number"
                            step="0.0001"
                            min={0}
                            value={data.wholesale_price}
                            onChange={(e) =>
                                setData('wholesale_price', e.target.value)
                            }
                        />
                        <InputError message={errors.wholesale_price} />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="reorder_point">Reorder point</Label>
                        <Input
                            id="reorder_point"
                            type="number"
                            step="0.0001"
                            min={0}
                            value={data.reorder_point}
                            onChange={(e) =>
                                setData('reorder_point', e.target.value)
                            }
                            required
                        />
                        <InputError message={errors.reorder_point} />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="reorder_qty">Reorder quantity</Label>
                        <Input
                            id="reorder_qty"
                            type="number"
                            step="0.0001"
                            min={0}
                            value={data.reorder_qty}
                            onChange={(e) =>
                                setData('reorder_qty', e.target.value)
                            }
                            required
                        />
                        <InputError message={errors.reorder_qty} />
                    </div>

                    <div className="flex items-center gap-2">
                        <Checkbox
                            id="is_vat_inclusive"
                            checked={data.is_vat_inclusive}
                            onCheckedChange={(checked) =>
                                setData('is_vat_inclusive', checked === true)
                            }
                        />
                        <Label htmlFor="is_vat_inclusive">VAT inclusive</Label>
                    </div>

                    <div className="flex items-center gap-2">
                        <Checkbox
                            id="track_serial"
                            checked={data.track_serial}
                            onCheckedChange={(checked) =>
                                setData('track_serial', checked === true)
                            }
                        />
                        <Label htmlFor="track_serial">
                            Track serial numbers
                        </Label>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="flex-row items-center justify-between">
                    <CardTitle className="font-display text-base font-semibold tracking-wide uppercase">
                        Unit of Measure Conversions
                    </CardTitle>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={addConversion}
                    >
                        <Plus className="size-4" />
                        Add conversion
                    </Button>
                </CardHeader>
                <CardContent className="space-y-4">
                    {data.uom_conversions.length === 0 ? (
                        <p className="text-sm text-muted-foreground">
                            No alternate units configured. Conversions let you
                            sell this product in larger units (e.g. a box of 12
                            pieces).
                        </p>
                    ) : (
                        data.uom_conversions.map((conversion, index) => (
                            <div
                                key={index}
                                className="grid gap-4 rounded-lg border p-4 sm:grid-cols-4"
                            >
                                <div className="grid gap-2">
                                    <Label>Unit</Label>
                                    <Select
                                        value={String(conversion.uom_id)}
                                        onValueChange={(value) =>
                                            updateConversion(
                                                index,
                                                'uom_id',
                                                value,
                                            )
                                        }
                                    >
                                        <SelectTrigger className="w-full">
                                            <SelectValue placeholder="Select a unit" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {unitsOfMeasure
                                                .filter(
                                                    (uom) =>
                                                        String(uom.id) !==
                                                        data.base_uom_id,
                                                )
                                                .map((uom) => (
                                                    <SelectItem
                                                        key={uom.id}
                                                        value={String(uom.id)}
                                                    >
                                                        {uom.name} (
                                                        {uom.abbreviation})
                                                    </SelectItem>
                                                ))}
                                        </SelectContent>
                                    </Select>
                                    <InputError
                                        message={
                                            errors[
                                                `uom_conversions.${index}.uom_id` as keyof typeof errors
                                            ]
                                        }
                                    />
                                </div>

                                <div className="grid gap-2">
                                    <Label>Conversion factor</Label>
                                    <Input
                                        type="number"
                                        step="0.000001"
                                        min={0}
                                        value={conversion.conversion_factor}
                                        onChange={(e) =>
                                            updateConversion(
                                                index,
                                                'conversion_factor',
                                                e.target.value,
                                            )
                                        }
                                    />
                                    <InputError
                                        message={
                                            errors[
                                                `uom_conversions.${index}.conversion_factor` as keyof typeof errors
                                            ]
                                        }
                                    />
                                </div>

                                <div className="grid gap-2">
                                    <Label>Selling price</Label>
                                    <Input
                                        type="number"
                                        step="0.0001"
                                        min={0}
                                        value={conversion.selling_price ?? ''}
                                        onChange={(e) =>
                                            updateConversion(
                                                index,
                                                'selling_price',
                                                e.target.value,
                                            )
                                        }
                                    />
                                    <InputError
                                        message={
                                            errors[
                                                `uom_conversions.${index}.selling_price` as keyof typeof errors
                                            ]
                                        }
                                    />
                                </div>

                                <div className="flex items-end gap-2">
                                    <div className="grid flex-1 gap-2">
                                        <Label>Barcode</Label>
                                        <Input
                                            value={conversion.barcode ?? ''}
                                            onChange={(e) =>
                                                updateConversion(
                                                    index,
                                                    'barcode',
                                                    e.target.value,
                                                )
                                            }
                                        />
                                    </div>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => removeConversion(index)}
                                    >
                                        <Trash2 className="size-4" />
                                        <span className="sr-only">Remove</span>
                                    </Button>
                                </div>
                            </div>
                        ))
                    )}
                </CardContent>
            </Card>

            <div className="flex justify-end gap-2">
                <Button type="submit" disabled={processing}>
                    {isEdit ? 'Save changes' : 'Create product'}
                </Button>
            </div>
        </form>
    );
}
