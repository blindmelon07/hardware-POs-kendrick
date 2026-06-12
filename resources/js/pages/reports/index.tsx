import { Head, router } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { useState } from 'react';
import Pagination from '@/components/pagination';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { dashboard } from '@/routes';
import { index as reportsIndex } from '@/routes/reports';
import type {
    Paginated,
    ReorderItem,
    ReportFilters,
    ReportSale,
    SalesSummary,
} from '@/types';

export default function ReportsIndex({
    filters,
    salesSummary,
    sales,
    reorderItems,
}: {
    filters: ReportFilters;
    salesSummary: SalesSummary;
    sales: Paginated<ReportSale>;
    reorderItems: ReorderItem[];
}) {
    const [from, setFrom] = useState(filters.from);
    const [to, setTo] = useState(filters.to);

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        router.get(
            reportsIndex().url,
            { from, to },
            { preserveState: true, preserveScroll: true },
        );
    }

    return (
        <>
            <Head title="Reports" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <div className="space-y-1">
                    <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
                        Reports
                    </p>
                    <h1 className="font-display text-2xl font-semibold tracking-tight uppercase">
                        Reports
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Sales performance and inventory reorder alerts.
                    </p>
                </div>

                <Card>
                    <CardContent>
                        <form
                            onSubmit={handleSubmit}
                            className="flex flex-wrap items-end gap-4"
                        >
                            <div className="grid gap-2">
                                <Label htmlFor="from">From</Label>
                                <Input
                                    id="from"
                                    type="date"
                                    value={from}
                                    onChange={(e) => setFrom(e.target.value)}
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="to">To</Label>
                                <Input
                                    id="to"
                                    type="date"
                                    value={to}
                                    onChange={(e) => setTo(e.target.value)}
                                />
                            </div>
                            <Button type="submit">Apply</Button>
                        </form>
                    </CardContent>
                </Card>

                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                    <Card>
                        <CardContent className="space-y-1 py-4">
                            <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
                                Transactions
                            </p>
                            <p className="font-mono text-2xl tabular-nums">
                                {salesSummary.count}
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="space-y-1 py-4">
                            <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
                                Gross Sales
                            </p>
                            <p className="font-mono text-2xl tabular-nums">
                                {salesSummary.gross_sales.toFixed(2)}
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="space-y-1 py-4">
                            <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
                                Discounts
                            </p>
                            <p className="font-mono text-2xl tabular-nums">
                                {salesSummary.discount_total.toFixed(2)}
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="space-y-1 py-4">
                            <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
                                Net Sales
                            </p>
                            <p className="font-mono text-2xl tabular-nums">
                                {salesSummary.net_sales.toFixed(2)}
                            </p>
                        </CardContent>
                    </Card>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle className="font-display text-base font-semibold tracking-wide uppercase">
                            Sales
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {sales.data.length === 0 ? (
                            <p className="py-6 text-center text-sm text-muted-foreground">
                                No completed sales in this date range.
                            </p>
                        ) : (
                            <div className="overflow-hidden rounded-lg border">
                                <table className="w-full text-sm">
                                    <thead className="bg-muted/50 text-xs font-semibold tracking-widest text-muted-foreground uppercase">
                                        <tr>
                                            <th className="px-4 py-2 text-left">
                                                OR Number
                                            </th>
                                            <th className="px-4 py-2 text-left">
                                                Date
                                            </th>
                                            <th className="hidden px-4 py-2 text-left sm:table-cell">
                                                Cashier
                                            </th>
                                            <th className="hidden px-4 py-2 text-left md:table-cell">
                                                Customer
                                            </th>
                                            <th className="hidden px-4 py-2 text-left md:table-cell">
                                                Branch
                                            </th>
                                            <th className="px-4 py-2 text-right">
                                                Total
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border">
                                        {sales.data.map((sale) => (
                                            <tr key={sale.id}>
                                                <td className="px-4 py-2.5 font-mono text-xs">
                                                    {sale.or_number}
                                                </td>
                                                <td className="px-4 py-2.5 text-muted-foreground">
                                                    {sale.sold_at}
                                                </td>
                                                <td className="hidden px-4 py-2.5 text-muted-foreground sm:table-cell">
                                                    {sale.cashier?.name ?? '—'}
                                                </td>
                                                <td className="hidden px-4 py-2.5 text-muted-foreground md:table-cell">
                                                    {sale.customer?.name ?? '—'}
                                                </td>
                                                <td className="hidden px-4 py-2.5 text-muted-foreground md:table-cell">
                                                    {sale.branch?.name ?? '—'}
                                                </td>
                                                <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                                                    {sale.total_amount}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </CardContent>
                </Card>

                <Pagination paginated={sales} />

                <Card>
                    <CardHeader>
                        <CardTitle className="font-display text-base font-semibold tracking-wide uppercase">
                            Reorder Alerts
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {reorderItems.length === 0 ? (
                            <p className="py-6 text-center text-sm text-muted-foreground">
                                All stock levels are above their reorder points.
                            </p>
                        ) : (
                            <div className="overflow-hidden rounded-lg border">
                                <table className="w-full text-sm">
                                    <thead className="bg-muted/50 text-xs font-semibold tracking-widest text-muted-foreground uppercase">
                                        <tr>
                                            <th className="px-4 py-2 text-left">
                                                Product
                                            </th>
                                            <th className="hidden px-4 py-2 text-left sm:table-cell">
                                                Branch
                                            </th>
                                            <th className="px-4 py-2 text-right">
                                                On Hand
                                            </th>
                                            <th className="px-4 py-2 text-right">
                                                Reorder Point
                                            </th>
                                            <th className="hidden px-4 py-2 text-right sm:table-cell">
                                                Reorder Qty
                                            </th>
                                            <th className="px-4 py-2 text-right">
                                                Status
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border">
                                        {reorderItems.map((item) => (
                                            <tr key={item.id}>
                                                <td className="px-4 py-2.5">
                                                    <div className="font-medium">
                                                        {item.product.name}
                                                    </div>
                                                    <div className="font-mono text-xs text-muted-foreground">
                                                        {item.product.sku}
                                                    </div>
                                                </td>
                                                <td className="hidden px-4 py-2.5 text-muted-foreground sm:table-cell">
                                                    {item.branch.name}
                                                </td>
                                                <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                                                    {item.quantity_on_hand}
                                                </td>
                                                <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                                                    {item.product.reorder_point}
                                                </td>
                                                <td className="hidden px-4 py-2.5 text-right font-mono tabular-nums sm:table-cell">
                                                    {item.product.reorder_qty}
                                                </td>
                                                <td className="px-4 py-2.5 text-right">
                                                    <Badge variant="destructive">
                                                        Reorder
                                                    </Badge>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

ReportsIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Reports', href: reportsIndex() },
    ],
};
