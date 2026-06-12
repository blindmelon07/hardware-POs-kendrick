import { Head, usePage } from '@inertiajs/react';
import { Factory, Pencil, Plus, Trash2 } from 'lucide-react';
import Pagination from '@/components/pagination';
import DeleteSupplierDialog from '@/components/suppliers/delete-supplier-dialog';
import SupplierFormDialog from '@/components/suppliers/supplier-form-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { dashboard } from '@/routes';
import { index as suppliersIndex } from '@/routes/suppliers';
import type { Auth, Paginated, Supplier } from '@/types';

type PageProps = {
    auth: Auth;
};

export default function SuppliersIndex({
    suppliers,
}: {
    suppliers: Paginated<Supplier>;
}) {
    const { auth } = usePage<PageProps>().props;
    const can = (permission: string) => auth.permissions.includes(permission);

    return (
        <>
            <Head title="Suppliers" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div className="space-y-1">
                        <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
                            Purchasing
                        </p>
                        <h1 className="font-display text-2xl font-semibold tracking-tight uppercase">
                            Suppliers
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Manage suppliers and the products they provide.
                        </p>
                    </div>
                    {can('create suppliers') && (
                        <SupplierFormDialog
                            trigger={
                                <Button>
                                    <Plus className="size-4" />
                                    New Supplier
                                </Button>
                            }
                        />
                    )}
                </div>

                <Card>
                    <CardContent>
                        {suppliers.data.length === 0 ? (
                            <div className="flex flex-col items-center gap-2 py-12 text-center">
                                <span className="flex size-12 items-center justify-center rounded-md bg-primary/10 text-primary">
                                    <Factory className="size-6" />
                                </span>
                                <p className="text-sm text-muted-foreground">
                                    No suppliers yet. Add your first supplier to
                                    get started.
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
                                            <th className="hidden px-4 py-2 text-left sm:table-cell">
                                                Contact
                                            </th>
                                            <th className="hidden px-4 py-2 text-left md:table-cell">
                                                Phone
                                            </th>
                                            <th className="hidden px-4 py-2 text-left md:table-cell">
                                                Email
                                            </th>
                                            <th className="px-4 py-2 text-right">
                                                Terms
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
                                        {suppliers.data.map((supplier) => (
                                            <tr key={supplier.id}>
                                                <td className="px-4 py-2.5 font-medium">
                                                    {supplier.name}
                                                </td>
                                                <td className="hidden px-4 py-2.5 text-muted-foreground sm:table-cell">
                                                    {supplier.contact_person ??
                                                        '—'}
                                                </td>
                                                <td className="hidden px-4 py-2.5 text-muted-foreground md:table-cell">
                                                    {supplier.phone ?? '—'}
                                                </td>
                                                <td className="hidden px-4 py-2.5 text-muted-foreground md:table-cell">
                                                    {supplier.email ?? '—'}
                                                </td>
                                                <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                                                    {
                                                        supplier.payment_terms_days
                                                    }{' '}
                                                    days
                                                </td>
                                                <td className="px-4 py-2.5 text-right">
                                                    <Badge
                                                        variant={
                                                            supplier.is_active
                                                                ? 'outline'
                                                                : 'destructive'
                                                        }
                                                        className={
                                                            supplier.is_active
                                                                ? 'border-primary/40 text-primary'
                                                                : ''
                                                        }
                                                    >
                                                        {supplier.is_active
                                                            ? 'Active'
                                                            : 'Inactive'}
                                                    </Badge>
                                                </td>
                                                <td className="px-4 py-2.5 text-right">
                                                    <div className="flex justify-end gap-2">
                                                        {can(
                                                            'edit suppliers',
                                                        ) && (
                                                            <SupplierFormDialog
                                                                supplier={
                                                                    supplier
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
                                                            'delete suppliers',
                                                        ) && (
                                                            <DeleteSupplierDialog
                                                                supplier={
                                                                    supplier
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

                <Pagination paginated={suppliers} />
            </div>
        </>
    );
}

SuppliersIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Suppliers', href: suppliersIndex() },
    ],
};
