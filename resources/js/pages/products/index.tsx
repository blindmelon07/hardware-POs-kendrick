import { Head, Link, router, usePage } from '@inertiajs/react';
import { Package, Pencil, Plus, Trash2 } from 'lucide-react';
import Pagination from '@/components/pagination';
import DeleteProductDialog from '@/components/products/delete-product-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { dashboard } from '@/routes';
import {
    create as productsCreate,
    edit as productsEdit,
    index as productsIndex,
} from '@/routes/products';
import type {
    Auth,
    CategoryOption,
    Paginated,
    Product,
    ProductFilters,
    ProductStatus,
} from '@/types';

type PageProps = {
    auth: Auth;
};

const STATUS_VARIANTS: Record<
    ProductStatus,
    { label: string; className: string }
> = {
    active: { label: 'Active', className: 'border-primary/40 text-primary' },
    inactive: { label: 'Inactive', className: '' },
    discontinued: { label: 'Discontinued', className: '' },
};

const ALL_CATEGORIES = 'all';

export default function ProductsIndex({
    products,
    categories,
    filters,
}: {
    products: Paginated<Product>;
    categories: CategoryOption[];
    filters: ProductFilters;
}) {
    const { auth } = usePage<PageProps>().props;
    const can = (permission: string) => auth.permissions.includes(permission);

    function handleCategoryChange(value: string) {
        router.get(
            productsIndex().url,
            value === ALL_CATEGORIES ? {} : { category_id: value },
            { preserveState: true, preserveScroll: true },
        );
    }

    return (
        <>
            <Head title="Products" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div className="space-y-1">
                        <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
                            Products
                        </p>
                        <h1 className="font-display text-2xl font-semibold tracking-tight uppercase">
                            Products
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Manage your product catalog, pricing, and unit of
                            measure conversions.
                        </p>
                    </div>
                    {can('create products') && (
                        <Button asChild>
                            <Link href={productsCreate()}>
                                <Plus className="size-4" />
                                New Product
                            </Link>
                        </Button>
                    )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <Select
                        value={
                            filters.category_id?.toString() ?? ALL_CATEGORIES
                        }
                        onValueChange={handleCategoryChange}
                    >
                        <SelectTrigger className="w-56">
                            <SelectValue placeholder="Filter by category" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value={ALL_CATEGORIES}>
                                All Categories
                            </SelectItem>
                            {categories.map((category) => (
                                <SelectItem
                                    key={category.id}
                                    value={category.id.toString()}
                                >
                                    {category.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <Card>
                    <CardContent>
                        {products.data.length === 0 ? (
                            <div className="flex flex-col items-center gap-2 py-12 text-center">
                                <span className="flex size-12 items-center justify-center rounded-md bg-primary/10 text-primary">
                                    <Package className="size-6" />
                                </span>
                                <p className="text-sm text-muted-foreground">
                                    {filters.category_id !== null
                                        ? 'No products in this category.'
                                        : 'No products yet. Create your first product to get started.'}
                                </p>
                            </div>
                        ) : (
                            <div className="overflow-hidden rounded-lg border">
                                <table className="w-full text-sm">
                                    <thead className="bg-muted/50 text-xs font-semibold tracking-widest text-muted-foreground uppercase">
                                        <tr>
                                            <th className="px-4 py-2 text-left">
                                                SKU
                                            </th>
                                            <th className="px-4 py-2 text-left">
                                                Name
                                            </th>
                                            <th className="hidden px-4 py-2 text-left md:table-cell">
                                                Category
                                            </th>
                                            <th className="hidden px-4 py-2 text-left sm:table-cell">
                                                Base Unit
                                            </th>
                                            <th className="px-4 py-2 text-right">
                                                Cost
                                            </th>
                                            <th className="px-4 py-2 text-right">
                                                Selling Price
                                            </th>
                                            <th className="px-4 py-2 text-right">
                                                Status
                                            </th>
                                            <th className="px-4 py-2 text-right">
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border">
                                        {products.data.map((product) => (
                                            <tr key={product.id}>
                                                <td className="px-4 py-2.5 font-mono text-xs">
                                                    {product.sku}
                                                </td>
                                                <td className="px-4 py-2.5 font-medium">
                                                    {product.name}
                                                </td>
                                                <td className="hidden px-4 py-2.5 text-muted-foreground md:table-cell">
                                                    {product.category?.name ??
                                                        '—'}
                                                </td>
                                                <td className="hidden px-4 py-2.5 text-muted-foreground sm:table-cell">
                                                    {product.baseUom
                                                        ?.abbreviation ?? '—'}
                                                </td>
                                                <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                                                    {Number(
                                                        product.cost_price,
                                                    ).toFixed(2)}
                                                </td>
                                                <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                                                    {Number(
                                                        product.selling_price,
                                                    ).toFixed(2)}
                                                </td>
                                                <td className="px-4 py-2.5 text-right">
                                                    <Badge
                                                        variant="outline"
                                                        className={
                                                            STATUS_VARIANTS[
                                                                product.status
                                                            ].className
                                                        }
                                                    >
                                                        {
                                                            STATUS_VARIANTS[
                                                                product.status
                                                            ].label
                                                        }
                                                    </Badge>
                                                </td>
                                                <td className="px-4 py-2.5 text-right">
                                                    <div className="flex justify-end gap-2">
                                                        {can(
                                                            'edit products',
                                                        ) && (
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                asChild
                                                            >
                                                                <Link
                                                                    href={productsEdit(
                                                                        product,
                                                                    )}
                                                                >
                                                                    <Pencil className="size-4" />
                                                                    <span className="sr-only">
                                                                        Edit
                                                                    </span>
                                                                </Link>
                                                            </Button>
                                                        )}
                                                        {can(
                                                            'delete products',
                                                        ) && (
                                                            <DeleteProductDialog
                                                                product={
                                                                    product
                                                                }
                                                                trigger={
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="icon"
                                                                    >
                                                                        <Trash2 className="size-4" />
                                                                        <span className="sr-only">
                                                                            Delete
                                                                        </span>
                                                                    </Button>
                                                                }
                                                            />
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </CardContent>
                </Card>

                <Pagination paginated={products} />
            </div>
        </>
    );
}

ProductsIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Products', href: productsIndex() },
    ],
};
