import { BaseRepository } from './BaseRepository';

export class SettingsRepository extends BaseRepository<any> {
    constructor() {
        super('settings');
    }

    async get(key: string): Promise<string | null> {
        try {
            const result = await this.query(
                'SELECT value FROM settings WHERE `key` = ?',
                [key]
            );
            return (result as any)?.[0]?.value || null;
        } catch {
            return null;
        }
    }

    async set(key: string, value: string): Promise<void> {
        try {
            await this.query(
                'INSERT INTO settings (`key`, value) VALUES (?, ?) ON DUPLICATE KEY UPDATE value = ?, updatedAt = NOW()',
                [key, value, value]
            );
        } catch (e) {
            console.error('Failed to save setting:', e);
        }
    }

    async getNumber(key: string, defaultValue: number = 0): Promise<number> {
        const val = await this.get(key);
        return val ? parseFloat(val) : defaultValue;
    }
}
