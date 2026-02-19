const { app, BrowserWindow, ipcMain, dialog } = require('electron');

const path = require('path');
const { initDatabase, query } = require('./database.cjs');
const express = require('express');
const cors = require('cors');

// Safely determine if we are in development mode
const getIsDev = () => {
    try {
        return app && !app.isPackaged;
    } catch (e) {
        return true; // Fallback to dev if app is not available during early check
    }
};

const expressApp = express();
expressApp.use(cors());
expressApp.use(express.json());

const clients = new Set();

function sendToAll(event, data) {
    // Electron Windows
    BrowserWindow.getAllWindows().forEach(win => {
        win.webContents.send(event, data);
    });
    // SSE Clients
    clients.forEach(client => {
        client.res.write(`data: ${JSON.stringify({ event, data })}\n\n`);
    });
}

const processRow = (row) => {
    const processed = { ...row };
    for (const key in processed) {
        const val = processed[key];
        if (typeof val === 'string') {
            const trimmed = val.trim();
            if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
                try { processed[key] = JSON.parse(trimmed); } catch (e) { }
            } else if (['totalAmount', 'price', 'total', 'quantity', 'discount', 'tax', 'capacity'].includes(key)) {
                processed[key] = Number(val);
            }
        }
    }
    return processed;
};

// Express Endpoints
expressApp.get('/api/db/getAll/:collection', async (req, res) => {
    try {
        const { collection } = req.params;
        const includeDeleted = req.query.includeDeleted === 'true';
        const sql = includeDeleted
            ? `SELECT * FROM \`${collection}\``
            : `SELECT * FROM \`${collection}\` WHERE isDeleted = 0`;
        const results = await query(sql);
        res.json(results.map(row => processRow(row)));
    } catch (err) { res.status(500).json({ error: err.message }); }
});

expressApp.get('/api/db/getById/:collection/:id', async (req, res) => {
    try {
        const { collection, id } = req.params;
        const results = await query(`SELECT * FROM \`${collection}\` WHERE id = ?`, [id]);
        res.json(results.length > 0 ? processRow(results[0]) : null);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

expressApp.post('/api/db/create/:collection', async (req, res) => {
    try {
        const { collection } = req.params;
        const data = req.body;
        const id = data.id || require('crypto').randomUUID();
        const docData = { ...data, id, isDeleted: 0 };
        delete docData.createdAt;
        delete docData.updatedAt;

        const dbData = { ...docData };
        for (const key in dbData) {
            if (typeof dbData[key] === 'object' && dbData[key] !== null) {
                dbData[key] = JSON.stringify(dbData[key]);
            }
        }

        const keys = Object.keys(dbData);
        const values = Object.values(dbData);
        const sql = `INSERT INTO \`${collection}\` (${keys.map(k => `\`${k}\``).join(', ')}) VALUES (${keys.map(() => '?').join(', ')})`;

        await query(sql, values);
        sendToAll(`db:change:${collection}`, { type: 'create', id, data: docData });
        res.json({ id });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

expressApp.put('/api/db/update/:collection/:id', async (req, res) => {
    try {
        const { collection, id } = req.params;
        const data = req.body;
        const updateData = { ...data };
        delete updateData.updatedAt;
        delete updateData.id;
        delete updateData.createdAt;

        const dbUpdateData = { ...updateData };
        for (const key in dbUpdateData) {
            if (typeof dbUpdateData[key] === 'object' && dbUpdateData[key] !== null) {
                dbUpdateData[key] = JSON.stringify(dbUpdateData[key]);
            }
        }

        const keys = Object.keys(dbUpdateData);
        if (keys.length > 0) {
            const values = [...Object.values(dbUpdateData), id];
            const sql = `UPDATE \`${collection}\` SET ${keys.map(k => `\`${k}\` = ?`).join(', ')} WHERE id = ?`;
            await query(sql, values);
        }

        sendToAll(`db:change:${collection}`, { type: 'update', id, data: updateData });
        res.json({ success: true });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

expressApp.delete('/api/db/delete/:collection/:id', async (req, res) => {
    try {
        const { collection, id } = req.params;
        const isHard = req.query.isHard === 'true';
        if (isHard) {
            await query(`DELETE FROM \`${collection}\` WHERE id = ?`, [id]);
        } else {
            await query(`UPDATE \`${collection}\` SET isDeleted = 1 WHERE id = ?`, [id]);
        }
        sendToAll(`db:change:${collection}`, { type: 'delete', id });
        res.json({ success: true });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

