const { query } = require('./database.cjs');

async function check() {
    try {
        const columns = await query('SHOW COLUMNS FROM invoices');
        console.log('--- invoices ---');
        columns.forEach(c => console.log(c.Field));

        const itemColumns = await query('SHOW COLUMNS FROM invoice_items');
        console.log('--- invoice_items ---');
        itemColumns.forEach(c => console.log(c.Field));
    } catch (error) {
        console.error('Check failed:', error);
    } finally {
        process.exit();
    }
}

check();
