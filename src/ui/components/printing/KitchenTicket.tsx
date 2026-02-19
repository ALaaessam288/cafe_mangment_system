import { forwardRef } from 'react';
import type { Invoice, Product } from '../../../domain/entities';

interface KitchenTicketProps {
    invoice: Invoice;
    products: Product[];
    tableNumber?: string;
}

export const KitchenTicket = forwardRef<HTMLDivElement, KitchenTicketProps>(({ invoice, products, tableNumber }, ref) => {
    const getProductName = (id: string) => products.find(p => p.id === id)?.name || 'Unknown Item';

    return (
        <div className="hidden print:block print:w-[80mm] print:p-2 text-black font-mono" ref={ref}>
            <div className="text-center border-b-4 border-black pb-2 mb-4">
                <h1 className="text-2xl font-black">KITCHEN TICKET</h1>
                {tableNumber && <h2 className="text-4xl font-bold mt-2">TABLE: {tableNumber}</h2>}
            </div>

            <div className="mb-4 text-sm font-bold">
                <p>Order: #{invoice.invoiceNumber.slice(-6)}</p>
                <p>Time: {new Date().toLocaleTimeString()}</p>
            </div>

            <div className="space-y-4">
                {Array.isArray(invoice.items) && invoice.items.map((item, index) => (
                    <div key={index} className="flex justify-between items-center border-b border-gray-400 pb-2">
                        <span className="text-xl font-bold">{getProductName(item.productId)}</span>
                        <span className="text-2xl font-black bg-black text-white px-3 py-1 rounded">
                            x{item.quantity}
                        </span>
                    </div>
                ))}
            </div>

            <div className="mt-8 border-t-2 border-black pt-2 text-center text-sm">
                *** END OF ORDER ***
            </div>
        </div>
    );
});

KitchenTicket.displayName = 'KitchenTicket';
