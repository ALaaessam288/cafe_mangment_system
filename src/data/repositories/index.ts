import { BaseRepository } from './BaseRepository';
import type { Table, Product, Category, Invoice } from '../../domain/entities';

// Specific Repositories extending BaseRepository
export class TableRepository extends BaseRepository<Table> {
    constructor() {
        super('tables');
    }

    async getAvailableTables(): Promise<Table[]> {
        return this.query(
            `SELECT * FROM \`tables\` WHERE status = ? AND isDeleted = 0`,
            ['AVAILABLE']
        );
    }
}

export class ProductRepository extends BaseRepository<Product> {
    constructor() {
        super('products');
    }

    async getByCategory(categoryId: string): Promise<Product[]> {
        return this.query(
            `SELECT * FROM products WHERE categoryId = ? AND isDeleted = 0`,
            [categoryId]
        );
    }
}

export class CategoryRepository extends BaseRepository<Category> {
    constructor() {
        super('categories');
    }
}

export class InvoiceRepository extends BaseRepository<Invoice> {
    constructor() {
        super('invoices');
    }

    async getOpenInvoices(): Promise<Invoice[]> {
        return this.query(
            `SELECT * FROM invoices WHERE status = ?`,
            ['OPEN']
        );
    }

    async getByTable(tableId: string): Promise<Invoice[]> {
        return this.query(
            `SELECT * FROM invoices WHERE tableId = ?`,
            [tableId]
        );
    }
}
export { AuditRepository } from './AuditRepository';
export { KitchenRepository } from './KitchenRepository';
