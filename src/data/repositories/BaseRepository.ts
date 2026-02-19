/**
 * Generic Repository - The Foundation of Anti-Gravity Clean Architecture
 * Handles all CRUD operations with MySQL via Electron IPC or HTTP API
 */
export class BaseRepository<T extends { id?: string }> {
    protected collectionName: string;
    private apiBase: string;

    constructor(collectionName: string) {
        this.collectionName = collectionName;
        // Build API base from current location (for mobile/PWA usage)
        const host = window.location.hostname;
        this.apiBase = `http://${host}:3001/api/db`;
    }

    private isElectron(): boolean {
        const isElectron = !!(window as any).electron?.db;
        console.log(`[BaseRepository] System Mode: ${isElectron ? 'Electron/Desktop' : 'Browser/Mobile API'}`);
        return isElectron;
    }

    /**
     * Create - Add new document
     */
    async create(data: Omit<T, 'id'>): Promise<string> {
        if (this.isElectron()) {
            return await (window as any).electron.db.invoke('db:create', this.collectionName, data);
        } else {
            const res = await fetch(`${this.apiBase}/create/${this.collectionName}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            const result = await res.json();
            return result.id;
        }
    }

    /**
     * Read - Get by ID
     */
    async getById(id: string): Promise<T | null> {
        if (this.isElectron()) {
            return await (window as any).electron.db.invoke('db:getById', this.collectionName, id);
        } else {
            const res = await fetch(`${this.apiBase}/getById/${this.collectionName}/${id}`);
            return await res.json();
        }
    }

    /**
     * Read - Get all
     */
    async getAll(includeDeleted = false): Promise<T[]> {
        if (this.isElectron()) {
            return await (window as any).electron.db.invoke('db:getAll', this.collectionName, includeDeleted);
        } else {
            const res = await fetch(`${this.apiBase}/getAll/${this.collectionName}?includeDeleted=${includeDeleted}`);
            return await res.json();
        }
    }

    /**
     * Update - Update document
     */
    async update(id: string, data: Partial<T>): Promise<void> {
        if (this.isElectron()) {
            await (window as any).electron.db.invoke('db:update', this.collectionName, id, data);
        } else {
            await fetch(`${this.apiBase}/update/${this.collectionName}/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
        }
    }

    /**
     * Soft Delete - Mark as deleted
     */
    async softDelete(id: string): Promise<void> {
        await this.update(id, { isDeleted: true } as any);
    }

    /**
     * Hard Delete - Permanently remove
     */
    async hardDelete(id: string): Promise<void> {
        if (this.isElectron()) {
            await (window as any).electron.db.invoke('db:delete', this.collectionName, id, true);
        } else {
            await fetch(`${this.apiBase}/delete/${this.collectionName}/${id}?isHard=true`, { method: 'DELETE' });
        }
    }

    /**
     * Activate/Deactivate
     */
    async setActive(id: string, isActive: boolean): Promise<void> {
        await this.update(id, { isActive } as any);
    }

    /**
     * Query with custom SQL or simple filters
     */
    async query(sql: string, params?: any[]): Promise<T[]> {
        if (this.isElectron()) {
            return await (window as any).electron.db.invoke('db:query', sql, params);
        } else {
            const res = await fetch(`${this.apiBase}/query`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ sql, params })
            });
            return await res.json();
        }
    }

    /**
     * Subscribe - Real-time listener
     */
    subscribe(callback: (data: T[]) => void, includeDeleted = false): () => void {
        if (this.isElectron()) {
            const handler = async () => {
                const data = await this.getAll(includeDeleted);
                callback(data);
            };
            (window as any).electron.db.on(`db:change:${this.collectionName}`, handler);
            this.getAll(includeDeleted).then(callback);
            return () => {
                (window as any).electron.db.removeListener(`db:change:${this.collectionName}`, handler);
            };
        } else {
            // Browser SSE implementation
            const eventSource = (window as any)._posEventSource || new EventSource(`${this.apiBase}/events`);
            (window as any)._posEventSource = eventSource;

            const handler = (e: MessageEvent) => {
                const { event } = JSON.parse(e.data);
                if (event === `db:change:${this.collectionName}`) {
                    this.getAll(includeDeleted).then(callback);
                }
            };

            eventSource.addEventListener('message', handler);
            this.getAll(includeDeleted).then(callback);

            return () => {
                eventSource.removeEventListener('message', handler);
                // Note: We don't close eventSource here as other subscriptions might use it
            };
        }
    }

    /**
     * Subscribe - Real-time listener for single document
     */
    subscribeById(id: string, callback: (data: T | null) => void): () => void {
        if (this.isElectron()) {
            const handler = async (change: any) => {
                if (change.id === id) {
                    const data = await this.getById(id);
                    callback(data);
                }
            };
            (window as any).electron.db.on(`db:change:${this.collectionName}`, handler);
            this.getById(id).then(callback);
            return () => {
                (window as any).electron.db.removeListener(`db:change:${this.collectionName}`, handler);
            };
        } else {
            const eventSource = (window as any)._posEventSource || new EventSource(`${this.apiBase}/events`);
            (window as any)._posEventSource = eventSource;

            const handler = (e: MessageEvent) => {
                const { event, data } = JSON.parse(e.data);
                if (event === `db:change:${this.collectionName}` && data.id === id) {
                    this.getById(id).then(callback);
                }
            };

            eventSource.addEventListener('message', handler);
            this.getById(id).then(callback);

            return () => {
                eventSource.removeEventListener('message', handler);
            };
        }
    }
}
