import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { useAuthStore } from './authStore';
import { TableStatus } from '../../domain/enums';
import { TableRepository, ProductRepository, InvoiceRepository, CategoryRepository, AuditRepository, KitchenRepository } from '../../data/repositories';
import { UserRepository } from '../../data/repositories/UserRepository';
import type { Table, Product, Invoice, Category, User } from '../../domain/entities';
import type { KitchenOrder } from '../../data/repositories/KitchenRepository';

interface AppState {
    // Tables
    tables: Table[];
    selectedTable: Table | null;

    // Categories
    categories: Category[];

    // Products
    products: Product[];

    // Current Invoice
    currentInvoice: Invoice | null;

    // All Invoices (History)
    allInvoices: Invoice[];
    kitchenOrders: KitchenOrder[]; // Active kitchen tickets
    viewMode: 'tables' | 'invoices' | 'expenses' | 'admin' | 'kitchen';
    adminTab: 'categories' | 'products' | 'tables' | 'users' | 'reports' | 'expenses' | 'security';
    theme: 'light' | 'dark';

    // Loading states
    isLoading: boolean;
    isProcessing: boolean;

    // Actions
    loadTables: () => Promise<void>;
    loadCategories: () => Promise<void>;
    loadProducts: () => Promise<void>;
    addTable: (tableData: Omit<Table, 'id' | 'createdAt' | 'updatedAt' | 'isDeleted' | 'isActive'>) => Promise<void>;

    updateTableStatus: (tableId: string, status: TableStatus) => Promise<void>;
    selectTable: (table: Table | null) => Promise<void>;
    addInvoiceItem: (product: Product) => Promise<void>;
    closeInvoice: () => Promise<void>;
    payInvoice: (invoiceId: string) => Promise<void>;
    serveInvoice: (invoiceId: string) => Promise<void>;
    sendOrder: () => Promise<void>;
    sendToKitchen: (isUrgent?: boolean, status?: any) => Promise<void>;

    setOrderUrgency: (orderId: string, isUrgent: boolean) => Promise<void>;
    markOrderReady: (orderId: string) => Promise<void>;
    finishOrder: (orderId: string) => Promise<void>;
    clearSelection: () => void;

    // Invoices History
    loadAllInvoices: () => Promise<void>;
    loadKitchenOrders: () => Promise<void>;
    setViewMode: (mode: 'tables' | 'invoices' | 'admin' | 'kitchen') => void;
    setAdminTab: (tab: 'categories' | 'products' | 'tables' | 'users' | 'reports' | 'security') => void;

    // Analytics
    getStats: () => { totalRevenue: number; totalOrders: number; averageOrderValue: number; totalCost: number; totalProfit: number };
    getTopSellingItems: () => { name: string; quantity: number; revenue: number }[];

    // Admin CRUD - Categories
    addCategory: (name: string, icon?: string, color?: string) => Promise<void>;
    updateCategory: (id: string, updates: Partial<Category>) => Promise<void>;
    deleteCategory: (id: string) => Promise<void>;

    // Admin CRUD - Products
    addProduct: (product: Omit<Product, 'id' | 'createdAt' | 'updatedAt' | 'isActive' | 'isDeleted'>) => Promise<void>;
    updateProduct: (id: string, updates: Partial<Product>) => Promise<void>;
    deleteProduct: (id: string) => Promise<void>;

    // Admin CRUD - Users
    updateUser: (id: string, updates: Partial<User>) => Promise<void>;
    deleteUser: (id: string) => Promise<void>;

    // Table Operations
    moveTable: (fromTableId: string, toTableId: string) => Promise<void>;
    mergeTables: (fromTableId: string, toTableId: string) => Promise<void>;

    // Admin CRUD - Tables
    updateTable: (id: string, updates: Partial<Table>) => Promise<void>;
    deleteTable: (id: string) => Promise<void>;

    // Real-time synchronization
    initRealtimeListeners: () => void;
    cleanupRealtimeListeners: () => void;

    // Audit Logging
    logAction: (action: string, details?: any, targetId?: string, targetType?: string) => Promise<void>;

    // Invoice Splitting
    splitInvoice: (invoiceId: string, itemIdsToMove: string[]) => Promise<void>;

