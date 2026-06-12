import { Head, usePage } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowDownRight,
    ArrowUpRight,
    Boxes,
    ClipboardList,
    Package,
    Plus,
    Receipt,
    Truck,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { dashboard } from '@/routes';
import type { Auth } from '@/types';

type PageProps = {
    auth: Auth;
};

const stats = [
    {
        label: 'Inventory Value',
        value: '$284,560',
        change: '+4.2% vs last week',
        trend: 'up' as const,
        icon: Boxes,
    },
    {
        label: "Today's Sales",
        value: '$4,230',
        change: '+12.8% vs avg',
        trend: 'up' as const,
        icon: Receipt,
    },
    {
        label: 'Low Stock Items',
        value: '18',
        change: '+5 this week',
        trend: 'down' as const,
        icon: AlertTriangle,
    },
    {
        label: 'Open Purchase Orders',
        value: '7',
        change: '2 overdue',
        trend: 'down' as const,
        icon: Truck,
    },
];

const lowStockItems = [
    {
        sku: 'HW-1042',
        name: '1/2" Galvanized Pipe Fitting',
        category: 'Plumbing',
        onHand: 6,
        reorder: 20,
        status: 'critical' as const,
    },
    {
        sku: 'HW-2207',
        name: 'Cordless Drill 18V Battery',
        category: 'Power Tools',
        onHand: 3,
        reorder: 10,
        status: 'critical' as const,
    },
    {
        sku: 'HW-3081',
        name: 'Deck Screws 1-5/8" (Box of 100)',
        category: 'Fasteners',
        onHand: 14,
        reorder: 25,
        status: 'low' as const,
    },
    {
        sku: 'HW-4456',
        name: 'Interior Latex Paint - Eggshell White',
        category: 'Paint',
        onHand: 9,
        reorder: 15,
        status: 'low' as const,
    },
    {
        sku: 'HW-5120',
        name: 'Bypass Door Hinge, 3.5"',
        category: 'Hardware',
        onHand: 2,
        reorder: 30,
        status: 'critical' as const,
    },
];

const weeklySales = [
    { day: 'Mon', value: 62 },
    { day: 'Tue', value: 78 },
    { day: 'Wed', value: 55 },
    { day: 'Thu', value: 91 },
    { day: 'Fri', value: 100 },
    { day: 'Sat', value: 84 },
    { day: 'Sun', value: 40 },
];

const recentActivity = [
    {
        icon: Receipt,
        text: 'Order #10453 — 24x Deck Screws (1-5/8")',
        time: '5 min ago',
        meta: '$58.00',
    },
    {
        icon: Truck,
        text: 'Received PO #884 from Stanley Supply Co.',
        time: '32 min ago',
        meta: '120 units',
    },
    {
        icon: ClipboardList,
        text: 'Cycle count completed — Aisle 7, Fasteners',
        time: '1 hr ago',
        meta: '3 adjustments',
    },
    {
        icon: Package,
        text: 'New SKU added — Bypass Door Hinge, 3.5"',
        time: '2 hr ago',
        meta: 'HW-5120',
    },
];

