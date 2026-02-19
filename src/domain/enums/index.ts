// Table Status
export enum TableStatus {
    AVAILABLE = 'AVAILABLE',
    OCCUPIED = 'OCCUPIED',
    RESERVED = 'RESERVED',
}

// Invoice Status
export enum InvoiceStatus {
    OPEN = 'OPEN',
    READY = 'READY',
    SERVED = 'SERVED',
    PAID = 'PAID',
    CANCELED = 'CANCELED',
}

// User Roles
export enum UserRole {
    ADMIN = 'ADMIN',
    CASHIER = 'CASHIER',
    SUPERVISOR = 'SUPERVISOR',
    CHEF = 'CHEF',
}

// Payment Methods
export enum PaymentMethod {
    CASH = 'CASH',
    CARD = 'CARD',
    DIGITAL = 'DIGITAL',
}
