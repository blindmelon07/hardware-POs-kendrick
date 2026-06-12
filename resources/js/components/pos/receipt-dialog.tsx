import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import type { Sale } from '@/types';

export default function ReceiptDialog({
    sale,
    onClose,
}: {
    sale: Sale | null;
    onClose: () => void;
}) {
    return (
        <Dialog
            open={sale !== null}
            onOpenChange={(open) => {
                if (!open) {
                    onClose();
                }
            }}
        >
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Sale completed</DialogTitle>
                    <DialogDescription>
                        Official receipt {sale?.or_number}
                    </DialogDescription>
                </DialogHeader>

                {sale && (
                    <div className="space-y-3 text-sm">
                        <div className="space-y-1">
                            {sale.items?.map((item) => (
                                <div
                                    key={item.id}
                                    className="flex justify-between gap-2"
                                >
                                    <span>
                                        {item.product?.name} × {item.quantity}{' '}
                                        {item.uom?.abbreviation}
                                    </span>
                                    <span className="font-mono tabular-nums">
                                        {item.line_total}
                                    </span>
                                </div>
                            ))}
                        </div>

                        <div className="space-y-1 border-t pt-2">
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">
                                    Subtotal
                                </span>
                                <span className="font-mono tabular-nums">
                                    {sale.subtotal}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">
                                    Discount
                                </span>
                                <span className="font-mono tabular-nums">
                                    {sale.discount_amount}
                                </span>
                            </div>
                            <div className="flex justify-between font-semibold">
                                <span>Total</span>
                                <span className="font-mono tabular-nums">
                                    {sale.total_amount}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">
                                    Tendered
                                </span>
                                <span className="font-mono tabular-nums">
                                    {sale.amount_tendered}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">
                                    Change
                                </span>
                                <span className="font-mono tabular-nums">
                                    {sale.change_amount}
                                </span>
                            </div>
                        </div>
                    </div>
                )}

                <DialogFooter>
                    <Button onClick={onClose}>Start new sale</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
