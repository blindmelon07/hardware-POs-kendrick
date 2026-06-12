import { Head } from '@inertiajs/react';
import ProductForm from '@/components/products/product-form';
import { dashboard } from '@/routes';
import {
    create as productsCreate,
    index as productsIndex,
} from '@/routes/products';
import type { CategoryOption, UnitOfMeasure } from '@/types';

export default function ProductsCreate({
    categories,
    unitsOfMeasure,
}: {
    categories: CategoryOption[];
    unitsOfMeasure: UnitOfMeasure[];
}) {
    return (
        <>
            <Head title="New Product" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <div className="space-y-1">
                    <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
                        Products
                    </p>
                    <h1 className="font-display text-2xl font-semibold tracking-tight uppercase">
                        New Product
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Add a new product to your catalog.
                    </p>
                </div>

                <ProductForm
                    categories={categories}
                    unitsOfMeasure={unitsOfMeasure}
                />
            </div>
        </>
    );
}

ProductsCreate.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Products', href: productsIndex() },
        { title: 'New Product', href: productsCreate() },
    ],
};
