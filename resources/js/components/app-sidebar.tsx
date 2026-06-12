import { Link } from '@inertiajs/react';
import {
    BarChart3,
    Boxes,
    Factory,
    LayoutGrid,
    Package,
    ShoppingCart,
    Tags,
    Truck,
    Users,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { dashboard } from '@/routes';
import { index as categoriesIndex } from '@/routes/categories';
import { index as customersIndex } from '@/routes/customers';
import { index as inventoryIndex } from '@/routes/inventory';
import { index as posIndex } from '@/routes/pos';
import { index as productsIndex } from '@/routes/products';
import { index as purchaseOrdersIndex } from '@/routes/purchase-orders';
import { index as reportsIndex } from '@/routes/reports';
import { index as suppliersIndex } from '@/routes/suppliers';
import type { NavGroup } from '@/types';

const navGroups: NavGroup[] = [
    {
        label: 'Operations',
        items: [
            {
                title: 'Dashboard',
                href: dashboard(),
                icon: LayoutGrid,
            },
            {
                title: 'Point of Sale',
                href: posIndex(),
                icon: ShoppingCart,
                permission: 'access pos',
            },
        ],
    },
    {
        label: 'Catalog',
        items: [
            {
                title: 'Products',
                href: productsIndex(),
                icon: Package,
                permission: 'view products',
            },
            {
                title: 'Categories',
                href: categoriesIndex(),
                icon: Tags,
                permission: 'view categories',
            },
        ],
    },
    {
        label: 'Purchasing',
        items: [
            {
                title: 'Suppliers',
                href: suppliersIndex(),
                icon: Factory,
                permission: 'view suppliers',
            },
            {
                title: 'Purchase Orders',
                href: purchaseOrdersIndex(),
                icon: Truck,
                permission: 'view purchase orders',
            },
        ],
    },
    {
        label: 'Inventory',
        items: [
            {
                title: 'Inventory',
                href: inventoryIndex(),
                icon: Boxes,
                permission: 'view inventory',
            },
        ],
    },
    {
        label: 'Customers',
        items: [
            {
                title: 'Customers',
                href: customersIndex(),
                icon: Users,
                permission: 'view customers',
            },
        ],
    },
    {
        label: 'Insights',
        items: [
            {
                title: 'Reports',
                href: reportsIndex(),
                icon: BarChart3,
                permission: 'view reports',
            },
        ],
    },
];

export function AppSidebar() {
    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboard()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                {navGroups.map((group) => (
                    <NavMain
                        key={group.label}
                        label={group.label}
                        items={group.items}
                    />
                ))}
            </SidebarContent>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
