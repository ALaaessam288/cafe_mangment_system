import { BaseRepository } from './BaseRepository';
import type { Expense } from '../../domain/entities';

export class ExpenseRepository extends BaseRepository<Expense> {
    constructor() {
        super('expenses');
    }

    async getByDateRange(startDate: string, endDate: string): Promise<Expense[]> {
        return this.query(
            `SELECT e.*, u.name as createdByName FROM expenses e 
             LEFT JOIN users u ON e.createdBy = u.id 
             WHERE e.isDeleted = FALSE AND e.expenseDate BETWEEN ? AND ? 
             ORDER BY e.expenseDate DESC, e.createdAt DESC`,
            [startDate, endDate]
        );
    }

    async getToday(): Promise<Expense[]> {
        const today = new Date().toISOString().split('T')[0];
        return this.getByDateRange(today, today);
    }

    async getTodayTotal(): Promise<number> {
        const today = new Date().toISOString().split('T')[0];
        const result = await this.query(
            `SELECT COALESCE(SUM(amount), 0) as total FROM expenses 
             WHERE isDeleted = FALSE AND expenseDate = ?`,
            [today]
        );
        return (result as any)?.[0]?.total || 0;
    }

    async getByCategory(category: string): Promise<Expense[]> {
        return this.query(
            `SELECT e.*, u.name as createdByName FROM expenses e 
             LEFT JOIN users u ON e.createdBy = u.id 
             WHERE e.isDeleted = FALSE AND e.category = ? 
             ORDER BY e.createdAt DESC`,
            [category]
        );
    }

    async getMonthlyTotal(year: number, month: number): Promise<number> {
        const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
        const endDate = `${year}-${String(month).padStart(2, '0')}-31`;
        const result = await this.query(
            `SELECT COALESCE(SUM(amount), 0) as total FROM expenses 
             WHERE isDeleted = FALSE AND expenseDate BETWEEN ? AND ?`,
            [startDate, endDate]
        );
        return (result as any)?.[0]?.total || 0;
    }

    async getAllActive(): Promise<Expense[]> {
        return this.query(
            `SELECT e.*, u.name as createdByName FROM expenses e 
             LEFT JOIN users u ON e.createdBy = u.id 
             WHERE e.isDeleted = FALSE 
             ORDER BY e.expenseDate DESC, e.createdAt DESC`
        );
    }
}