export default function Dashboard() {
    const { auth } = usePage<PageProps>().props;
    const firstName = auth.user.name.split(' ')[0];

    return (
        <>
            <Head title="Dashboard" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div className="space-y-1">
                        <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
                            {new Date().toLocaleDateString(undefined, {
                                weekday: 'long',
                                month: 'long',
                                day: 'numeric',
                            })}
                        </p>
                        <h1 className="font-display text-3xl font-semibold tracking-tight uppercase">
                            Welcome back, {firstName}
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Here&apos;s what&apos;s happening on the floor
                            today.
                        </p>
                    </div>
                    <Button className="font-display text-sm font-semibold tracking-widest uppercase">
                        <Plus className="size-4" />
                        New Purchase Order
                    </Button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {stats.map((stat) => (
                        <Card key={stat.label}>
                            <CardHeader className="flex-row items-center justify-between pb-2">
                                <CardDescription className="text-xs font-semibold tracking-widest uppercase">
                                    {stat.label}
                                </CardDescription>
                                <span className="flex size-8 items-center justify-center rounded-md bg-primary/10 text-primary">
                                    <stat.icon className="size-4" />
                                </span>
                            </CardHeader>
                            <CardContent className="space-y-1.5">
                                <p className="font-mono text-3xl font-semibold tabular-nums">
                                    {stat.value}
                                </p>
                                <p
                                    className={cn(
                                        'flex items-center gap-1 text-xs font-medium',
                                        stat.trend === 'up'
                                            ? 'text-emerald-600 dark:text-emerald-400'
                                            : 'text-amber-600 dark:text-amber-400',
                                    )}
                                >
                                    {stat.trend === 'up' ? (
                                        <ArrowUpRight className="size-3.5" />
                                    ) : (
                                        <ArrowDownRight className="size-3.5" />
                                    )}
                                    {stat.change}
                                </p>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                <div className="grid gap-4 lg:grid-cols-3">
                    <Card className="lg:col-span-2">
                        <CardHeader className="flex-row items-center justify-between">
                            <div>
                                <CardTitle className="font-display text-base font-semibold tracking-wide uppercase">
                                    Low Stock Alerts
                                </CardTitle>
                                <CardDescription>
                                    Items at or below reorder level
                                </CardDescription>
                            </div>
                            <Badge variant="outline" className="font-mono">
                                {lowStockItems.length} items
                            </Badge>
                        </CardHeader>
                        <CardContent>
                            <div className="overflow-hidden rounded-lg border">
                                <table className="w-full text-sm">
                                    <thead className="bg-muted/50 text-xs font-semibold tracking-widest text-muted-foreground uppercase">
                                        <tr>
                                            <th className="px-4 py-2 text-left">
                                                SKU
                                            </th>
                                            <th className="px-4 py-2 text-left">
                                                Item
                                            </th>
                                            <th className="hidden px-4 py-2 text-left sm:table-cell">
                                                Category
                                            </th>
                                            <th className="px-4 py-2 text-right">
                                                On Hand
                                            </th>
                                            <th className="hidden px-4 py-2 text-right sm:table-cell">
                                                Reorder
                                            </th>
                                            <th className="px-4 py-2 text-right">
                                                Status
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border">
                                        {lowStockItems.map((item) => (
                                            <tr key={item.sku}>
                                                <td className="px-4 py-2.5 font-mono text-xs text-muted-foreground">
                                                    {item.sku}
                                                </td>
                                                <td className="px-4 py-2.5 font-medium">
                                                    {item.name}
                                                </td>
                                                <td className="hidden px-4 py-2.5 text-muted-foreground sm:table-cell">
                                                    {item.category}
                                                </td>
                                                <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                                                    {item.onHand}
                                                </td>
                                                <td className="hidden px-4 py-2.5 text-right font-mono text-muted-foreground tabular-nums sm:table-cell">
                                                    {item.reorder}
                                                </td>
                                                <td className="px-4 py-2.5 text-right">
                                                    <Badge
                                                        variant={
                                                            item.status ===
                                                            'critical'
                                                                ? 'destructive'
                                                                : 'outline'
                                                        }
                                                        className={
                                                            item.status ===
                                                            'low'
                                                                ? 'border-primary/40 text-primary'
                                                                : ''
                                                        }
                                                    >
                                                        {item.status ===
                                                        'critical'
                                                            ? 'Critical'
                                                            : 'Low'}
                                                    </Badge>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </CardContent>
                    </Card>

                    <div className="flex flex-col gap-4">
                        <Card>
                            <CardHeader>
                                <CardTitle className="font-display text-base font-semibold tracking-wide uppercase">
                                    Weekly Sales
                                </CardTitle>
                                <CardDescription>Last 7 days</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="flex h-32 items-end gap-2">
                                    {weeklySales.map((day) => (
                                        <div
                                            key={day.day}
                                            className="flex flex-1 flex-col items-center gap-2"
                                        >
                                            <div className="flex h-24 w-full items-end overflow-hidden rounded-sm bg-muted">
                                                <div
                                                    className="w-full rounded-sm bg-primary"
                                                    style={{
                                                        height: `${day.value}%`,
                                                    }}
                                                />
                                            </div>
                                            <span className="text-[10px] font-semibold tracking-widest text-muted-foreground uppercase">
                                                {day.day}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle className="font-display text-base font-semibold tracking-wide uppercase">
                                    Recent Activity
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {recentActivity.map((activity, index) => (
                                    <div
                                        key={index}
                                        className="flex items-start gap-3"
                                    >
                                        <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-primary">
                                            <activity.icon className="size-4" />
                                        </span>
                                        <div className="flex-1 space-y-0.5">
                                            <p className="text-sm leading-snug">
                                                {activity.text}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                {activity.time}{' '}
                                                <span className="font-mono">
                                                    · {activity.meta}
                                                </span>
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: dashboard(),
        },
    ],
};