expressApp.post('/api/db/query', async (req, res) => {
    try {
        const { sql, params } = req.body;
        const results = await query(sql, params);
        if (Array.isArray(results)) {
            res.json(results.map(row => processRow(row)));
        } else {
            res.json(results);
        }
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// SSE for real-time updates on mobile/web
expressApp.get('/api/db/events', (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    const client = { res };
    clients.add(client);

    req.on('close', () => {
        clients.delete(client);
    });
});

const PORT = 3001;
expressApp.listen(PORT, '0.0.0.0', () => {
    console.log(`Mobile API Server running on port ${PORT}`);
});

function createWindow() {
    const mainWindow = new BrowserWindow({
        width: 1200,
        height: 800,
        backgroundColor: '#1A1A1A',
        webPreferences: {
            preload: path.join(__dirname, 'preload.cjs'),
            nodeIntegration: false,
            contextIsolation: true,
        },
    });

    // Confirmation on exit
    mainWindow.on('close', (e) => {
        try {
            const choice = dialog.showMessageBoxSync(mainWindow, {
                type: 'question',
                buttons: ['لا', 'نعم'],
                defaultId: 1,
                title: 'تأكيد الخروج',
                message: 'هل أنت متأكد من رغبتك في إغلاق البرنامج؟ قد تفقد البيانات غير المحفوظة.',
                cancelId: 0,
            });

            if (choice === 0) {
                e.preventDefault();
            }
        } catch (err) {
            console.error('Failed to show exit dialog:', err);
        }
    });

    if (getIsDev()) {
        mainWindow.loadURL('http://localhost:5173').catch(() => {
            console.log('Failed to load localhost, trying dist file...');
            mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
        });
        mainWindow.webContents.openDevTools();
    } else {
        mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
    }
}

app.whenReady().then(async () => {
    try {
        await initDatabase();
        console.log('Database system ready.');
    } catch (err) {
        console.error('Database failed to initialize:', err);
    }

    if (process.argv.includes('--no-window')) {
        console.log('Running in server-only mode (No window).');
    } else {
        createWindow();
    }

    // Database IPC Handlers
    ipcMain.handle('db:getAll', async (event, collectionName, includeDeleted = false) => {
        const sql = includeDeleted
            ? `SELECT * FROM \`${collectionName}\``
            : `SELECT * FROM \`${collectionName}\` WHERE isDeleted = 0`;
        const results = await query(sql);
        return results.map(row => processRow(row));
    });

    ipcMain.handle('db:getById', async (event, collectionName, id) => {
        const results = await query(`SELECT * FROM \`${collectionName}\` WHERE id = ?`, [id]);
        return results.length > 0 ? processRow(results[0]) : null;
    });

    ipcMain.handle('db:create', async (event, collectionName, data) => {
        const id = data.id || require('crypto').randomUUID();
        const docData = { ...data, id, isDeleted: 0 };
        delete docData.createdAt;
        delete docData.updatedAt;

        const dbData = { ...docData };
        for (const key in dbData) {
            if (typeof dbData[key] === 'object' && dbData[key] !== null) {
                dbData[key] = JSON.stringify(dbData[key]);
            }
        }

        const keys = Object.keys(dbData);
        const values = Object.values(dbData);
        const sql = `INSERT INTO \`${collectionName}\` (${keys.map(k => `\`${k}\``).join(', ')}) VALUES (${keys.map(() => '?').join(', ')})`;

        await query(sql, values);
        sendToAll(`db:change:${collectionName}`, { type: 'create', id, data: docData });
        return id;
    });

    ipcMain.handle('db:update', async (event, collectionName, id, data) => {
        const updateData = { ...data };
        delete updateData.updatedAt;
        delete updateData.id;
        delete updateData.createdAt;

        const dbUpdateData = { ...updateData };
        for (const key in dbUpdateData) {
            if (typeof dbUpdateData[key] === 'object' && dbUpdateData[key] !== null) {
                dbUpdateData[key] = JSON.stringify(dbUpdateData[key]);
            }
        }

        const keys = Object.keys(dbUpdateData);
        if (keys.length > 0) {
            const values = [...Object.values(dbUpdateData), id];
            const sql = `UPDATE \`${collectionName}\` SET ${keys.map(k => `\`${k}\` = ?`).join(', ')} WHERE id = ?`;
            await query(sql, values);
        }

        sendToAll(`db:change:${collectionName}`, { type: 'update', id, data: updateData });
    });

    ipcMain.handle('db:delete', async (event, collectionName, id, isHard = false) => {
        if (isHard) {
            await query(`DELETE FROM \`${collectionName}\` WHERE id = ?`, [id]);
        } else {
            await query(`UPDATE \`${collectionName}\` SET isDeleted = 1 WHERE id = ?`, [id]);
        }
        sendToAll(`db:change:${collectionName}`, { type: 'delete', id });
    });

    ipcMain.handle('db:query', async (event, sql, params) => {
        const results = await query(sql, params);
        if (Array.isArray(results)) {
            return results.map(row => processRow(row));
        }
        return results;
    });

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});
