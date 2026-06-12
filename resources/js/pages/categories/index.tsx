import { Head, usePage } from '@inertiajs/react';
import { Pencil, Plus, Tags, Trash2 } from 'lucide-react';
import CategoryFormDialog from '@/components/categories/category-form-dialog';
import DeleteCategoryDialog from '@/components/categories/delete-category-dialog';
import Pagination from '@/components/pagination';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { dashboard } from '@/routes';
import { index as categoriesIndex } from '@/routes/categories';
import type { Auth, Category, CategoryOption, Paginated } from '@/types';

type PageProps = {
    auth: Auth;
};

export default function CategoriesIndex({
    categories,
    parentOptions,
}: {
    categories: Paginated<Category>;
    parentOptions: CategoryOption[];
}) {
    const { auth } = usePage<PageProps>().props;
    const can = (permission: string) => auth.permissions.includes(permission);

    return (
        <>
            <Head title="Categories" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div className="space-y-1">
                        <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
                            Products
                        </p>
                        <h1 className="font-display text-2xl font-semibold tracking-tight uppercase">
                            Categories
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Organize products into categories and subcategories.
                        </p>
                    </div>
                    {can('create categories') && (
                        <CategoryFormDialog
                            parentOptions={parentOptions}
                            trigger={
                                <Button>
                                    <Plus className="size-4" />
                                    New Category
                                </Button>
                            }
                        />
                    )}
                </div>

                <Card>
                    <CardContent>
                        {categories.data.length === 0 ? (
                            <div className="flex flex-col items-center gap-2 py-12 text-center">
                                <span className="flex size-12 items-center justify-center rounded-md bg-primary/10 text-primary">
                                    <Tags className="size-6" />
                                </span>
                                <p className="text-sm text-muted-foreground">
                                    No categories yet. Create your first
                                    category to get started.
                                </p>
                            </div>
                        ) : (
                            <div className="overflow-hidden rounded-lg border">
                                <table className="w-full text-sm">
                                    <thead className="bg-muted/50 text-xs font-semibold tracking-widest text-muted-foreground uppercase">
                                        <tr>
                                            <th className="px-4 py-2 text-left">
                                                Name
                                            </th>
                                            <th className="px-4 py-2 text-left">
                                                Parent
                                            </th>
                                            <th className="px-4 py-2 text-right">
                                                Products
                                            </th>
                                            <th className="px-4 py-2 text-right">
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border">
                                        {categories.data.map((category) => (
                                            <tr key={category.id}>
                                                <td className="px-4 py-2.5 font-medium">
                                                    {category.name}
                                                </td>
                                                <td className="px-4 py-2.5 text-muted-foreground">
                                                    {category.parent?.name ??
                                                        '—'}
                                                </td>
                                                <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                                                    {category.products_count}
                                                </td>
                                                <td className="px-4 py-2.5 text-right">
                                                    <div className="flex justify-end gap-2">
                                                        {can(
                                                            'edit categories',
                                                        ) && (
                                                            <CategoryFormDialog
                                                                category={
                                                                    category
                                                                }
                                                                parentOptions={
                                                                    parentOptions
                                                                }
                                                                trigger={
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="icon"
                                                                    >
                                                                        <Pencil className="size-4" />
                                                                        <span className="sr-only">
                                                                            Edit
                                                                        </span>
                                                                    </Button>
                                                                }
                                                            />
                                                        )}
                                                        {can(
                                                            'delete categories',
                                                        ) && (
                                                            <DeleteCategoryDialog
                                                                category={
                                                                    category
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

                <Pagination paginated={categories} />
            </div>
        </>
    );
}

CategoriesIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Categories', href: categoriesIndex() },
    ],
};
