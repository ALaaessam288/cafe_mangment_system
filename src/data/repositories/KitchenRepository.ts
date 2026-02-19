import { BaseRepository } from './BaseRepository';

export interface KitchenOrder {
    id: string;
    invoiceId: string;
    tableId: string;
    items: any[]; // JSON array of items specific to this batch
    status: 'OPEN' | 'READY' | 'SERVED';
    isUrgent: boolean;
    lastHurriedAt?: Date;
    createdAt: Date;
    updatedAt: Date;
}

export class KitchenRepository extends BaseRepository<KitchenOrder> {
    constructor() {
        super('kitchen_orders');
    }

    async getByInvoice(invoiceId: string): Promise<KitchenOrder[]> {
        return this.query(
            `SELECT * FROM kitchen_orders WHERE invoiceId = ? ORDER BY createdAt DESC`,
            [invoiceId]
        );
    }

    async getOpenOrders(): Promise<KitchenOrder[]> {
        return this.query(
            `SELECT * FROM kitchen_orders WHERE status IN ('OPEN', 'READY') ORDER BY createdAt ASC`
        );
    }
}
