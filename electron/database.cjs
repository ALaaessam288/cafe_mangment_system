require('dotenv').config();
const mysql = require('mysql2/promise');

const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'stunUSW6',
    database: process.env.DB_NAME || 'wanas_cafe',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    decimalNumbers: true
});

/**
 * Initialize Database Schema
 */
async function initDatabase() {
    const connection = await pool.getConnection();
    try {
        console.log('Initializing MySQL Database Schema...');

        // Users Table
        await connection.query(`
            CREATE TABLE IF NOT EXISTS users (
                id VARCHAR(36) PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                email VARCHAR(255) UNIQUE,
                role VARCHAR(50) NOT NULL,
                pin VARCHAR(10),
                isActive BOOLEAN DEFAULT TRUE,
                isDeleted BOOLEAN DEFAULT FALSE,
                createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
                updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        `);

        // Tables Table
        await connection.query(`
            CREATE TABLE IF NOT EXISTS \`tables\` (
                id VARCHAR(36) PRIMARY KEY,
                tableNumber VARCHAR(50) NOT NULL,
                capacity INT DEFAULT 4,
                status VARCHAR(50) DEFAULT 'AVAILABLE',
                isActive BOOLEAN DEFAULT TRUE,
                isDeleted BOOLEAN DEFAULT FALSE,
                createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
                updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        `);

        // Categories Table
        await connection.query(`
            CREATE TABLE IF NOT EXISTS categories (
                id VARCHAR(36) PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                isActive BOOLEAN DEFAULT TRUE,
                isDeleted BOOLEAN DEFAULT FALSE,
                createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
                updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        `);

        // Products Table
        await connection.query(`
            CREATE TABLE IF NOT EXISTS products (
                id VARCHAR(36) PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                description TEXT,
                price DECIMAL(10, 2) NOT NULL,
                categoryId VARCHAR(36),
                image TEXT,
                isAvailable BOOLEAN DEFAULT TRUE,
                requiresPreparation BOOLEAN DEFAULT TRUE,
                isActive BOOLEAN DEFAULT TRUE,
                isDeleted BOOLEAN DEFAULT FALSE,
                createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
                updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (categoryId) REFERENCES categories(id) ON DELETE SET NULL
            )
        `);

        // Invoices Table
        await connection.query(`
            CREATE TABLE IF NOT EXISTS invoices (
                id VARCHAR(36) PRIMARY KEY,
                invoiceNumber VARCHAR(100) UNIQUE NOT NULL,
                tableId VARCHAR(36),
                status VARCHAR(50) DEFAULT 'OPEN',
                totalAmount DECIMAL(10, 2) DEFAULT 0,
                discount DECIMAL(10, 2) DEFAULT 0,
                tax DECIMAL(10, 2) DEFAULT 0,
                paymentMethod VARCHAR(50),
                createdBy VARCHAR(255),
                items LONGTEXT,
                isActive BOOLEAN DEFAULT TRUE,
                isDeleted BOOLEAN DEFAULT FALSE,
                createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
                updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (tableId) REFERENCES \`tables\`(id) ON DELETE SET NULL
            )
        `);

        // Invoice Items Table
        await connection.query(`
            CREATE TABLE IF NOT EXISTS invoice_items (
                id VARCHAR(36) PRIMARY KEY,
                invoiceId VARCHAR(36) NOT NULL,
                productId VARCHAR(36) NOT NULL,
                quantity INT NOT NULL,
                price DECIMAL(10, 2) NOT NULL,
                total DECIMAL(10, 2) NOT NULL,
                isDeleted BOOLEAN DEFAULT FALSE,
                FOREIGN KEY (invoiceId) REFERENCES invoices(id) ON DELETE CASCADE,
                FOREIGN KEY (productId) REFERENCES products(id)
            )
        `);

        // Audit Logs Table
        await connection.query(`
            CREATE TABLE IF NOT EXISTS audit_logs (
                id VARCHAR(36) PRIMARY KEY,
                userId VARCHAR(36) NOT NULL,
                action VARCHAR(100) NOT NULL,
                details TEXT,
                targetId VARCHAR(36),
                targetType VARCHAR(50),
                isDeleted BOOLEAN DEFAULT FALSE,
                createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (userId) REFERENCES users(id)
            )
        `);

        // Kitchen Orders Table (Batches)
        await connection.query(`
            CREATE TABLE IF NOT EXISTS kitchen_orders (
                id VARCHAR(36) PRIMARY KEY,
                invoiceId VARCHAR(36) NOT NULL,
                tableId VARCHAR(36),
                items LONGTEXT,
                status VARCHAR(50) DEFAULT 'OPEN',
                isUrgent BOOLEAN DEFAULT FALSE,
                lastHurriedAt DATETIME,
                isDeleted BOOLEAN DEFAULT FALSE,
                createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
                updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (invoiceId) REFERENCES invoices(id) ON DELETE CASCADE
            )
        `);

        // Migration: Add columns if they don't exist
        try { await connection.query(`ALTER TABLE invoices ADD COLUMN isActive BOOLEAN DEFAULT TRUE AFTER createdBy`); } catch (e) { }
        try { await connection.query(`ALTER TABLE invoices ADD COLUMN isDeleted BOOLEAN DEFAULT FALSE AFTER isActive`); } catch (e) { }
        try { await connection.query(`ALTER TABLE invoices ADD COLUMN items LONGTEXT AFTER createdBy`); } catch (e) { }
        try { await connection.query(`ALTER TABLE invoice_items ADD COLUMN isDeleted BOOLEAN DEFAULT FALSE AFTER total`); } catch (e) { }

        try { await connection.query(`ALTER TABLE products ADD COLUMN costPrice DECIMAL(10, 2) DEFAULT 0 AFTER price`); } catch (e) { }
        try { await connection.query(`ALTER TABLE categories ADD COLUMN icon VARCHAR(10) AFTER name`); } catch (e) { }
        try { await connection.query(`ALTER TABLE categories ADD COLUMN color VARCHAR(50) AFTER icon`); } catch (e) { }

        // Fix for Kitchen Workflow (Missing Columns)
        try { await connection.query(`ALTER TABLE invoices ADD COLUMN isUrgent BOOLEAN DEFAULT FALSE AFTER status`); } catch (e) { }
        try { await connection.query(`ALTER TABLE invoices ADD COLUMN lastHurriedAt DATETIME AFTER isUrgent`); } catch (e) { }

        // Audit Logs fix
        try { await connection.query(`ALTER TABLE audit_logs ADD COLUMN isDeleted BOOLEAN DEFAULT FALSE AFTER targetType`); } catch (e) { }
        try { await connection.query(`ALTER TABLE kitchen_orders ADD COLUMN isDeleted BOOLEAN DEFAULT FALSE AFTER lastHurriedAt`); } catch (e) { }

        // Refactor Migration: Add requiresPreparation to products
        try { await connection.query(`ALTER TABLE products ADD COLUMN requiresPreparation BOOLEAN DEFAULT TRUE AFTER isAvailable`); } catch (e) { }

        // Expenses Table
        await connection.query(`
            CREATE TABLE IF NOT EXISTS expenses (
                id VARCHAR(36) PRIMARY KEY,
                amount DECIMAL(10, 2) NOT NULL,
                category VARCHAR(100) NOT NULL,
                description TEXT,
                paymentMethod VARCHAR(50) DEFAULT 'CASH',
                expenseDate DATE NOT NULL,
                createdBy VARCHAR(36),
                isActive BOOLEAN DEFAULT TRUE,
                isDeleted BOOLEAN DEFAULT FALSE,
                createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
                updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        `);

        // Settings Table (Key-Value Store for capital, config, etc.)
        await connection.query(`
            CREATE TABLE IF NOT EXISTS settings (
                \`key\` VARCHAR(100) PRIMARY KEY,
                value TEXT,
                updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        `);

        // Migration: Remove FK constraints that block virtual users (admin-master)
        try { await connection.query(`ALTER TABLE expenses DROP FOREIGN KEY expenses_ibfk_1`); } catch (e) { }
        try { await connection.query(`ALTER TABLE audit_logs DROP FOREIGN KEY audit_logs_ibfk_1`); } catch (e) { }

        console.log('Database Schema Initialized Successfully');
    } catch (error) {
        console.error('Failed to initialize database:', error);
        throw error;
    } finally {
        connection.release();
    }
}

/**
 * Generic Query Executor
 */
async function query(sql, params) {
    try {
        const [results] = await pool.query(sql, params);
        return results;
    } catch (error) {
        console.error(`Database Query Error: ${sql}`, error);
        throw error;
    }
}

module.exports = {
    pool,
    initDatabase,
    query
};
