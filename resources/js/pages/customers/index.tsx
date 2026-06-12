import { Head, usePage } from '@inertiajs/react';
import { Pencil, Plus, Trash2, Users } from 'lucide-react';
import CustomerFormDialog from '@/components/customers/customer-form-dialog';
import DeleteCustomerDialog from '@/components/customers/delete-customer-dialog';
import Pagination from '@/components/pagination';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { dashboard } from '@/routes';
import { index as customersIndex } from '@/routes/customers';
import type { Auth, Customer, Paginated, PriceTier } from '@/types';

type PageProps = {
    auth: Auth;
};

const PRICE_TIER_LABELS: Record<PriceTier, string> = {
    retail: 'Retail',
    contractor: 'Contractor',
    wholesale: 'Wholesale',
    vip: 'VIP',
};

export default function CustomersIndex({
    customers,
}: {
    customers: Paginated<Customer>;
}) {
    const { auth } = usePage<PageProps>().props;
    const can = (permission: string) => auth.permissions.includes(permission);

    return (
        <>
            <Head title="Customers" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div className="space-y-1">
                        <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
                            Sales
                        </p>
                        <h1 className="font-display text-2xl font-semibold tracking-tight uppercase">
                            Customers
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Manage customer accounts, pricing tiers, and credit
                            balances.
                        </p>
                    </div>
                    {can('create customers') && (
                        <CustomerFormDialog
                            trigger={
                                <Button>
                                    <Plus className="size-4" />
                                    New Customer
                                </Button>
                            }
                        />
                    )}
                </div>

                <Card>
                    <CardContent>
                        {customers.data.length === 0 ? (
                            <div className="flex flex-col items-center gap-2 py-12 text-center">
                                <span className="flex size-12 items-center justify-center rounded-md bg-primary/10 text-primary">
                                    <Users className="size-6" />
                                </span>
                                <p className="text-sm text-muted-foreground">
                                    No customers yet. Add your first customer to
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
                                                Business
                                            </th>
                                            <th className="hidden px-4 py-2 text-left md:table-cell">
                                                Contact
                                            </th>
                                            <th className="px-4 py-2 text-right">
                                                Price Tier
                                            </th>
                                            <th className="px-4 py-2 text-right">
                                                Credit Limit
                                            </th>
                                            <th className="px-4 py-2 text-right">
                                                Balance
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
                                        {customers.data.map((customer) => (
                                            <tr key={customer.id}>
                                                <td className="px-4 py-2.5 font-medium">
                                                    {customer.name}
                                                </td>
                                                <td className="hidden px-4 py-2.5 text-muted-foreground sm:table-cell">
                                                    {customer.business_name ??
                                                        '—'}
                                                </td>
                                                <td className="hidden px-4 py-2.5 text-muted-foreground md:table-cell">
                                                    {customer.phone ??
                                                        customer.email ??
                                                        '—'}
                                                </td>
                                                <td className="px-4 py-2.5 text-right">
                                                    <Badge
                                                        variant="outline"
                                                        className="border-primary/40 text-primary"
                                                    >
                                                        {
                                                            PRICE_TIER_LABELS[
                                                                customer
                                                                    .price_tier
                                                            ]
                                                        }
                                                    </Badge>
                                                </td>
                                                <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                                                    {customer.credit_limit}
                                                </td>
                                                <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                                                    {customer.credit_balance}
                                                </td>
                                                <td className="px-4 py-2.5 text-right">
                                                    <Badge
                                                        variant={
                                                            customer.is_active
                                                                ? 'outline'
                                                                : 'destructive'
                                                        }
                                                        className={
                                                            customer.is_active
                                                                ? 'border-primary/40 text-primary'
                                                                : ''
                                                        }
                                                    >
                                                        {customer.is_active
                                                            ? 'Active'
                                                            : 'Inactive'}
                                                    </Badge>
                                                </td>
                                                <td className="px-4 py-2.5 text-right">
                                                    <div className="flex justify-end gap-2">
                                                        {can(
                                                            'edit customers',
                                                        ) && (
                                                            <CustomerFormDialog
                                                                customer={
                                                                    customer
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
                                                            'delete customers',
                                                        ) && (
                                                            <DeleteCustomerDialog
                                                                customer={
                                                                    customer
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

                <Pagination paginated={customers} />
            </div>
        </>
    );
}

CustomersIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Customers', href: customersIndex() },
    ],
};
