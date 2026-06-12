import { Head } from '@inertiajs/react';
import ProductForm from '@/components/products/product-form';
import { dashboard } from '@/routes';
import {
    edit as productsEdit,
    index as productsIndex,
} from '@/routes/products';
import type { CategoryOption, Product, UnitOfMeasure } from '@/types';

export default function ProductsEdit({
    product,
    categories,
    unitsOfMeasure,
}: {
    product: Product;
    categories: CategoryOption[];
    unitsOfMeasure: UnitOfMeasure[];
}) {
    return (
        <>
            <Head title={`Edit ${product.name}`} />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <div className="space-y-1">
                    <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
                        Products
                    </p>
                    <h1 className="font-display text-2xl font-semibold tracking-tight uppercase">
                        Edit Product
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Update details, pricing, and unit conversions for{' '}
                        {product.name}.
                    </p>
                </div>

                <ProductForm
                    product={product}
                    categories={categories}
                    unitsOfMeasure={unitsOfMeasure}
                />
            </div>
        </>
    );
}

ProductsEdit.layout = (props: { product: Product }) => ({
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Products', href: productsIndex() },
        { title: props.product.name, href: productsEdit(props.product) },
    ],
});
