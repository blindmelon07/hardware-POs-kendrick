import { Head, router } from '@inertiajs/react';
import { Plus, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import PosController from '@/actions/App/Http/Controllers/PosController';
import InputError from '@/components/input-error';
import ReceiptDialog from '@/components/pos/receipt-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { dashboard } from '@/routes';
import { index as posIndex } from '@/routes/pos';
import type { Customer, PosProduct, Sale, SalePaymentMethod } from '@/types';

const WALK_IN = 'walk-in';

const PAYMENT_METHODS: { value: SalePaymentMethod; label: string }[] = [
    { value: 'cash', label: 'Cash' },
    { value: 'card', label: 'Card' },
    { value: 'check', label: 'Check' },
    { value: 'bank_transfer', label: 'Bank Transfer' },
    { value: 'store_credit', label: 'Store Credit' },
    { value: 'credit_line', label: 'Credit Line' },
];

type CartLine = {
    product: PosProduct;
    uom_id: number;
    quantity: string;
    unit_price: string;
    discount_percent: string;
};

type PaymentLine = {
    method: SalePaymentMethod;
    amount: string;
    reference: string;
};

function basePriceForTier(
    product: PosProduct,
    tier: Customer['price_tier'] | undefined,
): number {
    switch (tier) {
        case 'contractor':
            return Number(product.contractor_price ?? product.selling_price);
        case 'wholesale':
            return Number(product.wholesale_price ?? product.selling_price);
        default:
            return Number(product.selling_price);
    }
}

function priceForUom(
    product: PosProduct,
    uomId: number,
    tier: Customer['price_tier'] | undefined,
): number {
    const base = basePriceForTier(product, tier);

    if (uomId === product.base_uom_id) {
        return base;
    }

    const conversion = product.uomConversions?.find(
        (item) => Number(item.uom_id) === uomId,
    );

    if (!conversion) {
        return base;
    }

    if (conversion.selling_price !== null) {
        return Number(conversion.selling_price);
    }

    return base * Number(conversion.conversion_factor);
}

function lineGross(line: CartLine): number {
    return Number(line.quantity || 0) * Number(line.unit_price || 0);
}

function lineTotal(line: CartLine): number {
    const gross = lineGross(line);

    return gross - gross * (Number(line.discount_percent || 0) / 100);
}

export default function PosIndex({
    products,
    customers,
    branchId,
}: {
    products: PosProduct[];
    customers: Customer[];
    branchId: number | null;
}) {
    const [search, setSearch] = useState('');
    const [cart, setCart] = useState<CartLine[]>([]);
    const [customerId, setCustomerId] = useState(WALK_IN);
    const [projectName, setProjectName] = useState('');
    const [notes, setNotes] = useState('');
    const [payments, setPayments] = useState<PaymentLine[]>([
        { method: 'cash', amount: '', reference: '' },
    ]);
    const [processing, setProcessing] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [receipt, setReceipt] = useState<Sale | null>(null);

    useEffect(() => {
        return router.on('flash', (event) => {
            const flash = (event as CustomEvent).detail?.flash as
                | { sale?: Sale }
                | undefined;

            if (flash?.sale) {
                setReceipt(flash.sale);
            }
        });
    }, []);

    const customer =
        customerId === WALK_IN
            ? undefined
            : customers.find((item) => String(item.id) === customerId);

    const term = search.trim().toLowerCase();
    const filteredProducts = products.filter((product) => {
        if (!term) {
            return true;
        }

        return (
            product.name.toLowerCase().includes(term) ||
            product.sku.toLowerCase().includes(term) ||
            (product.barcode ?? '').toLowerCase().includes(term)
        );
    });

    function addToCart(product: PosProduct) {
        setCart((prev) => {
            const existingIndex = prev.findIndex(
                (line) =>
                    line.product.id === product.id &&
                    line.uom_id === product.base_uom_id,
            );

            if (existingIndex !== -1) {
                return prev.map((line, index) =>
                    index === existingIndex
                        ? {
                              ...line,
                              quantity: String(Number(line.quantity) + 1),
                          }
                        : line,
                );
            }

            return [
                ...prev,
                {
                    product,
                    uom_id: product.base_uom_id,
                    quantity: '1',
                    unit_price: priceForUom(
                        product,
                        product.base_uom_id,
                        customer?.price_tier,
                    ).toFixed(4),
                    discount_percent: '0',
                },
            ];
        });
    }

    function updateLine(index: number, patch: Partial<CartLine>) {
        setCart((prev) =>
            prev.map((line, i) => (i === index ? { ...line, ...patch } : line)),
        );
    }

    function updateLineUom(index: number, uomId: number) {
        setCart((prev) =>
            prev.map((line, i) =>
                i === index
                    ? {
                          ...line,
                          uom_id: uomId,
                          unit_price: priceForUom(
                              line.product,
                              uomId,
                              customer?.price_tier,
                          ).toFixed(4),
                      }
                    : line,
            ),
        );
    }

    function removeLine(index: number) {
        setCart((prev) => prev.filter((_, i) => i !== index));
    }

    function addPayment() {
        setPayments((prev) => [
            ...prev,
            { method: 'cash', amount: '', reference: '' },
        ]);
    }

    function updatePayment(index: number, patch: Partial<PaymentLine>) {
        setPayments((prev) =>
            prev.map((payment, i) =>
                i === index ? { ...payment, ...patch } : payment,
            ),
        );
    }

    function removePayment(index: number) {
        setPayments((prev) => prev.filter((_, i) => i !== index));
    }

    const subtotal = cart.reduce((sum, line) => sum + lineGross(line), 0);
    const discountTotal = cart.reduce(
        (sum, line) => sum + (lineGross(line) - lineTotal(line)),
        0,
    );
    const total = subtotal - discountTotal;
    const amountTendered = payments.reduce(
        (sum, payment) => sum + Number(payment.amount || 0),
        0,
    );
    const changeAmount = Math.max(amountTendered - total, 0);

    function resetSale() {
        setCart([]);
        setCustomerId(WALK_IN);
        setProjectName('');
        setNotes('');
        setPayments([{ method: 'cash', amount: '', reference: '' }]);
        setErrors({});
    }

    function handleCheckout() {
        if (!branchId || cart.length === 0 || processing) {
            return;
        }

        setProcessing(true);

        router.post(
            PosController.store.url(),
            {
                branch_id: branchId,
                customer_id: customer ? customer.id : null,
                project_name: projectName || null,
                notes: notes || null,
                items: cart.map((line) => ({
                    product_id: line.product.id,
                    uom_id: line.uom_id,
                    quantity: line.quantity,
                    unit_price: line.unit_price,
                    discount_percent: line.discount_percent || '0',
                })),
                payments: payments
                    .filter((payment) => Number(payment.amount) > 0)
                    .map((payment) => ({
                        method: payment.method,
                        amount: payment.amount,
                        reference: payment.reference || null,
                    })),
            },
            {
                preserveScroll: true,
                onError: (responseErrors) => {
                    setErrors(responseErrors as Record<string, string>);
                },
                onSuccess: () => resetSale(),
                onFinish: () => setProcessing(false),
            },
        );
    }

    return (
        <>
            <Head title="Point of Sale" />
            <div className="grid flex-1 grid-cols-1 gap-4 p-4 md:grid-cols-3 md:p-6">
                <div className="space-y-4 md:col-span-2">
                    <Card>
                        <CardHeader>
                            <CardTitle className="font-display text-base font-semibold tracking-wide uppercase">
                                Products
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <Input
                                placeholder="Search by name, SKU, or barcode…"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />

                            <div className="grid max-h-[28rem] grid-cols-2 gap-2 overflow-y-auto sm:grid-cols-3">
                                {filteredProducts.map((product) => (
                                    <button
                                        key={product.id}
                                        type="button"
                                        onClick={() => addToCart(product)}
                                        disabled={
                                            product.available_quantity <= 0
                                        }
                                        className="flex flex-col items-start gap-1 rounded-lg border p-3 text-left text-sm transition-colors hover:border-primary hover:bg-primary/5 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        <span className="font-medium">
                                            {product.name}
                                        </span>
                                        <span className="font-mono text-xs text-muted-foreground">
                                            {product.sku}
                                        </span>
                                        <span className="font-mono text-sm tabular-nums">
                                            {basePriceForTier(
                                                product,
                                                customer?.price_tier,
                                            ).toFixed(2)}
                                        </span>
                                        <Badge
                                            variant="outline"
                                            className={
                                                product.available_quantity <= 0
                                                    ? 'border-destructive/40 text-destructive'
                                                    : ''
                                            }
                                        >
                                            {product.available_quantity}{' '}
                                            {product.baseUom?.abbreviation ??
                                                ''}{' '}
                                            in stock
                                        </Badge>
                                    </button>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="font-display text-base font-semibold tracking-wide uppercase">
                                Cart
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <InputError message={errors.items} />
                            {cart.length === 0 ? (
                                <p className="py-6 text-center text-sm text-muted-foreground">
                                    No items yet. Select a product to add it to
                                    the cart.
                                </p>
                            ) : (
                                <div className="space-y-3">
                                    {cart.map((line, index) => {
                                        const conversions =
                                            line.product.uomConversions ?? [];

                                        return (
                                            <div
                                                key={`${line.product.id}-${index}`}
                                                className="grid gap-2 rounded-lg border p-3 sm:grid-cols-6 sm:items-end"
                                            >
                                                <div className="sm:col-span-2">
                                                    <p className="font-medium">
                                                        {line.product.name}
                                                    </p>
                                                    <p className="font-mono text-xs text-muted-foreground">
                                                        {line.product.sku}
                                                    </p>
                                                </div>

                                                <div className="grid gap-1">
                                                    <Label className="text-xs">
                                                        Unit
                                                    </Label>
                                                    <Select
                                                        value={String(
                                                            line.uom_id,
                                                        )}
                                                        onValueChange={(
                                                            value,
                                                        ) =>
                                                            updateLineUom(
                                                                index,
                                                                Number(value),
                                                            )
                                                        }
                                                    >
                                                        <SelectTrigger className="w-full">
                                                            <SelectValue />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            {line.product
                                                                .baseUom && (
                                                                <SelectItem
                                                                    value={String(
                                                                        line
                                                                            .product
                                                                            .base_uom_id,
                                                                    )}
                                                                >
                                                                    {
                                                                        line
                                                                            .product
                                                                            .baseUom
                                                                            .abbreviation
                                                                    }
                                                                </SelectItem>
                                                            )}
                                                            {conversions.map(
                                                                (
                                                                    conversion,
                                                                ) => (
                                                                    <SelectItem
                                                                        key={
                                                                            conversion.uom_id
                                                                        }
                                                                        value={String(
                                                                            conversion.uom_id,
                                                                        )}
                                                                    >
                                                                        {conversion
                                                                            .uom
                                                                            ?.abbreviation ??
                                                                            conversion.uom_id}
                                                                    </SelectItem>
                                                                ),
                                                            )}
                                                        </SelectContent>
                                                    </Select>
                                                </div>

                                                <div className="grid gap-1">
                                                    <Label className="text-xs">
                                                        Qty
                                                    </Label>
                                                    <Input
                                                        type="number"
                                                        step="0.0001"
                                                        min={0}
                                                        value={line.quantity}
                                                        onChange={(e) =>
                                                            updateLine(index, {
                                                                quantity:
                                                                    e.target
                                                                        .value,
                                                            })
                                                        }
                                                    />
                                                </div>

                                                <div className="grid gap-1">
                                                    <Label className="text-xs">
                                                        Price
                                                    </Label>
                                                    <Input
                                                        type="number"
                                                        step="0.0001"
                                                        min={0}
                                                        value={line.unit_price}
                                                        onChange={(e) =>
                                                            updateLine(index, {
                                                                unit_price:
                                                                    e.target
                                                                        .value,
                                                            })
                                                        }
                                                    />
                                                </div>

                                                <div className="grid gap-1">
                                                    <Label className="text-xs">
                                                        Disc %
                                                    </Label>
                                                    <div className="flex items-center gap-1">
                                                        <Input
                                                            type="number"
                                                            step="0.01"
                                                            min={0}
                                                            max={100}
                                                            value={
                                                                line.discount_percent
                                                            }
                                                            onChange={(e) =>
                                                                updateLine(
                                                                    index,
                                                                    {
                                                                        discount_percent:
                                                                            e
                                                                                .target
                                                                                .value,
                                                                    },
                                                                )
                                                            }
                                                        />
                                                        <Button
                                                            type="button"
                                                            variant="ghost"
                                                            size="icon"
                                                            onClick={() =>
                                                                removeLine(
                                                                    index,
                                                                )
                                                            }
                                                        >
                                                            <Trash2 className="size-4" />
                                                            <span className="sr-only">
                                                                Remove
                                                            </span>
                                                        </Button>
                                                    </div>
                                                </div>

                                                <div className="text-sm text-muted-foreground sm:col-span-6">
                                                    Line total:{' '}
                                                    <span className="font-mono tabular-nums">
                                                        {lineTotal(
                                                            line,
                                                        ).toFixed(2)}
                                                    </span>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>

                <div className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle className="font-display text-base font-semibold tracking-wide uppercase">
                                Sale Details
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid gap-2">
                                <Label htmlFor="customer_id">Customer</Label>
                                <Select
                                    value={customerId}
                                    onValueChange={setCustomerId}
                                >
                                    <SelectTrigger
                                        id="customer_id"
                                        className="w-full"
                                    >
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value={WALK_IN}>
                                            Walk-in customer
                                        </SelectItem>
                                        {customers.map((item) => (
                                            <SelectItem
                                                key={item.id}
                                                value={String(item.id)}
                                            >
                                                {item.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <InputError message={errors.customer_id} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="project_name">
                                    Project name (optional)
                                </Label>
                                <Input
                                    id="project_name"
                                    value={projectName}
                                    onChange={(e) =>
                                        setProjectName(e.target.value)
                                    }
                                />
                                <InputError message={errors.project_name} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="notes">Notes</Label>
                                <Input
                                    id="notes"
                                    value={notes}
                                    onChange={(e) => setNotes(e.target.value)}
                                />
                                <InputError message={errors.notes} />
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex-row items-center justify-between">
                            <CardTitle className="font-display text-base font-semibold tracking-wide uppercase">
                                Payments
                            </CardTitle>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={addPayment}
                            >
                                <Plus className="size-4" />
                                Add
                            </Button>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <InputError message={errors.payments} />
                            {payments.map((payment, index) => (
                                <div
                                    key={index}
                                    className="grid grid-cols-5 items-end gap-2"
                                >
                                    <div className="col-span-2 grid gap-1">
                                        <Label className="text-xs">
                                            Method
                                        </Label>
                                        <Select
                                            value={payment.method}
                                            onValueChange={(value) =>
                                                updatePayment(index, {
                                                    method: value as SalePaymentMethod,
                                                })
                                            }
                                        >
                                            <SelectTrigger className="w-full">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {PAYMENT_METHODS.map(
                                                    (method) => (
                                                        <SelectItem
                                                            key={method.value}
                                                            value={method.value}
                                                        >
                                                            {method.label}
                                                        </SelectItem>
                                                    ),
                                                )}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="col-span-2 grid gap-1">
                                        <Label className="text-xs">
                                            Amount
                                        </Label>
                                        <Input
                                            type="number"
                                            step="0.01"
                                            min={0}
                                            value={payment.amount}
                                            onChange={(e) =>
                                                updatePayment(index, {
                                                    amount: e.target.value,
                                                })
                                            }
                                        />
                                    </div>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => removePayment(index)}
                                        disabled={payments.length === 1}
                                    >
                                        <Trash2 className="size-4" />
                                        <span className="sr-only">Remove</span>
                                    </Button>
                                </div>
                            ))}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="space-y-2">
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">
                                    Subtotal
                                </span>
                                <span className="font-mono tabular-nums">
                                    {subtotal.toFixed(2)}
                                </span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">
                                    Discount
                                </span>
                                <span className="font-mono tabular-nums">
                                    {discountTotal.toFixed(2)}
                                </span>
                            </div>
                            <div className="flex justify-between text-base font-semibold">
                                <span>Total</span>
                                <span className="font-mono tabular-nums">
                                    {total.toFixed(2)}
                                </span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">
                                    Tendered
                                </span>
                                <span className="font-mono tabular-nums">
                                    {amountTendered.toFixed(2)}
                                </span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">
                                    Change
                                </span>
                                <span className="font-mono tabular-nums">
                                    {changeAmount.toFixed(2)}
                                </span>
                            </div>

                            <Button
                                className="w-full"
                                disabled={
                                    processing || cart.length === 0 || !branchId
                                }
                                onClick={handleCheckout}
                            >
                                Complete sale
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>

            <ReceiptDialog sale={receipt} onClose={() => setReceipt(null)} />
        </>
    );
}

PosIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Point of Sale', href: posIndex() },
    ],
};
