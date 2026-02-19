import { BaseRepository } from './BaseRepository';
import type { User } from '../../domain/entities';

export class UserRepository extends BaseRepository<User> {
    constructor() {
        super('users');
    }

    async getByPin(pin: string): Promise<User | null> {
        const users = await this.query(
            `SELECT * FROM users WHERE pin = ? AND isDeleted = 0 AND isActive = 1`,
            [pin]
        );
        return (users as User[]).length > 0 ? (users as User[])[0] : null;
    }

    async getByEmail(email: string): Promise<User | null> {
        const users = await this.query(
            `SELECT * FROM users WHERE email = ? AND isDeleted = 0`,
            [email]
        );
        return (users as User[]).length > 0 ? (users as User[])[0] : null;
    }
}