    // Invoice Item Management
    removeInvoiceItems: (itemIds: string[]) => Promise<void>;
    updateItemQuantity: (itemId: string, delta: number) => Promise<void>;

    deleteInvoice: (id: string) => Promise<void>;
    updateInvoiceStatus: (invoiceId: string, status: any) => Promise<void>;
    toggleTheme: () => void;
}

const tableRepo = new TableRepository();
const productRepo = new ProductRepository();
const invoiceRepo = new InvoiceRepository();
const categoryRepo = new CategoryRepository();
const auditRepo = new AuditRepository();
const kitchenRepo = new KitchenRepository();

const formatDate = (date: Date) => date.toISOString().slice(0, 19).replace('T', ' ');

export const useStore = create<AppState>()(
    persist(
        (set, get) => ({
            tables: [],
            selectedTable: null,
            categories: [],
            products: [],
            currentInvoice: null,
            allInvoices: [],
            kitchenOrders: [],
            viewMode: 'tables',
            adminTab: 'categories',
            theme: 'light',
            isLoading: false,
            isProcessing: false,

            loadTables: async () => {
                set({ isLoading: true });
                try {
                    const tables = await tableRepo.getAll();
                    set({ tables });
                } catch (error) {
                    console.error('Failed to load tables:', error);
                } finally {
                    set({ isLoading: false });
                }
            },

            loadCategories: async () => {
                try {
                    const categories = await categoryRepo.getAll();
                    set({ categories });
                } catch (error) {
                    console.error('Failed to load categories:', error);
                }
            },

            loadProducts: async () => {
                try {
                    const products = await productRepo.getAll();
                    set({ products });
                } catch (error) {
                    console.error('Failed to load products:', error);
                }
            },

            addTable: async (tableData) => {
                const { tables } = get();
                const exists = tables.some(t => t.tableNumber === tableData.tableNumber && !t.isDeleted);
                if (exists) throw new Error('DUPLICATE_TABLE');

                set({ isProcessing: true });
                try {
                    await tableRepo.create({
                        ...tableData,
                        isActive: true,
                        isDeleted: false,
                        status: TableStatus.AVAILABLE,
                        createdAt: formatDate(new Date()),
                        updatedAt: formatDate(new Date()),
                    } as any);
                    await get().loadTables();
                    await get().logAction('ADD_TABLE', { tableNumber: tableData.tableNumber });
                } catch (error) {
                    console.error('Failed to add table:', error);
                    throw error;
                } finally {
                    set({ isProcessing: false });
                }
            },

            updateTableStatus: async (tableId, status) => {
                set({ isProcessing: true });
                try {
                    await tableRepo.update(tableId, { status });
                    await get().loadTables();
                } catch (error) {
                    console.error('Failed to update table status:', error);
                    throw error;
                } finally {
                    set({ isProcessing: false });
                }
            },

            selectTable: async (table) => {
                if (!table) {
                    set({ selectedTable: null, currentInvoice: null });
                    return;
                }

                set({ selectedTable: table, isLoading: true });
                try {
                    const invoices = await invoiceRepo.getByTable(table.id);
                    const activeStatuses = ['OPEN', 'READY', 'SERVED'];
                    const activeInvoice = invoices.find(inv => activeStatuses.includes(inv.status));

                    if (activeInvoice) {
                        const items = typeof activeInvoice.items === 'string'
                            ? JSON.parse(activeInvoice.items)
                            : activeInvoice.items || [];

                        set({
                            currentInvoice: { ...activeInvoice, items },
                            isLoading: false
                        });
                    } else {
                        const newInvoice: any = {
                            id: Math.random().toString(36).substr(2, 9),
                            invoiceNumber: `INV-${Date.now()}`,
                            tableId: table.id,
                            status: 'OPEN',
                            totalAmount: 0,
                            discount: 0,
                            tax: 0,
                            items: [],
                            isActive: true,
                            isDeleted: false,
                            createdAt: formatDate(new Date()),
                            updatedAt: formatDate(new Date()),
                            createdBy: (window as any).currentUser?.name || 'System',
                            isNew: true
                        };

                        set({
                            currentInvoice: newInvoice,
                            isLoading: false
                        });
                    }
                } catch (error) {
                    console.error('Failed to select table:', error);
                    set({ isLoading: false });
                }
            },

            addInvoiceItem: async (product) => {
                const { currentInvoice } = get();
                if (!currentInvoice) return;

                set({ isProcessing: true });
                try {
                    const items = [...(currentInvoice.items || [])];
                    const existingItem = items.find(item => item.productId === product.id && !item.isSent);

                    if (existingItem) {
                        existingItem.quantity = Number(existingItem.quantity) + 1;
                        existingItem.total = Number(existingItem.quantity) * Number(existingItem.price);
                    } else {
                        items.push({
                            id: Math.random().toString(36).substr(2, 9),
                            invoiceId: currentInvoice.id,
                            productId: product.id,
                            quantity: 1,
                            price: Number(product.price),
                            total: Number(product.price),
                            isSent: false
                        } as any);
                    }

                    const totalAmount = items.reduce((sum, item) => sum + Number(item.total), 0);
                    const updates: any = {
                        items: JSON.stringify(items),
                        totalAmount,
                        updatedAt: formatDate(new Date())
                    };

                    if (currentInvoice.status === 'READY' || currentInvoice.status === 'SERVED') {
                        updates.status = 'OPEN';
                    }

                    if (!(currentInvoice as any).isNew) {
                        await invoiceRepo.update(currentInvoice.id, updates);
                    }

                    set({
                        currentInvoice: {
                            ...currentInvoice,
                            items,
                            totalAmount,
                            status: updates.status || currentInvoice.status
                        }
                    });
                } catch (error) {
                    console.error('Failed to add invoice item:', error);
                } finally {
                    set({ isProcessing: false });
                }
            },

            closeInvoice: async () => {
                const { currentInvoice } = get();
                if (!currentInvoice) return;

                set({ isProcessing: true });
                try {
                    await invoiceRepo.update(currentInvoice.id, { status: 'CLOSED' as any });
                    if (currentInvoice.tableId) {
                        await tableRepo.update(currentInvoice.tableId, { status: TableStatus.AVAILABLE });
                    }
                    set({ currentInvoice: null, selectedTable: null });
                    await get().loadTables();
                    await get().loadAllInvoices();
                } catch (error) {
                    console.error('Failed to close invoice:', error);
                } finally {
                    set({ isProcessing: false });
                }
            },

            payInvoice: async (invoiceId) => {
                set({ isProcessing: true });
                try {
                    const invoice = get().allInvoices.find(inv => inv.id === invoiceId);
                    if (!invoice) throw new Error('Invoice not found');

                    await invoiceRepo.update(invoiceId, {
                        status: 'PAID' as any,
                        updatedAt: formatDate(new Date()),
                    } as any);

                    await tableRepo.update(invoice.tableId, {
                        status: TableStatus.AVAILABLE,
                    } as any);

                    await get().logAction('PAY_INVOICE', { invoiceId, amount: invoice.totalAmount });
                    await get().loadTables();
                    await get().loadAllInvoices();
                } catch (error) {
                    console.error('Failed to pay invoice:', error);
                    throw error;
                } finally {
                    set({ isProcessing: false });
                }
            },

            serveInvoice: async (invoiceId) => {
                await get().updateInvoiceStatus(invoiceId, 'SERVED');
            },

            sendOrder: async () => {
                const { currentInvoice, products } = get();
                if (!currentInvoice) return;

                // Robustly handle items whether they are currently an array or a JSON string
                const items = typeof currentInvoice.items === 'string'
                    ? JSON.parse(currentInvoice.items)
                    : (Array.isArray(currentInvoice.items) ? currentInvoice.items : []);

                const unsentItems = items.filter((i: any) => !i.isSent);

                if (unsentItems.length === 0) return;

                const hasPreparedItems = unsentItems.some((item: any) => {
                    const product = products.find(p => p.id === item.productId);
                    // Defensive check: default to true for preparation if product or flag is missing
                    return product ? (product.requiresPreparation !== false) : true;
                });

                if (hasPreparedItems) {
                    await get().sendToKitchen(false, 'OPEN');
                } else {
                    set({ isProcessing: true });
                    try {
                        const updatedItems = items.map((i: any) => ({ ...i, isSent: true }));
                        const invoiceData: any = {
                            items: JSON.stringify(updatedItems),
                            status: 'SERVED',
                            updatedAt: formatDate(new Date())
                        };

                        if ((currentInvoice as any).isNew) {
                            const invoiceToCreate = { ...currentInvoice, ...invoiceData };
                            delete (invoiceToCreate as any).isNew;
                            await invoiceRepo.create(invoiceToCreate);
                            await tableRepo.update(currentInvoice.tableId, { status: TableStatus.OCCUPIED });
                        } else {
                            await invoiceRepo.update(currentInvoice.id, invoiceData);
                        }

                        await get().loadTables();
                        await get().loadAllInvoices();
                        set({ selectedTable: null, currentInvoice: null });
                    } catch (error) {
                        console.error('Failed to send instant order:', error);
                    } finally {
                        set({ isProcessing: false });
                    }
                }
            },

            sendToKitchen: async (isUrgent = false, overrideStatus?: any) => {
                const { currentInvoice } = get();
                if (!currentInvoice) return;

                set({ isProcessing: true });
                try {
                    // Robustly handle items
                    const items = typeof currentInvoice.items === 'string'
                        ? JSON.parse(currentInvoice.items)
                        : (Array.isArray(currentInvoice.items) ? currentInvoice.items : []);

                    const unsentItems = items.filter((i: any) => !i.isSent);

                    if (unsentItems.length === 0) {
                        set({ selectedTable: null, currentInvoice: null });
                        return;
                    }

                    const updatedItems = items.map((i: any) => ({ ...i, isSent: true }));
                    const invoiceData: any = {
                        items: JSON.stringify(updatedItems),
                        totalAmount: currentInvoice.totalAmount,
                        updatedAt: formatDate(new Date())
                    };

                    if ((currentInvoice as any).isNew) {
                        const invoiceToCreate = { ...currentInvoice, ...invoiceData };
                        delete (invoiceToCreate as any).isNew;
                        await invoiceRepo.create(invoiceToCreate);
                        await tableRepo.update(currentInvoice.tableId, { status: TableStatus.OCCUPIED });
                        await get().loadTables();
                    } else {
                        await invoiceRepo.update(currentInvoice.id, invoiceData);
                    }

                    await kitchenRepo.create({
                        id: Math.random().toString(36).substr(2, 9),
                        invoiceId: currentInvoice.id,
                        tableId: currentInvoice.tableId,
                        items: JSON.stringify(unsentItems),
                        status: overrideStatus || 'OPEN',
                        isUrgent: isUrgent,
                        createdAt: formatDate(new Date()),
                        updatedAt: formatDate(new Date())
                    } as any);

                    await get().loadKitchenOrders();
                    set({ selectedTable: null, currentInvoice: null });
                } catch (error) {
                    console.error('Failed to send to kitchen:', error);
                } finally {
                    set({ isProcessing: false });
                }
            },

            loadKitchenOrders: async () => {
                try {
                    const orders = await kitchenRepo.getOpenOrders();
                    set({
                        kitchenOrders: orders.map(o => ({
                            ...o,
                            items: typeof o.items === 'string' ? JSON.parse(o.items) : o.items || []
                        }))
                    });
                } catch (error) {
                    console.error('Failed to load kitchen orders:', error);
                }
            },

            setOrderUrgency: async (orderId: string, isUrgent: boolean) => {
                try {
                    await kitchenRepo.update(orderId, {
                        isUrgent,
                        lastHurriedAt: isUrgent ? formatDate(new Date()) : null,
                        updatedAt: formatDate(new Date())
                    } as any);
                    await get().loadKitchenOrders();
                } catch (error) {
                    console.error('Failed to set order urgency:', error);
                }
            },

            markOrderReady: async (orderId: string) => {
                try {
                    await kitchenRepo.update(orderId, {
                        status: 'READY',
                        updatedAt: formatDate(new Date())
                    } as any);
                    await get().loadKitchenOrders();
                } catch (error) {
                    console.error('Failed to mark order ready:', error);
                }
            },

            finishOrder: async (orderId: string) => {
                try {
                    const order = get().kitchenOrders.find(o => o.id === orderId);
                    if (!order) return;

                    await kitchenRepo.update(orderId, {
                        status: 'SERVED',
                        updatedAt: formatDate(new Date())
                    } as any);

                    if (order.invoiceId) {
                        await get().updateInvoiceStatus(order.invoiceId, 'SERVED');
                    }

                    await get().loadKitchenOrders();
                } catch (error) {
                    console.error('Failed to finish order:', error);
                }
            },

            clearSelection: () => {
                set({ selectedTable: null, currentInvoice: null });
            },

            loadAllInvoices: async () => {
                set({ isLoading: true });
                try {
                    const invoices = await invoiceRepo.getAll();
                    set({
                        allInvoices: invoices.map(inv => ({
                            ...inv,
                            items: typeof inv.items === 'string' ? JSON.parse(inv.items) : inv.items || []
                        })).sort((a, b) => {
                            const dateA = new Date(a.createdAt).getTime();
                            const dateB = new Date(b.createdAt).getTime();
                            return dateB - dateA;
                        })
                    });
                } catch (error) {
                    console.error('Failed to load all invoices:', error);
                } finally {
                    set({ isLoading: false });
                }
            },

            setViewMode: (mode) => set({ viewMode: mode }),
            setAdminTab: (tab) => set({ adminTab: tab }),

            getStats: () => {
                const { allInvoices, products } = get();
                const paidInvoices = allInvoices.filter(i => (i.status as any) === 'PAID');
                let totalRevenue = 0, totalCost = 0;

                paidInvoices.forEach(inv => {
                    totalRevenue += Number(inv.totalAmount);
                    const items = Array.isArray(inv.items) ? inv.items : [];
                    items.forEach(item => {
                        const prod = products.find(p => p.id === item.productId);
                        if (prod) totalCost += Number(prod.costPrice) * Number(item.quantity);
                    });
                });

                const totalOrders = paidInvoices.length;
                const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
                const totalProfit = totalRevenue - totalCost;

                return { totalRevenue, totalOrders, averageOrderValue, totalCost, totalProfit };
            },

            getTopSellingItems: () => {
                const { allInvoices, products } = get();
                const paidInvoices = allInvoices.filter(i => (i.status as any) === 'PAID');
                const itemMap = new Map<string, { name: string; quantity: number; revenue: number }>();

                paidInvoices.forEach(inv => {
                    const items = Array.isArray(inv.items) ? inv.items : [];
                    items.forEach(item => {
                        const prodName = products.find(p => p.id === item.productId)?.name || 'منتج غير معروف';
                        const current = itemMap.get(item.productId) || { name: prodName, quantity: 0, revenue: 0 };
                        current.quantity += Number(item.quantity);
                        current.revenue += Number(item.total);
                        itemMap.set(item.productId, current);
                    });
                });

                return Array.from(itemMap.values()).sort((a, b) => b.quantity - a.quantity).slice(0, 5);
            },

            addCategory: async (name, icon, color) => {
                set({ isProcessing: true });
                try {
                    await categoryRepo.create({
                        name, icon, color, isActive: true, isDeleted: false,
                        createdAt: formatDate(new Date()), updatedAt: formatDate(new Date())
                    } as any);
                    await get().loadCategories();
                    await get().logAction('ADD_CATEGORY', { name, icon });
                } catch (error) {
                    console.error('Failed to add category:', error);
                } finally {
                    set({ isProcessing: false });
                }
            },

            updateCategory: async (id, updates) => {
                set({ isProcessing: true });
                try {
                    await categoryRepo.update(id, { ...updates, updatedAt: formatDate(new Date()) } as any);
                    await get().loadCategories();
                } catch (error) {
                    console.error('Failed to update category:', error);
                } finally {
                    set({ isProcessing: false });
                }
            },

            deleteCategory: async (id) => {
                set({ isProcessing: true });
                try {
                    const cat = get().categories.find(c => c.id === id);
                    await categoryRepo.softDelete(id);
                    await get().loadCategories();
                    await get().logAction('DELETE_CATEGORY', { id, name: cat?.name });
                } catch (error) {
                    console.error('Failed to delete category:', error);
                } finally {
                    set({ isProcessing: false });
                }
            },

            addProduct: async (productData) => {
                set({ isProcessing: true });
                try {
                    await productRepo.create({
                        ...productData, isActive: true, isDeleted: false,
                        createdAt: formatDate(new Date()), updatedAt: formatDate(new Date()),
                    } as any);
                    await get().loadProducts();
                    await get().logAction('ADD_PRODUCT', { name: productData.name });
                } catch (error) {
                    console.error('Failed to add product:', error);
                } finally {
                    set({ isProcessing: false });
                }
            },

            updateProduct: async (id, updates) => {
                set({ isProcessing: true });
                try {
                    await productRepo.update(id, { ...updates, updatedAt: formatDate(new Date()) } as any);
                    await get().loadProducts();
                } catch (error) {
                    console.error('Failed to update product:', error);
                } finally {
                    set({ isProcessing: false });
                }
            },

            deleteProduct: async (id) => {
                set({ isProcessing: true });
                try {
                    const prod = get().products.find(p => p.id === id);
                    await productRepo.softDelete(id);
                    await get().loadProducts();
                    await get().logAction('DELETE_PRODUCT', { id, name: prod?.name });
                } catch (error) {
                    console.error('Failed to delete product:', error);
                } finally {
                    set({ isProcessing: false });
                }
            },

            moveTable: async (fromTableId, toTableId) => {
                set({ isProcessing: true });
                try {
                    const fromInvoices = await invoiceRepo.getByTable(fromTableId);
                    const openInvoice = fromInvoices.find(inv => inv.status === 'OPEN');
                    if (openInvoice) {
                        await invoiceRepo.update(openInvoice.id, { tableId: toTableId });
                        await tableRepo.update(fromTableId, { status: TableStatus.AVAILABLE });
                        await tableRepo.update(toTableId, { status: TableStatus.OCCUPIED });
                        await get().loadTables();
                        await get().logAction('MOVE_TABLE', { fromTableId, toTableId });
                    }
                } catch (error) {
                    console.error('Failed to move table:', error);
                } finally {
                    set({ isProcessing: false });
                }
            },

            mergeTables: async (fromTableId, toTableId) => {
                set({ isProcessing: true });
                try {
                    const fromInvoices = await invoiceRepo.getByTable(fromTableId);
                    const toInvoices = await invoiceRepo.getByTable(toTableId);
                    const fromInv = fromInvoices.find(inv => inv.status === 'OPEN');
                    const toInv = toInvoices.find(inv => inv.status === 'OPEN');

                    if (fromInv && toInv) {
                        const fromItems = typeof fromInv.items === 'string' ? JSON.parse(fromInv.items) : fromInv.items || [];
                        const toItems = typeof toInv.items === 'string' ? JSON.parse(toInv.items) : toInv.items || [];
                        const mergedItems = [...toItems, ...fromItems];
                        const totalAmount = mergedItems.reduce((sum, item) => sum + Number(item.total), 0);
                        await invoiceRepo.update(toInv.id, { items: JSON.stringify(mergedItems), totalAmount } as any);
                        await invoiceRepo.softDelete(fromInv.id);
                        await tableRepo.update(fromTableId, { status: TableStatus.AVAILABLE });
                        await get().loadTables();
                        await get().logAction('MERGE_TABLES', { fromTableId, toTableId });
                    }
                } catch (error) {
                    console.error('Failed to merge tables:', error);
                } finally {
                    set({ isProcessing: false });
                }
            },

            updateTable: async (id, updates) => {
                set({ isProcessing: true });
                try {
                    await tableRepo.update(id, { ...updates, updatedAt: formatDate(new Date()) } as any);
                    await get().loadTables();
                } catch (error) {
                    console.error('Failed to update table:', error);
                } finally {
                    set({ isProcessing: false });
                }
            },

            deleteTable: async (id) => {
                set({ isProcessing: true });
                try {
                    const table = get().tables.find(t => t.id === id);
                    await tableRepo.softDelete(id);
                    await get().loadTables();
                    await get().logAction('DELETE_TABLE', { id, tableNumber: table?.tableNumber });
                } catch (error) {
                    console.error('Failed to delete table:', error);
                } finally {
                    set({ isProcessing: false });
                }
            },

            updateUser: async (id, updates) => {
                set({ isProcessing: true });
                try {
                    const userRepo = new UserRepository();
                    await userRepo.update(id, { ...updates, updatedAt: formatDate(new Date()) } as any);
                } catch (error) {
                    console.error('Failed to update user:', error);
                } finally {
                    set({ isProcessing: false });
                }
            },

            deleteUser: async (id) => {
                set({ isProcessing: true });
                try {
                    const userRepo = new UserRepository();
                    await userRepo.softDelete(id);
                } catch (error) {
                    console.error('Failed to delete user:', error);
                } finally {
                    set({ isProcessing: false });
                }
            },

            initRealtimeListeners: () => {
                get().cleanupRealtimeListeners();
                const unsubTables = tableRepo.subscribe((tables) => {
                    set({ tables: tables.sort((a, b) => a.tableNumber.localeCompare(b.tableNumber, undefined, { numeric: true })) });
                    const { selectedTable } = get();
                    if (selectedTable) {
                        const updatedSelected = tables.find(t => t.id === selectedTable.id);
                        if (updatedSelected) set({ selectedTable: updatedSelected });
                    }
                });
                const unsubCategories = categoryRepo.subscribe((categories) => set({ categories }));
                const unsubProducts = productRepo.subscribe((products) => set({ products }));
                const unsubInvoices = invoiceRepo.subscribe((invoices) => {
                    set({
                        allInvoices: invoices.map(inv => ({
                            ...inv,
                            items: typeof inv.items === 'string' ? JSON.parse(inv.items) : inv.items || []
                        })).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                    });
                });
                const unsubKitchen = kitchenRepo.subscribe((orders) => {
                    set({
                        kitchenOrders: orders.map(o => ({
                            ...o,
                            items: typeof o.items === 'string' ? JSON.parse(o.items) : o.items || []
                        }))
                    });
                });
                get().loadKitchenOrders();
                (window as any)._posUnsubscribes = [unsubTables, unsubCategories, unsubProducts, unsubInvoices, unsubKitchen];
            },

            cleanupRealtimeListeners: () => {
                const unsubscribes = (window as any)._posUnsubscribes || [];
                unsubscribes.forEach((unsub: any) => unsub && unsub());
                (window as any)._posUnsubscribes = [];
            },

            splitInvoice: async (invoiceId, itemIdsToMove) => {
                set({ isProcessing: true });
                try {
                    const allInvoices = await invoiceRepo.getAll();
                    const sourceInv = allInvoices.find(inv => inv.id === invoiceId);
                    if (!sourceInv) throw new Error('Source invoice not found');

                    const sourceItems = typeof sourceInv.items === 'string' ? JSON.parse(sourceInv.items) : sourceInv.items || [];
                    const itemsToMove = sourceItems.filter((item: any) => itemIdsToMove.includes(item.id));
                    const remainingItems = sourceItems.filter((item: any) => !itemIdsToMove.includes(item.id));

                    if (itemsToMove.length === 0) return;

                    const newInvoice: any = {
                        id: Math.random().toString(36).substr(2, 9),
                        invoiceNumber: `SPLIT-${Date.now()}`,
                        tableId: sourceInv.tableId,
                        status: 'OPEN',
                        totalAmount: itemsToMove.reduce((sum: number, item: any) => sum + Number(item.total), 0),
                        items: JSON.stringify(itemsToMove),
                        isActive: true, isDeleted: false,
                        createdAt: formatDate(new Date()), updatedAt: formatDate(new Date()),
                        createdBy: (window as any).currentUser?.name || 'System'
                    };

                    await invoiceRepo.create(newInvoice);
                    await invoiceRepo.update(invoiceId, {
                        items: JSON.stringify(remainingItems),
                        totalAmount: remainingItems.reduce((sum: number, item: any) => sum + Number(item.total), 0)
                    } as any);

                    await get().logAction('SPLIT_INVOICE', { sourceInvoiceId: invoiceId, movedItemCount: itemsToMove.length });
                    await get().loadAllInvoices();
                    const { selectedTable } = get();
                    if (selectedTable && selectedTable.id === sourceInv.tableId) await get().selectTable(selectedTable);
                } catch (error) {
                    console.error('Failed to split invoice:', error);
                } finally {
                    set({ isProcessing: false });
                }
            },

            removeInvoiceItems: async (itemIds) => {
                const { currentInvoice } = get();
                if (!currentInvoice) return;
                set({ isProcessing: true });
                try {
                    const items = typeof currentInvoice.items === 'string' ? JSON.parse(currentInvoice.items) : (currentInvoice.items || []);
                    const updatedItems = items.filter((item: any) => !itemIds.includes(item.id));
                    const totalAmount = updatedItems.reduce((sum: number, item: any) => sum + Number(item.total), 0);
                    await invoiceRepo.update(currentInvoice.id, { items: JSON.stringify(updatedItems), totalAmount, updatedAt: formatDate(new Date()) } as any);
                    set({ currentInvoice: { ...currentInvoice, items: updatedItems, totalAmount } });
                } catch (error) {
                    console.error('Failed to remove invoice items:', error);
                } finally {
                    set({ isProcessing: false });
                }
            },

            updateItemQuantity: async (itemId, delta) => {
                const { currentInvoice } = get();
                if (!currentInvoice) return;

                // Optimistic UI update for immediate feedback
                const items = typeof currentInvoice.items === 'string' ? JSON.parse(currentInvoice.items) : (currentInvoice.items || []);
                const itemIndex = items.findIndex((i: any) => i.id === itemId);
                if (itemIndex === -1) return;

                const item = { ...items[itemIndex] };
                const newQuantity = Math.max(1, Number(item.quantity) + delta);

                if (newQuantity === item.quantity) return; // No change

                item.quantity = newQuantity;
                item.total = newQuantity * Number(item.price);
                items[itemIndex] = item;

                const totalAmount = items.reduce((sum: number, i: any) => sum + Number(i.total), 0);

                // Update state immediately (optimistic)
                set({ currentInvoice: { ...currentInvoice, items, totalAmount } });

                // Sync with DB in background (debouncing could be added here for heavy load)
                try {
                    await invoiceRepo.update(currentInvoice.id, {
                        items: JSON.stringify(items),
                        totalAmount,
                        updatedAt: formatDate(new Date())
                    } as any);
                } catch (error) {
                    console.error('Failed to update item quantity:', error);
                    // Revert on failure? Ideally yes, but simpler for now just log
                }
            },

            deleteInvoice: async (id) => {
                set({ isProcessing: true });
                try {
                    await invoiceRepo.softDelete(id);
                    await get().loadAllInvoices();
                    await get().logAction('DELETE_INVOICE', { id });
                } catch (error) {
                    console.error('Failed to delete invoice:', error);
                } finally {
                    set({ isProcessing: false });
                }
            },

            updateInvoiceStatus: async (invoiceId, status) => {
                set({ isProcessing: true });
                try {
                    const inv = get().allInvoices.find(i => i.id === invoiceId);
                    const updates: any = { status, updatedAt: formatDate(new Date()) };
                    if (inv) updates.tableId = inv.tableId;

                    await invoiceRepo.update(invoiceId, updates);
                    await get().logAction('UPDATE_INVOICE_STATUS', { invoiceId, status });
                    await get().loadAllInvoices();

                    const { selectedTable } = get();
                    if (selectedTable && inv && inv.tableId === selectedTable.id) {
                        const invoices = await invoiceRepo.getByTable(selectedTable.id);
                        const openInvoice = invoices.find(i => i.status === 'OPEN' || i.status === 'READY' || i.status === 'SERVED');
                        if (openInvoice && openInvoice.id === invoiceId) {
                            set({ currentInvoice: { ...openInvoice, items: typeof openInvoice.items === 'string' ? JSON.parse(openInvoice.items) : openInvoice.items } });
                        }
                    }
                } catch (error) {
                    console.error('Failed to update invoice status:', error);
                } finally {
                    set({ isProcessing: false });
                }
            },

            logAction: async (action, details, targetId, targetType) => {
                const { currentUser } = useAuthStore.getState();
                if (!currentUser) return;
                try {
                    await auditRepo.log(currentUser.id, action, details, targetId, targetType);
                } catch (error) {
                    console.error('Failed to log action:', error);
                }
            },

            toggleTheme: () => {
                const newTheme = get().theme === 'light' ? 'dark' : 'light';
                set({ theme: newTheme });
                document.documentElement.classList.toggle('dark', newTheme === 'dark');
            },
        }),
        { name: 'wanas-cafe-storage' }
    )
);
