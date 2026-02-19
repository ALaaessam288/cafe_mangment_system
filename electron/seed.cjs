const { query, pool } = require('./database.cjs');
const crypto = require('crypto');

async function seed() {
    console.log('🌱 Starting Database Seeding...');

    try {
        // 1. Clear existing data (Optional, but helps with clean seed)
        // Beware: this deletes everything!
        /*
        await query('DELETE FROM invoice_items');
        await query('DELETE FROM invoices');
        await query('DELETE FROM products');
        await query('DELETE FROM categories');
        await query('DELETE FROM `tables`');
        */

        // 2. Insert 255 Tables
        console.log('Inserting 255 tables...');
        const tableValues = [];
        for (let i = 1; i <= 255; i++) {
            tableValues.push([
                crypto.randomUUID(),
                i.toString(),
                4,
                'AVAILABLE',
                true,
                false
            ]);
        }

        // Batch insert for performance
        const tableSql = 'INSERT IGNORE INTO `tables` (id, tableNumber, capacity, status, isActive, isDeleted) VALUES ?';
        await pool.query(tableSql, [tableValues]);

        // 3. Insert Categories
        console.log('Inserting categories...');
        const categories = [
            { id: crypto.randomUUID(), name: 'مشروبات ساخنة' },
            { id: crypto.randomUUID(), name: 'مشروبات باردة' },
            { id: crypto.randomUUID(), name: 'حلويات' },
            { id: crypto.randomUUID(), name: 'ساندوتشات' },
            { id: crypto.randomUUID(), name: 'ركن القهوة' }
        ];

        for (const cat of categories) {
            await query('INSERT IGNORE INTO categories (id, name, isActive, isDeleted) VALUES (?, ?, ?, ?)',
                [cat.id, cat.name, true, false]);
        }

        // 4. Insert Products & Desserts
        console.log('Inserting products and desserts...');
        const products = [
            // Hot Drinks
            { name: 'قهوة تركي', price: 35, catName: 'مشروبات ساخنة' },
            { name: 'نسكافيه', price: 40, catName: 'مشروبات ساخنة' },
            { name: 'شاي لبتون', price: 20, catName: 'مشروبات ساخنة' },
            { name: 'هوت شوكليت', price: 55, catName: 'مشروبات ساخنة' },

            // Cold Drinks
            { name: 'ليمون نعناع', price: 45, catName: 'مشروبات باردة' },
            { name: 'مانجو فرش', price: 60, catName: 'مشروبات باردة' },
            { name: 'ميلك شيك فانيليا', price: 65, catName: 'مشروبات باردة' },
            { name: 'بيبسي', price: 25, catName: 'مشروبات باردة' },

            // Desserts
            { name: 'مولتن كيك', price: 85, catName: 'حلويات' },
            { name: 'تشيز كيك توت', price: 75, catName: 'حلويات' },
            { name: 'وافل شوكولاتة', price: 70, catName: 'حلويات' },
            { name: 'براونيز', price: 50, catName: 'حلويات' },

            // Sandwiches
            { name: 'كلوب ساندوتش', price: 90, catName: 'ساندوتشات' },
            { name: 'برجر دجاج', price: 110, catName: 'ساندوتشات' },

            // Coffee Corner
            { name: 'إسبريسو', price: 45, catName: 'ركن القهوة' },
            { name: 'كابوتشينو', price: 60, catName: 'ركن القهوة' },
            { name: 'لاتيه ماكياتو', price: 65, catName: 'ركن القهوة' }
        ];

        for (const prod of products) {
            const cat = categories.find(c => c.name === prod.catName);
            if (cat) {
                await query(`
                    INSERT IGNORE INTO products (id, name, price, categoryId, isAvailable, isActive, isDeleted) 
                    VALUES (?, ?, ?, ?, ?, ?, ?)`,
                    [crypto.randomUUID(), prod.name, prod.price, cat.id, true, true, false]);
            }
        }

        console.log('✅ Seeding Completed Successfully!');
    } catch (error) {
        console.error('❌ Seeding Failed:', error);
    } finally {
        process.exit();
    }
}

seed();
