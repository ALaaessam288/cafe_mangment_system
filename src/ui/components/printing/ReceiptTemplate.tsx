import { forwardRef } from 'react';
import type { Invoice, Product, User } from '../../../domain/entities';

interface ReceiptTemplateProps {
    invoice: Invoice;
    products: Product[];
    user?: User | null;
}

export const ReceiptTemplate = forwardRef<HTMLDivElement, ReceiptTemplateProps>(({ invoice, products, user }, ref) => {
    const getProductName = (id: string) => products.find(p => p.id === id)?.name || 'Unknown Item';

    return (
        <div className="text-black p-4" ref={ref}>
            <div className="text-center mb-4">
                <h1 className="text-xl font-bold">Wanas Cafe</h1>
                <p className="text-sm">قائمة الطعام الذكية</p>
            </div>

            <div className="border-b-2 border-dashed border-black my-2"></div>

            <div className="flex justify-between text-sm mb-2">
                <span>Inv: #{invoice.invoiceNumber.slice(-6)}</span>
                <span>{new Date(invoice.createdAt).toLocaleDateString()}</span>
            </div>
            <div className="flex justify-between text-sm mb-4">
                <span>Cashier: {user?.name || invoice.createdBy}</span>
                <span>{new Date(invoice.createdAt).toLocaleTimeString()}</span>
            </div>

            <table className="w-full text-sm mb-4">
                <thead>
                    <tr className="border-b border-black">
                        <th className="text-right py-1">Item</th>
                        <th className="text-center py-1">Qty</th>
                        <th className="text-left py-1">Price</th>
                        <th className="text-left py-1">Total</th>
                    </tr>
                </thead>
                <tbody>
                    {Array.isArray(invoice.items) && invoice.items.map((item, index) => (
                        <tr key={index}>
                            <td className="py-1">{getProductName(item.productId)}</td>
                            <td className="text-center">{item.quantity}</td>
                            <td className="text-left">{Number(item.price).toFixed(2)}</td>
                            <td className="text-left font-bold">{Number(item.total).toFixed(2)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>

            <div className="border-t border-black pt-2 space-y-1">
                <div className="flex justify-between font-bold text-lg">
                    <span>TOTAL</span>
                    <span>{Number(invoice.totalAmount).toFixed(2)} EGP</span>
                </div>
            </div>

            <div className="border-b-2 border-dashed border-black my-4"></div>

            <div className="text-center text-sm font-bold">
                <p>شكراً لزيارتكم!</p>
                <p>Wanas Cafe</p>
            </div>
        </div>
    );
});

ReceiptTemplate.displayName = 'ReceiptTemplate';
