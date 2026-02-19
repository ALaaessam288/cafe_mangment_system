import React, { useEffect } from 'react';
import { useAuthStore } from '../hooks/authStore';
import { useStore } from '../hooks/useStore';
import { UserRole } from '../../domain/enums';
import { CashierDashboard } from '../pages/CashierDashboard';
import { AdminDashboard } from '../pages/AdminDashboard';
import { KitchenView } from '../pages/KitchenView';
import { LoginPage } from '../pages/LoginPage';
import { Toaster } from 'react-hot-toast';
import { GlobalConfirmation } from '../components/GlobalConfirmation';
import { NotificationManager } from '../components/NotificationManager';

export const MainLayout: React.FC = () => {
    const { viewMode, setViewMode, theme } = useStore();
    const { isAuthenticated, checkAuth, currentUser } = useAuthStore();

    // Check Auth
    useEffect(() => {
        checkAuth();
    }, []);

    // Sync Theme
    useEffect(() => {
        if (theme === 'dark') {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    }, [theme]);

    // Strict Role Redirection
    useEffect(() => {
        if (!isAuthenticated || !currentUser) return;

        if (currentUser.role === UserRole.CHEF) {
            setViewMode('kitchen');
        } else if (currentUser.role === UserRole.CASHIER || currentUser.role === UserRole.SUPERVISOR) {
            // Cashiers and Supervisors should not see Kitchen or Admin by default, 
            // but we allow them to stay on 'tables' or 'invoices' tabs of CashierDashboard.
            // If they are somehow in 'admin' or 'kitchen' mode, force them back?
            // User request: "if casher or supervisor display only casher dahboard"
            // So we prevent them from accessing 'kitchen' or 'admin' viewModes?

            // Let's implement strict guarding:
            // Allow ADMIN, CASHIER, SUPERVISOR and CHEF to access 'kitchen' view
            // Only restrict 'admin' view strictly to ADMIN
            if (viewMode === 'admin') {
                setViewMode('tables');
            }
        }
    }, [isAuthenticated, currentUser, viewMode, setViewMode]);

    if (!isAuthenticated) {
        return (
            <>
                <Toaster position="top-center" />
                <LoginPage />
            </>
        );
    }

    // View Rendering Logic
    const renderView = () => {
        // 1. Chef is locked to Kitchen
        if (currentUser?.role === UserRole.CHEF) {
            return <KitchenView />;
        }

        // 2. Admin View (Only for Admins)
        if (viewMode === 'admin') {
            if (currentUser?.role === UserRole.ADMIN) {
                return <AdminDashboard />;
            } else {
                // Fallback for non-admins trying to access admin
                return <CashierDashboard />;
            }
        }

        // 3. Kitchen View (Accessible by Admin, Chef, Cashier, Supervisor)
        if (viewMode === 'kitchen') {
            return <KitchenView />;
        }

        // 4. Default: Cashier Dashboard (Tables/Invoices)
        return <CashierDashboard />;
    };

    return (
        <>
            <Toaster
                position="top-center"
                containerStyle={{ zIndex: 99999 }}
                toastOptions={{
                    duration: 4000,
                    style: {
                        background: 'var(--surface-1)',
                        color: 'var(--text-primary)',
                        border: '1px solid var(--border-color)',
                        borderRadius: '1rem',
                        fontFamily: 'Cairo, sans-serif',
                        fontWeight: '700',
                        fontSize: '0.875rem',
                        direction: 'rtl',
                        boxShadow: '0 12px 24px -4px rgba(0, 0, 0, 0.15)',
                    },
                    success: {
                        iconTheme: { primary: '#10b981', secondary: '#fff' },
                    },
                    error: {
                        iconTheme: { primary: '#ef4444', secondary: '#fff' },
                    },
                }}
            />
            <GlobalConfirmation />
            <NotificationManager />
            {renderView()}
        </>
    );
};
