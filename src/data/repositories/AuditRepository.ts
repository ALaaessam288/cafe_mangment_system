import { BaseRepository } from './BaseRepository';

export interface AuditLog {
    id: string;
    userId: string;
    action: string;
    details?: string;
    targetId?: string;
    targetType?: string;
    createdAt: Date;
}

export class AuditRepository extends BaseRepository<AuditLog> {
    constructor() {
        super('audit_logs');
    }

    async log(userId: string, action: string, details?: any, targetId?: string, targetType?: string) {
        return this.create({
            userId,
            action,
            details: details ? JSON.stringify(details) : null,
            targetId: targetId || null,
            targetType: targetType || null,
            createdAt: new Date(), // this will be stripped by main.cjs anyway, but date formatting isn't the issue here
        } as any);
    }

    async getByUserId(userId: string) {
        return this.query(
            `SELECT a.*, u.name as userName FROM audit_logs a 
             LEFT JOIN users u ON a.userId = u.id 
             WHERE a.userId = ? ORDER BY a.createdAt DESC`,
            [userId]
        );
    }

    async getRecent(limit: number = 50) {
        return this.query(
            `SELECT a.*, u.name as userName FROM audit_logs a 
             LEFT JOIN users u ON a.userId = u.id 
             ORDER BY a.createdAt DESC LIMIT ?`,
            [limit]
        );
    }
}
