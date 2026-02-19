import React, { useEffect, useState } from 'react';
import {
    Users,
    Utensils,
    FileText,
    ShieldCheck,
    LayoutDashboard,
    LogOut,
    Bell,
    Search,
    ChevronRight,
    ChevronLeft,
    Home,
    Coffee,
    Moon,
    Sun,
    MonitorPlay,
    Wallet
} from 'lucide-react';

import { useStore } from '../hooks/useStore';
import { useAuthStore } from '../hooks/authStore';
import { CategoryManager } from '../components/CategoryManager';
import { ProductManager } from '../components/ProductManager';
import { UserManager } from '../components/UserManager';
import { TableManager } from '../components/TableManager';
import { ReportsDashboard } from '../components/ReportsDashboard';
import { AuditLogViewer } from '../components/AuditLogViewer';
import { ExpenseManager } from '../components/ExpenseManager';
import { AuditRepository } from '../../data/repositories/AuditRepository';

export const AdminDashboard: React.FC = () => {
    const {
        adminTab,
        setAdminTab,
        setViewMode,
        initRealtimeListeners,
        cleanupRealtimeListeners,
        theme,
        toggleTheme
    } = useStore();
    const { currentUser, logout } = useAuthStore();
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [isNotificationOpen, setIsNotificationOpen] = useState(false);

    interface NotificationItem {
        message: string;
        time: string;
        type: 'success' | 'warning' | 'error' | 'info';
        icon: string;
    }

    const [notifications, setNotifications] = useState<NotificationItem[]>([]);
    const auditRepo = new AuditRepository();

    // Map audit action codes to Arabic labels, icons, and types
    const mapAuditToNotification = (log: any): NotificationItem => {
        const userName = log.userName || 'مستخدم';
        const actionMap: Record<string, { msg: string; icon: string; type: NotificationItem['type'] }> = {
            'LOGIN': { msg: `${userName} قام بتسجيل الدخول`, icon: '🔐', type: 'info' },
            'LOGOUT': { msg: `${userName} قام بتسجيل الخروج`, icon: '🚪', type: 'info' },
            'LOGIN_FAILED': { msg: `محاولة تسجيل دخول فاشلة`, icon: '⚠️', type: 'error' },
            'ADD_TABLE': { msg: `${userName} أضاف طاولة جديدة`, icon: '🪑', type: 'success' },
            'DELETE_TABLE': { msg: `${userName} حذف طاولة`, icon: '🗑️', type: 'warning' },
            'UPDATE_TABLE': { msg: `${userName} عدّل بيانات طاولة`, icon: '✏️', type: 'info' },
            'ADD_CATEGORY': { msg: `${userName} أضاف تصنيف جديد`, icon: '📂', type: 'success' },
            'DELETE_CATEGORY': { msg: `${userName} حذف تصنيف`, icon: '🗑️', type: 'warning' },
            'UPDATE_CATEGORY': { msg: `${userName} عدّل تصنيف`, icon: '✏️', type: 'info' },
            'ADD_PRODUCT': { msg: `${userName} أضاف منتج جديد`, icon: '🍔', type: 'success' },
            'DELETE_PRODUCT': { msg: `${userName} حذف منتج`, icon: '🗑️', type: 'warning' },
            'UPDATE_PRODUCT': { msg: `${userName} عدّل منتج`, icon: '✏️', type: 'info' },
            'PAY_INVOICE': { msg: `${userName} قام بتحصيل فاتورة`, icon: '💰', type: 'success' },
            'DELETE_INVOICE': { msg: `${userName} حذف فاتورة`, icon: '🗑️', type: 'error' },
            'SPLIT_INVOICE': { msg: `${userName} قام بتقسيم فاتورة`, icon: '✂️', type: 'info' },
            'UPDATE_INVOICE_STATUS': { msg: `${userName} حدّث حالة فاتورة`, icon: '📋', type: 'info' },
            'MOVE_TABLE': { msg: `${userName} نقل طاولة`, icon: '🔄', type: 'info' },
            'MERGE_TABLES': { msg: `${userName} دمج طاولات`, icon: '🔗', type: 'info' },
            'ADD_USER': { msg: `${userName} أضاف مستخدم جديد`, icon: '👤', type: 'success' },
            'DELETE_USER': { msg: `${userName} حذف مستخدم`, icon: '🗑️', type: 'warning' },
            'UPDATE_USER': { msg: `${userName} عدّل بيانات مستخدم`, icon: '✏️', type: 'info' },
            'ADD_EXPENSE': { msg: `${userName} سجّل مصروف جديد`, icon: '💸', type: 'warning' },
            'UPDATE_EXPENSE': { msg: `${userName} عدّل مصروف`, icon: '✏️', type: 'info' },
            'DELETE_EXPENSE': { msg: `${userName} حذف مصروف`, icon: '🗑️', type: 'error' },
        };

        const mapped = actionMap[log.action] || { msg: `${userName}: ${log.action}`, icon: '📌', type: 'info' as const };

        // Format time as relative
        const date = new Date(log.createdAt);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        let timeStr: string;
        if (diffMins < 1) timeStr = 'الآن';
        else if (diffMins < 60) timeStr = `منذ ${diffMins} دقيقة`;
        else if (diffMins < 1440) timeStr = `منذ ${Math.floor(diffMins / 60)} ساعة`;
        else timeStr = date.toLocaleDateString('ar-EG', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

        return { message: mapped.msg, time: timeStr, type: mapped.type, icon: mapped.icon };
    };

    // Fetch real audit logs for notifications
    const loadNotifications = async () => {
        try {
            const logs = await auditRepo.getRecent(20);
            const mapped = (logs as any[]).map(mapAuditToNotification);
            setNotifications(mapped);
        } catch (e) {
            console.error('Failed to load notifications:', e);
        }
    };

    useEffect(() => {
        loadNotifications();
        // Poll every 30s for new activity
        const interval = setInterval(loadNotifications, 30000);
        return () => clearInterval(interval);
    }, []);

    // Protect Admin Route
    useEffect(() => {
        if (currentUser?.role !== 'ADMIN') {
            setViewMode('tables');
        }
    }, [currentUser, setViewMode]);

    useEffect(() => {
        initRealtimeListeners();
        return () => cleanupRealtimeListeners();
    }, []);

    if (currentUser?.role !== 'ADMIN') {
        return null;
    }

    const renderContent = () => {
        switch (adminTab) {
            case 'categories': return <CategoryManager />;
            case 'products': return <ProductManager />;
            case 'users': return <UserManager />;
            case 'tables': return <TableManager />;
            case 'reports': return <ReportsDashboard />;
            case 'expenses': return <ExpenseManager />;
            case 'security': return <AuditLogViewer />;
            default: return null;
        }
    };

    const navGroups = [
        {
            title: 'الرئيسية',
            items: [
                { id: 'reports', label: 'لوحة المعلومات', icon: LayoutDashboard }
            ]
        },
        {
            title: 'إدارة المنيو',
            items: [
                { id: 'categories', label: 'التصنيفات', icon: FileText },
                { id: 'products', label: 'الأصناف والمنتجات', icon: Utensils }
            ]
        },
        {
            title: 'التشغيل',
            items: [
                { id: 'tables', label: 'الصالة والطاولات', icon: Coffee },
                { id: 'users', label: 'فريق العمل', icon: Users },
                { id: 'expenses', label: 'المصروفات', icon: Wallet }
            ]
        },
        {
            title: 'النظام',
            items: [
                { id: 'security', label: 'سجلات النشاط', icon: ShieldCheck },
            ]
        }
    ];

    const activePageLabel = navGroups.flatMap(g => g.items).find(i => i.id === adminTab)?.label;

    return (
        <div className="flex h-screen bg-gray-50 dark:bg-dark-deep text-right transition-colors duration-500" dir="rtl">

            {/* Sidebar */}
            <aside
                className={`${isSidebarOpen ? 'w-72' : 'w-24'} bg-white dark:bg-dark-lighter border-l border-gray-200 dark:border-white/5 flex flex-col transition-all duration-500 ease-[cubic-bezier(0.25,1,0.5,1)] shadow-2xl z-40 relative`}
            >
                {/* Logo */}
                <div className="h-24 flex items-center px-6 border-b border-gray-100 dark:border-white/5 relative overflow-hidden group">
                    <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
                    <div className={`flex items-center gap-4 transition-all duration-500 ${!isSidebarOpen && 'justify-center w-full'}`}>
                        <div className="w-12 h-12 bg-gradient-to-br from-primary to-accent rounded-2xl flex items-center justify-center shadow-lg shadow-primary/20 flex-shrink-0 text-white font-black text-xl">
                            W
                        </div>
                        {isSidebarOpen && (
                            <div className="flex flex-col overflow-hidden animate-fade-in">
                                <h1 className="font-black text-2xl tracking-tight text-dark dark:text-white leading-none mb-1 font-serif">Wanas Cafe</h1>
                                <span className="text-[10px] text-primary font-bold uppercase tracking-[0.25em]">Admin Panel</span>
                            </div>
                        )}
                    </div>
                </div>

                {/* Nav Items */}
                <nav className="flex-1 overflow-y-auto py-8 px-4 space-y-8 custom-scrollbar">
                    {navGroups.map((group, idx) => (
                        <div key={idx}>
                            {isSidebarOpen && (
                                <h3 className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-4 px-2 animate-fade-in">
                                    {group.title}
                                </h3>
                            )}
                            <div className="space-y-1.5">
                                {group.items.map((item) => {
                                    const isActive = adminTab === item.id;
                                    const Icon = item.icon;
                                    return (
                                        <button
                                            key={item.id}
                                            onClick={() => setAdminTab(item.id as any)}
                                            className={`w-full flex items-center gap-4 p-3.5 rounded-2xl transition-all duration-300 relative group
                                                ${isActive
                                                    ? 'bg-primary text-white shadow-lg shadow-primary/30'
                                                    : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5 hover:text-dark dark:hover:text-white'
                                                }
                                                ${!isSidebarOpen && 'justify-center px-0'}
                                            `}
                                        >
                                            <Icon className={`w-5 h-5 transition-transform duration-300 ${isActive ? 'scale-110' : 'group-hover:scale-110'}`} />
                                            {isSidebarOpen && (
                                                <span className={`text-sm font-bold flex-1 text-right whitespace-nowrap animate-fade-in`}>
                                                    {item.label}
                                                </span>
                                            )}
                                            {!isSidebarOpen && (
                                                <div className="absolute right-full mr-4 bg-dark dark:bg-white text-white dark:text-dark px-3 py-1.5 rounded-lg text-xs font-bold opacity-0 group-hover:opacity-100 translate-x-2 group-hover:translate-x-0 transition-all pointer-events-none whitespace-nowrap shadow-xl z-50">
                                                    {item.label}
                                                </div>
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </nav>

                {/* Footer / Toggle */}
                <div className="p-4 border-t border-gray-100 dark:border-white/5 bg-gray-50/50 dark:bg-white/[0.02]">
                    <button
                        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                        className={`w-full flex items-center gap-4 p-3 rounded-xl text-gray-400 hover:bg-white dark:hover:bg-white/10 hover:text-dark dark:hover:text-white transition-all duration-300 ${!isSidebarOpen && 'justify-center'}`}
                    >
                        {isSidebarOpen ? <ChevronRight className="w-5 h-5 rtl:rotate-180" /> : <ChevronLeft className="w-5 h-5 rtl:rotate-180" />}
                        {isSidebarOpen && <span className="font-bold text-xs">تصغير القائمة</span>}
                    </button>

                    <button
                        onClick={() => setViewMode('tables')}
                        className={`w-full flex items-center gap-4 p-3 mt-2 rounded-xl text-primary hover:bg-primary/10 transition-all duration-300 ${!isSidebarOpen && 'justify-center'}`}
                        title="شاشة الكاشير"
                    >
                        <MonitorPlay className="w-5 h-5" />
                        {isSidebarOpen && <span className="font-bold text-xs">شاشة الكاشير</span>}
                    </button>

                    <button
                        onClick={() => logout()}
                        className={`w-full flex items-center gap-4 p-3 mt-2 rounded-xl text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all duration-300 ${!isSidebarOpen && 'justify-center'}`}
                        title="تسجيل الخروج"
                    >
                        <LogOut className="w-5 h-5" />
                        {isSidebarOpen && <span className="font-bold text-xs">خروج</span>}
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col min-w-0 overflow-hidden bg-gray-50 dark:bg-dark-deep relative">

                {/* Top Header */}
                <header className="h-24 sticky top-0 z-30 px-8 flex items-center justify-between glass dark:glass-dark backdrop-blur-xl border-b border-gray-200/50 dark:border-white/5 transition-all">
                    <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2 text-gray-400 text-[10px] font-bold uppercase tracking-wider">
                            <Home className="w-3 h-3" />
                            <span>/</span>
                            <span>لوحة التحكم</span>
                            <span>/</span>
                            <span className="text-primary">{activePageLabel}</span>
                        </div>
                        <h2 className="text-2xl font-black text-dark dark:text-white tracking-tight">{activePageLabel}</h2>
                    </div>

                    <div className="flex items-center gap-4">
                        {/* Global Search */}
                        <div className="hidden lg:flex items-center bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-2xl px-4 py-3 w-80 shadow-sm focus-within:ring-2 focus-within:ring-primary/20 transition-all group">
                            <Search className="w-4 h-4 text-gray-400 group-focus-within:text-primary transition-colors ml-3" />
                            <input
                                type="text"
                                placeholder="بحث عام (موظفين، طلبات)..."
                                className="bg-transparent border-none outline-none text-xs w-full font-bold text-dark dark:text-white placeholder-gray-400"
                            />
                            <div className="px-1.5 py-0.5 bg-gray-100 dark:bg-white/10 rounded-md text-[9px] font-black text-gray-500">Ctrl K</div>
                        </div>

                        <div className="h-8 w-px bg-gray-200 dark:bg-white/10 mx-2"></div>

                        <button
                            onClick={toggleTheme}
                            className="w-12 h-12 rounded-2xl bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 flex items-center justify-center text-gray-500 hover:text-primary hover:border-primary/30 transition-all shadow-sm group"
                        >
                            {theme === 'dark' ? <Sun className="w-5 h-5 group-hover:rotate-45 transition-transform" /> : <Moon className="w-5 h-5 group-hover:-rotate-12 transition-transform" />}
                        </button>

                        <div className="relative">
                            <button
                                onClick={() => {
                                    const opening = !isNotificationOpen;
                                    setIsNotificationOpen(opening);
                                    if (opening) loadNotifications();
                                }}
                                className={`w-12 h-12 rounded-2xl border flex items-center justify-center transition-all shadow-sm relative ${isNotificationOpen ? 'bg-primary/10 border-primary/30 text-primary' : 'bg-white dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-500 hover:text-primary hover:border-primary/30'}`}
                            >
                                <Bell className="w-5 h-5" />
                                {notifications.length > 0 && (
                                    <span className="absolute top-2.5 right-2.5 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white dark:border-dark shadow-sm animate-pulse"></span>
                                )}
                            </button>

                            {/* Notification Dropdown */}
                            {isNotificationOpen && (
                                <>
                                    {/* Backdrop */}
                                    <div className="fixed inset-0 z-40" onClick={() => setIsNotificationOpen(false)}></div>

                                    <div className="absolute left-0 top-full mt-3 w-96 bg-white dark:bg-dark-card rounded-2xl shadow-2xl border border-gray-100 dark:border-white/10 z-50 overflow-hidden animate-fade-in" dir="rtl">
                                        {/* Header */}
                                        <div className="p-5 border-b border-gray-100 dark:border-white/5 flex justify-between items-center">
                                            <div>
                                                <h3 className="text-sm font-black text-dark dark:text-white">الإشعارات</h3>
                                                <p className="text-[10px] text-gray-400 font-bold mt-0.5">{notifications.length} إشعار حديث</p>
                                            </div>
                                            {notifications.length > 0 && (
                                                <button
                                                    onClick={() => { setNotifications([]); setIsNotificationOpen(false); }}
                                                    className="text-[10px] font-black text-primary hover:underline"
                                                >
                                                    مسح الكل
                                                </button>
                                            )}
                                        </div>

                                        {/* List */}
                                        <div className="max-h-80 overflow-y-auto custom-scrollbar">
                                            {notifications.length > 0 ? (
                                                notifications.map((notif, idx) => (
                                                    <div
                                                        key={idx}
                                                        className="p-4 border-b border-gray-50 dark:border-white/5 last:border-0 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors flex items-start gap-3"
                                                    >
                                                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 text-sm ${notif.type === 'success' ? 'bg-emerald-500/10 text-emerald-500' :
                                                            notif.type === 'warning' ? 'bg-amber-500/10 text-amber-500' :
                                                                notif.type === 'error' ? 'bg-red-500/10 text-red-500' :
                                                                    'bg-primary/10 text-primary'
                                                            }`}>
                                                            {notif.icon}
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <p className="text-xs font-bold text-dark dark:text-white leading-relaxed">{notif.message}</p>
                                                            <p className="text-[10px] text-gray-400 mt-1 font-bold">{notif.time}</p>
                                                        </div>
                                                    </div>
                                                ))
                                            ) : (
                                                <div className="py-12 flex flex-col items-center justify-center text-center">
                                                    <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-white/5 flex items-center justify-center text-3xl mb-4 opacity-40">🔔</div>
                                                    <p className="text-sm font-bold text-gray-400">لا توجد إشعارات جديدة</p>
                                                    <p className="text-[10px] text-gray-300 dark:text-gray-600 mt-1">ستظهر هنا عند حدوث أحداث جديدة</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>

                        {/* Profile */}
                        <div className="flex items-center gap-3 pr-4 pl-2 py-1.5 rounded-2xl bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 hover:border-primary/30 transition-all cursor-pointer shadow-sm">
                            <div className="text-left hidden md:block">
                                <div className="text-xs font-black text-dark dark:text-white">{currentUser?.name}</div>
                                <div className="text-[9px] font-bold text-primary uppercase tracking-wider">Super Admin</div>
                            </div>
                            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-primary to-accent p-[2px]">
                                <div className="w-full h-full rounded-[10px] bg-white dark:bg-dark-lighter flex items-center justify-center overflow-hidden">
                                    <span className="font-black text-xs text-primary">{currentUser?.name?.charAt(0)}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Dashboard Viewport */}
                <div className="flex-1 overflow-y-auto p-8 custom-scrollbar scroll-smooth">
                    <div className="max-w-[1920px] mx-auto space-y-8 pb-20 animate-slide-up">
                        {renderContent()}
                    </div>
                </div>
            </main>
        </div>
    );
};
