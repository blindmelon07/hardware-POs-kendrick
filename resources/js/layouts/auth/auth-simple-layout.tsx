import { Link } from '@inertiajs/react';
import { ClipboardCheck, PackageSearch, Truck } from 'lucide-react';
import AppLogoIcon from '@/components/app-logo-icon';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

const features = [
    {
        icon: PackageSearch,
        label: 'Real-time stock counts across every aisle',
    },
    {
        icon: Truck,
        label: 'Supplier orders tracked from PO to pallet',
    },
    {
        icon: ClipboardCheck,
        label: 'Cycle counts reconciled automatically',
    },
];

export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    return (
        <div className="flex min-h-svh flex-col lg:flex-row">
            <div className="relative hidden w-full max-w-md shrink-0 flex-col justify-between overflow-hidden bg-sidebar p-10 text-sidebar-foreground lg:flex">
                <div
                    className="pointer-events-none absolute inset-0 opacity-[0.06]"
                    style={{
                        backgroundImage:
                            'repeating-linear-gradient(0deg, currentColor 0, currentColor 1px, transparent 1px, transparent 40px), repeating-linear-gradient(90deg, currentColor 0, currentColor 1px, transparent 1px, transparent 40px)',
                    }}
                />
                <AppLogoIcon className="pointer-events-none absolute -right-20 -bottom-20 size-80 fill-current text-sidebar-primary/[0.07]" />

                <Link
                    href={home()}
                    className="relative z-10 flex items-center gap-3"
                >
                    <div className="flex size-10 items-center justify-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground">
                        <AppLogoIcon className="size-6 fill-current" />
                    </div>
                    <div className="flex flex-col leading-tight">
                        <span className="font-display text-lg font-semibold tracking-wide uppercase">
                            Hardware
                        </span>
                        <span className="text-[10px] font-medium tracking-[0.3em] text-sidebar-foreground/50 uppercase">
                            Kendrick
                        </span>
                    </div>
                </Link>

                <div className="relative z-10 space-y-8">
                    <div className="space-y-3">
                        <span className="inline-flex items-center rounded-full border border-sidebar-primary/30 bg-sidebar-primary/10 px-3 py-1 text-xs font-semibold tracking-widest text-sidebar-primary uppercase">
                            Inventory Control
                        </span>
                        <h2 className="font-display text-4xl leading-[1.1] font-semibold tracking-tight uppercase">
                            Run the floor.
                            <br />
                            Know the stock.
                        </h2>
                        <p className="max-w-sm text-sm text-sidebar-foreground/60">
                            One login for every register, aisle, and warehouse.
                            Built for the team that keeps the shelves full.
                        </p>
                    </div>

                    <ul className="space-y-3">
                        {features.map(({ icon: Icon, label }) => (
                            <li
                                key={label}
                                className="flex items-center gap-3 text-sm text-sidebar-foreground/70"
                            >
                                <span className="flex size-8 shrink-0 items-center justify-center rounded-md border border-sidebar-border bg-sidebar-accent/60 text-sidebar-primary">
                                    <Icon className="size-4" />
                                </span>
                                {label}
                            </li>
                        ))}
                    </ul>
                </div>

                <p className="relative z-10 text-xs text-sidebar-foreground/40">
                    &copy; {new Date().getFullYear()} Hardware Kendrick. Built
                    tough. Runs lean.
                </p>
            </div>

            <div className="flex flex-1 flex-col items-center justify-center bg-background p-6 md:p-10">
                <div className="w-full max-w-sm">
                    <div className="flex flex-col gap-8">
                        <div className="flex flex-col items-center gap-4 lg:hidden">
                            <Link
                                href={home()}
                                className="flex items-center gap-2"
                            >
                                <div className="flex size-9 items-center justify-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground">
                                    <AppLogoIcon className="size-5 fill-current" />
                                </div>
                                <div className="flex flex-col leading-tight">
                                    <span className="font-display text-base font-semibold tracking-wide uppercase">
                                        Hardware
                                    </span>
                                    <span className="text-[9px] font-medium tracking-[0.3em] text-muted-foreground uppercase">
                                        Kendrick
                                    </span>
                                </div>
                            </Link>
                        </div>

                        <div className="space-y-1.5 text-center lg:text-left">
                            <h1 className="font-display text-2xl font-semibold tracking-tight uppercase">
                                {title}
                            </h1>
                            <p className="text-sm text-muted-foreground">
                                {description}
                            </p>
                        </div>

                        {children}
                    </div>
                </div>
            </div>
        </div>
    );
}
