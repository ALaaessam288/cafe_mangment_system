import React, { useState, useEffect, useMemo } from 'react';
import {
    LayoutGrid,
    Receipt,
    Settings,
    LogOut,
    Search,
    ChefHat,
    Wallet
} from 'lucide-react';

import { useStore } from '../hooks/useStore';
import { useAuthStore } from '../hooks/authStore';
import { TableStatus, UserRole } from '../../domain/enums';
import { TableCard } from '../components/TableCard';
import { OrderPanel } from './OrderPanel';
import { InvoicesList } from '../components/InvoicesList';
import { KitchenDisplay } from './KitchenDisplay';
import { Card } from '../components/Card';
import { ExpenseManager } from '../components/ExpenseManager';

export const CashierDashboard: React.FC = () => {
    const {
        tables,
        loadTables,
        loadCategories,
        loadProducts,
        viewMode,
        setViewMode,
        selectTable,
        initRealtimeListeners,
        cleanupRealtimeListeners,
        kitchenOrders,
        loadKitchenOrders,
        loadAllInvoices
    } = useStore();
    const { currentUser, logout } = useAuthStore();
    const [searchTerm, setSearchTerm] = useState('');
    const [filter, setFilter] = useState<'ALL' | TableStatus>('ALL');

    useEffect(() => {
        loadTables();
        loadCategories();
        loadProducts();
        loadKitchenOrders();
        loadAllInvoices();
        initRealtimeListeners();
        return () => cleanupRealtimeListeners();
    }, []);

    const filteredTables = useMemo(() => {
        return tables.filter(table => {
            const matchesSearch = table.tableNumber.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesFilter = filter === 'ALL' || table.status === filter;
            return matchesSearch && matchesFilter;
        });
    }, [tables, searchTerm, filter]);

    return (
        <div className="flex h-screen bg-gray-50 dark:bg-dark-deep overflow-hidden" dir="rtl">
            {/* Main Content Area */}
            <div className="flex-1 flex flex-col relative h-full overflow-hidden">
                {/* Header - Fixed Height */}
                <div className="bg-dark dark:bg-dark text-white px-8 py-4 flex flex-col gap-4 border-b border-white/5 flex-none shadow-xl">
                    <div className="flex justify-between items-center h-12">
                        <div>
                            <h1 className="text-3xl md:text-4xl font-black flex items-center gap-3">
                                <span className="text-primary tracking-widest drop-shadow-[0_0_15px_rgba(193,154,107,0.3)] select-none" style={{ fontFamily: 'serif' }}>
                                    وًّنٍُّــــسًّ كــافيه
                                </span>
                            </h1>
                        </div>

                        <div className="flex items-center gap-4">
                            <div className="flex items-center gap-3 ml-4 bg-white/5 px-4 py-2 rounded-2xl border border-white/10">
                                <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-black text-xs">
                                    {currentUser?.name?.charAt(0) || 'U'}
                                </div>
                                <div className="text-right hidden sm:block">
                                    <p className="text-[10px] font-black text-gray-500 uppercase leading-none mb-1">المستخدم الحالي</p>
                                    <p className="text-xs font-bold text-white leading-none">{currentUser?.name}</p>
                                </div>
                            </div>

                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => setViewMode('kitchen')}
                                    className="relative p-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all group"
                                    title="شاشة المطبخ"
                                >
                                    <ChefHat className="w-5 h-5 text-gray-400 group-hover:text-primary transition-colors" />
                                    {kitchenOrders.some(o => o.status === 'READY') && (
                                        <div className="absolute -top-1 -right-1 w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center border-2 border-dark animate-bounce">
                                            <span className="text-[10px] font-black text-white">
                                                {kitchenOrders.filter(o => o.status === 'READY').length}
                                            </span>
                                        </div>
                                    )}
                                </button>
                                {currentUser?.role === UserRole.ADMIN && (
                                    <button
                                        onClick={() => setViewMode('admin')}
                                        className="px-5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs font-black hover:bg-white/10 transition-all flex items-center gap-2 group"
                                    >
                                        <Settings className="w-4 h-4 ml-2 group-hover:rotate-45 transition-transform" />
                                        الإدارة
                                    </button>
                                )}
                                <button
                                    onClick={logout}
                                    className="w-10 h-10 flex items-center justify-center rounded-xl border-2 border-red-500/20 text-red-500 hover:bg-red-500 hover:text-white transition-all ml-2"
                                    title="خروج"
                                >
                                    <LogOut className="w-5 h-5" />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Main Content - Takes remaining space */}
                <div className="flex-1 flex flex-col max-w-7xl mx-auto w-full p-6 md:p-8 overflow-hidden">

                    {/* Navigation Tabs - Fixed Height */}
                    <div className="flex gap-10 mb-8 border-b border-gray-100 dark:border-white/10 flex-none relative items-end">
                        {
                            [
                                { id: 'tables', label: 'الطاولات والمبيعات', icon: <LayoutGrid className="w-6 h-6" /> },
                                { id: 'invoices', label: 'المعاملات المالية', icon: <Receipt className="w-6 h-6" /> },
                                { id: 'expenses', label: 'المصروفات', icon: <Wallet className="w-6 h-6" /> }
                            ].map((tab: any) => (
                                <button
                                    key={tab.id}
                                    onClick={() => setViewMode(tab.id as any)}
                                    className={`pb-4 px-2 font-black text-sm transition-all relative group flex items-center gap-3 ${viewMode === tab.id
                                        ? 'text-primary'
                                        : 'text-gray-400 hover:text-primary/70 dark:text-gray-500 dark:hover:text-primary/80'
                                        }`}
                                >
                                    <span className={`text-xl transition-all duration-300 ${viewMode === tab.id ? 'scale-110 opacity-100' : 'opacity-40 group-hover:opacity-70 group-hover:scale-105'}`}>
                                        {tab.icon}
                                    </span>
                                    {tab.label}
                                    {viewMode === tab.id && (
                                        <div className="absolute bottom-0 left-0 w-full h-1 bg-primary rounded-t-full shadow-[0_-4px_10px_rgba(var(--color-primary),0.3)]"></div>
                                    )}
                                </button>
                            ))
                        }
                    </div>

                    {viewMode === 'tables' ? (
                        <div className="flex-1 flex flex-col overflow-hidden">
                            {/* Status Bar, Search and Filters - Fixed Height */}
                            <div className="flex-none space-y-6 mb-8">
                                <div className="grid grid-cols-3 gap-6">
                                    <Card className="relative overflow-hidden p-6 bg-white dark:bg-dark-card border border-gray-100 dark:border-white/5 rounded-3xl shadow-sm hover:shadow-xl transition-all duration-300 group">
                                        <div className="absolute top-0 right-0 w-24 h-24 bg-green-500/5 rounded-full -mr-12 -mt-12 transition-transform duration-500 group-hover:scale-150"></div>
                                        <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest mb-1">طاولات متاحة</p>
                                        <h3 className="text-3xl font-black text-green-600 tracking-tighter">
                                            {tables.filter(t => t.status === TableStatus.AVAILABLE).length}
                                        </h3>
                                    </Card>
                                    <Card className="relative overflow-hidden p-6 bg-white border border-gray-100 rounded-3xl shadow-sm hover:shadow-xl transition-all duration-300 group">
                                        <div className="absolute top-0 right-0 w-24 h-24 bg-red-500/5 rounded-full -mr-12 -mt-12 transition-transform duration-500 group-hover:scale-150"></div>
                                        <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest mb-1">طاولات مشغولة</p>
                                        <h3 className="text-3xl font-black text-red-600 tracking-tighter">
                                            {tables.filter(t => t.status === TableStatus.OCCUPIED).length}
                                        </h3>
                                    </Card>
                                    <Card className="relative overflow-hidden p-6 bg-white border border-gray-100 rounded-3xl shadow-sm hover:shadow-xl transition-all duration-300 group">
                                        <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-full -mr-12 -mt-12 transition-transform duration-500 group-hover:scale-150"></div>
                                        <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest mb-1">إجمالي الطاولات</p>
                                        <h3 className="text-3xl font-black text-primary tracking-tighter">
                                            {tables.length}
                                        </h3>
                                    </Card>
                                </div>

                                <div className="flex flex-col lg:flex-row gap-4 justify-between items-center">
                                    <div className="relative w-full lg:w-96 group">
                                        <span className="absolute inset-y-0 right-4 flex items-center text-gray-300 group-focus-within:text-primary transition-colors">
                                            <Search className="w-5 h-5" />
                                        </span>
                                        <input
                                            type="text"
                                            placeholder="بحث برقم الطاولة..."
                                            className="w-full pr-12 pl-4 py-4 bg-white dark:bg-dark-card border border-gray-100 dark:border-white/5 rounded-[1.5rem] shadow-sm focus:ring-4 focus:ring-primary/5 focus:border-primary/20 outline-none transition-all font-bold text-dark dark:text-white text-sm"
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                        />
                                    </div>

                                    <div className="flex items-center gap-2 bg-white/50 dark:bg-dark-card/50 p-1.5 rounded-[1.5rem] border border-gray-100 dark:border-white/5 shadow-sm" dir="rtl">
                                        {[
                                            { id: 'ALL', label: 'الكل', color: 'dark' },
                                            { id: TableStatus.AVAILABLE, label: 'المتاحة', color: 'emerald' },
                                            { id: TableStatus.OCCUPIED, label: 'المشغولة', color: 'rose' }
                                        ].map((btn) => (
                                            <button
                                                key={btn.id}
                                                onClick={() => setFilter(btn.id as any)}
                                                className={`px-6 py-2 rounded-2xl text-[10px] font-black whitespace-nowrap transition-all uppercase tracking-widest ${filter === btn.id
                                                    ? `bg-dark text-white shadow-lg`
                                                    : `text-gray-400 hover:text-dark hover:bg-white`
                                                    }`}
                                            >
                                                {btn.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Tables Grid - Scrolling Area */}
                            <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar pb-10">
                                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-8 gap-4">
                                    {filteredTables.map((table) => {
                                        const tableOrder = kitchenOrders.find(o => o.tableId === table.id && o.status !== 'SERVED');
                                        return (
                                            <TableCard
                                                key={table.id}
                                                id={table.id}
                                                tableNumber={table.tableNumber}
                                                capacity={table.capacity}
                                                status={table.status}
                                                kitchenOrder={tableOrder}
                                                onClick={() => selectTable(table)}
                                            />
                                        );
                                    })}
                                </div>

                                {/* Empty State */}
                                {filteredTables.length === 0 && (
                                    <div className="text-center py-20 bg-white dark:bg-dark-card rounded-2xl border-2 border-dashed border-gray-100 dark:border-white/10 h-full flex flex-col items-center justify-center">
                                        <div className="text-6xl mb-4 grayscale opacity-20">🪑</div>
                                        <h3 className="text-xl font-bold text-gray-400">لا توجد طاولات تطابق البحث</h3>
                                        <p className="text-gray-400 mt-2">جرب تغيير الفلتر أو كلمة البحث</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : viewMode === 'kitchen' ? (
                        <div className="flex-1 overflow-hidden">
                            <KitchenDisplay />
                        </div>
                    ) : viewMode === 'expenses' ? (
                        <div className="flex-1 overflow-y-auto custom-scrollbar pb-20">
                            <ExpenseManager />
                        </div>
                    ) : (
                        <div className="flex-1 overflow-y-auto custom-scrollbar pb-20">
                            <InvoicesList />
                        </div>
                    )}
                </div >

                {/* Order Management Panel */}
                < OrderPanel />
            </div >
        </div >
    );
};
