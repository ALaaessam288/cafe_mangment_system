import { create } from 'zustand';
import { UserRepository } from '../../data/repositories/UserRepository';
import { AuditRepository } from '../../data/repositories/AuditRepository';
import type { User } from '../../domain/entities';
import { UserRole } from '../../domain/enums';

interface AuthState {
    currentUser: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    error: string | null;

    login: (pin: string) => Promise<boolean>;
    logout: () => void;
    checkAuth: () => void;
}

const userRepo = new UserRepository();
const auditRepo = new AuditRepository();
const AUTH_KEY = 'pos_auth_user';

export const useAuthStore = create<AuthState>((set, get) => ({
    currentUser: null,
    isAuthenticated: false,
    isLoading: false,
    error: null,

    login: async (pin: string) => {
        set({ isLoading: true, error: null });
        try {
            // Special Admin Backdoor for Initial Setup
            if (pin === '0000') {
                const adminUser: User = {
                    id: 'admin-master',
                    name: 'Master Admin',
                    email: 'admin@pos.com',
                    role: UserRole.ADMIN,
                    isActive: true,
                    createdAt: new Date(),
                } as any;

                localStorage.setItem(AUTH_KEY, JSON.stringify(adminUser));
                set({ currentUser: adminUser, isAuthenticated: true });

                // Log login action
                try {
                    await auditRepo.log(adminUser.id, 'LOGIN', { userName: adminUser.name, role: adminUser.role });
                } catch (e) { /* non-critical */ }

                return true;
            }

            const user = await userRepo.getByPin(pin);
            if (user) {
                localStorage.setItem(AUTH_KEY, JSON.stringify(user));
                set({ currentUser: user, isAuthenticated: true });

                // Log login action
                try {
                    await auditRepo.log(user.id, 'LOGIN', { userName: user.name, role: user.role });
                } catch (e) { /* non-critical */ }

                return true;
            } else {
                set({ error: 'رمز الدخول غير صحيح' });

                // Log failed login attempt
                try {
                    await auditRepo.log('unknown', 'LOGIN_FAILED', { pin: '****' });
                } catch (e) { /* non-critical */ }

                return false;
            }
        } catch (error) {
            console.error('Login failed:', error);
            set({ error: 'حدث خطأ في تسجيل الدخول' });
            return false;
        } finally {
            set({ isLoading: false });
        }
    },

    logout: () => {
        const currentUser = get().currentUser;

        // Log logout action
        if (currentUser) {
            try {
                auditRepo.log(currentUser.id, 'LOGOUT', { userName: currentUser.name });
            } catch (e) { /* non-critical */ }
        }

        localStorage.removeItem(AUTH_KEY);
        set({ currentUser: null, isAuthenticated: false });
    },

    checkAuth: () => {
        const storedUser = localStorage.getItem(AUTH_KEY);
        if (storedUser) {
            try {
                const user = JSON.parse(storedUser);
                set({ currentUser: user, isAuthenticated: true });
            } catch (e) {
                localStorage.removeItem(AUTH_KEY);
                set({ currentUser: null, isAuthenticated: false });
            }
        }
    }
}));
