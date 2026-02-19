// Import enums first
import { TableStatus, InvoiceStatus, UserRole, PaymentMethod } from '../enums';

// Table Entity
export interface Table {
    id: string;
    tableNumber: string;
    capacity: number;
    status: TableStatus;
    isActive: boolean;
    isDeleted: boolean;
    createdAt: Date;
    updatedAt: Date;
}

// Product/Item Entity  
export interface Product {
    id: string;
    name: string;
    description: string;
    price: number;
    costPrice: number;
    categoryId: string;
    image?: string;
    isAvailable: boolean;
    requiresPreparation: boolean;
    isActive: boolean;
    isDeleted: boolean;
    createdAt: Date;
    updatedAt: Date;
}

// Category Entity
export interface Category {
    id: string;
    name: string;
    icon?: string;
    color?: string;
    isActive: boolean;
    isDeleted: boolean;
    createdAt: Date;
    updatedAt: Date;
}

// Invoice Entity
export interface Invoice {
    id: string;
    invoiceNumber: string;
    tableId: string;
    status: InvoiceStatus;
    items: InvoiceItem[];
    totalAmount: number;
    discount: number;
    tax: number;
    paymentMethod?: PaymentMethod;
    isUrgent?: boolean;
    lastHurriedAt?: Date | string;
    createdBy: string;
    createdAt: Date;
    updatedAt: Date;
}

// Invoice Item
export interface InvoiceItem {
    id: string;
    invoiceId: string;
    productId: string;
    quantity: number;
    price: number;
    total: number;
    isSent: boolean;
}

// User Entity
export interface User {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    isActive: boolean;
    createdAt: Date;
}

// Expense Entity
export interface Expense {
    id: string;
    amount: number;
    category: string;
    description?: string;
    paymentMethod: string;
    expenseDate: string;
    createdBy?: string;
    createdByName?: string;
    isActive: boolean;
    isDeleted: boolean;
    createdAt: Date;
    updatedAt: Date;
}
