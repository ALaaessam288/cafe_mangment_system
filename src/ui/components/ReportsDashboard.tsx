import React, { useState, useEffect } from 'react';
import { useStore } from '../hooks/useStore';
import { StatsCard } from './StatsCard';
import { TopProducts } from './TopProducts';
import { BarChart3, TrendingUp, Calendar, AlertCircle, DollarSign, ShoppingCart, Wallet, ArrowDownRight, ArrowUpRight, Minus, Landmark, Save, Edit3 } from 'lucide-react';
import { Card } from './Card';
import { ExpenseRepository } from '../../data/repositories/ExpenseRepository';
import { SettingsRepository } from '../../data/repositories/SettingsRepository';
import { toast } from 'react-hot-toast';

const expenseRepo = new ExpenseRepository();
const settingsRepo = new SettingsRepository();

export const ReportsDashboard: React.FC = () => {
    const { getStats, getTopSellingItems } = useStore();
    const stats = getStats();
    const topItems = getTopSellingItems();

    const [todayExpenses, setTodayExpenses] = useState(0);
    const [allExpenses, setAllExpenses] = useState<any[]>([]);
    const [capital, setCapital] = useState(0);
    const [editingCapital, setEditingCapital] = useState(false);
    const [capitalInput, setCapitalInput] = useState('');

    useEffect(() => {
        const loadData = async () => {
            try {
                const total = await expenseRepo.getTodayTotal();
                setTodayExpenses(typeof total === 'number' ? total : 0);
                const all = await expenseRepo.getAllActive();
                setAllExpenses(Array.isArray(all) ? all : []);
            } catch (e) {
                setTodayExpenses(0);
                setAllExpenses([]);
            }
            try {
                const cap = await settingsRepo.getNumber('capital', 0);
                setCapital(cap);
                setCapitalInput(String(cap));
            } catch { setCapital(0); }
        };
        loadData();
    }, []);

    const handleSaveCapital = async () => {
        const val = parseFloat(capitalInput);
        if (isNaN(val) || val < 0) {
            toast.error('يرجى إدخال مبلغ صحيح');
            return;
        }
        try {
            await settingsRepo.set('capital', String(val));
            setCapital(val);
            setEditingCapital(false);
            toast.success('تم حفظ رأس المال');
        } catch {
            toast.error('فشل حفظ رأس المال');
        }
    };

    // Calculate expense category totals
    const expenseCategoryTotals = allExpenses.reduce((acc: Record<string, number>, exp) => {
        acc[exp.category] = (acc[exp.category] || 0) + Number(exp.amount);
        return acc;
    }, {});

    const totalAllExpenses = allExpenses.reduce((sum, exp) => sum + Number(exp.amount), 0);
    const netProfit = stats.totalRevenue - totalAllExpenses;
    const profitMargin = stats.totalRevenue > 0 ? (netProfit / stats.totalRevenue * 100) : 0;
    const cashInHand = capital + stats.totalRevenue - totalAllExpenses;

    const categoryLabels: Record<string, { icon: string; label: string }> = {
        'مشتريات': { icon: '🛒', label: 'مشتريات' },
        'رواتب': { icon: '💼', label: 'رواتب' },
        'إيجار': { icon: '🏠', label: 'إيجار' },
        'كهرباء_وماء': { icon: '💡', label: 'كهرباء وماء' },
        'صيانة': { icon: '🔧', label: 'صيانة' },
        'نقل': { icon: '🚚', label: 'نقل وتوصيل' },
        'تسويق': { icon: '📢', label: 'تسويق' },
        'مستلزمات': { icon: '📦', label: 'مستلزمات' },
        'أخرى': { icon: '📋', label: 'أخرى' },
    };

    return (
        <div className="space-y-8 animate-fade-in" dir="rtl">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 sticky top-0 z-20 bg-gray-50/95 dark:bg-dark-deep/95 backdrop-blur-xl py-6 -mt-8 mx-[-2px] border-b border-gray-100 dark:border-white/5">
                <div>
                    <h2 className="text-3xl font-black text-dark dark:text-white flex items-center gap-3">
                        <BarChart3 className="w-8 h-8 text-primary" />
                        التقارير التحليلية
                    </h2>
                    <p className="text-gray-400 font-bold text-sm mt-1">متابعة أداء المبيعات والمصروفات والأرباح في الوقت الفعلي</p>
                </div>
                <div className="flex items-center gap-3 px-6 py-3 bg-white dark:bg-white/5 rounded-2xl shadow-sm border border-gray-100 dark:border-white/5 backdrop-blur-md">
                    <Calendar className="w-5 h-5 text-primary" />
                    <span className="text-sm font-black text-gray-500 dark:text-gray-400">
                        {new Date().toLocaleDateString('ar-EG', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                    </span>
                </div>
            </div>

            {/* Revenue & Profit Metrics — Row 1 */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatsCard
                    title="إجمالي المبيعات"
                    value={`${stats.totalRevenue.toLocaleString()}`}
                    icon={<DollarSign className="w-6 h-6" />}
                    description="الطلبات المدفوعة فقط"
                    trend="up"
                    trendValue="+12%"
                />
                <StatsCard
                    title="إجمالي المصروفات"
                    value={`${totalAllExpenses.toLocaleString()}`}
                    icon={<Wallet className="w-6 h-6" />}
                    description={`مصروفات اليوم: ${todayExpenses.toFixed(0)} ج.م`}
                    trend="down"
                    trendValue={`${allExpenses.length} عملية`}
                />
                <StatsCard
                    title="صافي الربح"
                    value={`${netProfit.toLocaleString()}`}
                    icon={<TrendingUp className="w-6 h-6" />}
                    description={`هامش ربح ${profitMargin.toFixed(1)}%`}
                    trend={netProfit >= 0 ? "up" : "down"}
                    trendValue={netProfit >= 0 ? "ربح" : "خسارة"}
                />
                <StatsCard
                    title="متوسط الفاتورة"
                    value={`${stats.averageOrderValue.toFixed(0)}`}
                    icon={<ShoppingCart className="w-6 h-6" />}
                    description={`${stats.totalOrders} فاتورة`}
                    trend="neutral"
                    trendValue="اليوم"
                />
            </div>

            {/* Capital & Cash in Hand */}
            <Card className="p-6 bg-gradient-to-l from-primary/5 via-white to-white dark:from-primary/10 dark:via-white/5 dark:to-white/5 !rounded-[2rem] border border-primary/10 shadow-sm">
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                    {/* Capital Input */}
                    <div className="flex-1">
                        <div className="flex items-center gap-2 mb-3">
                            <Landmark className="w-5 h-5 text-primary" />
                            <h3 className="text-sm font-black text-dark dark:text-white">رأس المال</h3>
                        </div>
                        {editingCapital ? (
                            <div className="flex items-center gap-3">
                                <input
                                    type="number"
                                    value={capitalInput}
                                    onChange={e => setCapitalInput(e.target.value)}
                                    className="w-48 px-4 py-3 bg-white dark:bg-dark-card border border-primary/20 rounded-xl text-lg font-black text-dark dark:text-white outline-none focus:ring-2 focus:ring-primary/20 text-left"
                                    dir="ltr"
                                    placeholder="0.00"
                                    autoFocus
                                />
                                <button
                                    onClick={handleSaveCapital}
                                    className="px-5 py-3 bg-primary hover:bg-primary-hover text-white rounded-xl font-black text-sm flex items-center gap-2 shadow-lg shadow-primary/20 transition-all active:scale-95"
                                >
                                    <Save className="w-4 h-4" />
                                    حفظ
                                </button>
                                <button
                                    onClick={() => { setEditingCapital(false); setCapitalInput(String(capital)); }}
                                    className="px-4 py-3 bg-gray-100 dark:bg-white/5 text-gray-500 rounded-xl font-bold text-sm transition-all"
                                >
                                    إلغاء
                                </button>
                            </div>
                        ) : (
                            <div className="flex items-center gap-3">
                                <span className="text-3xl font-black text-primary">{capital.toLocaleString()}</span>
                                <span className="text-sm font-bold text-gray-400">ج.م</span>
                                <button
                                    onClick={() => setEditingCapital(true)}
                                    className="w-8 h-8 rounded-lg bg-primary/10 text-primary hover:bg-primary hover:text-white flex items-center justify-center transition-all"
                                >
                                    <Edit3 className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Divider */}
                    <div className="hidden md:block w-px h-16 bg-gray-200 dark:bg-white/10"></div>

                    {/* Cash in Hand */}
                    <div className="flex-1">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">الصندوق الفعلي (رأس المال + إيرادات − مصروفات)</p>
                        <div className="flex items-baseline gap-2">
                            <span className={`text-4xl font-black ${cashInHand >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                                {cashInHand.toLocaleString()}
                            </span>
                            <span className="text-sm font-bold text-gray-400">ج.م</span>
                        </div>
                        <div className="flex items-center gap-4 mt-2 text-[10px] font-bold text-gray-400">
                            <span>💰 {capital.toLocaleString()} رأس مال</span>
                            <span>+ 📈 {stats.totalRevenue.toLocaleString()} إيرادات</span>
                            <span>− 📉 {totalAllExpenses.toLocaleString()} مصروفات</span>
                        </div>
                    </div>
                </div>
            </Card>

            {/* Revenue vs Expenses Visual Bar */}
            <Card className="p-6 bg-white dark:bg-white/5 !rounded-[2rem] border-none shadow-sm">
                <div className="flex items-center justify-between mb-5">
                    <h3 className="text-sm font-black text-dark dark:text-white flex items-center gap-2">
                        <BarChart3 className="w-4 h-4 text-primary" />
                        الإيرادات مقابل المصروفات
                    </h3>
                    <div className="flex items-center gap-4 text-[10px] font-black">
                        <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-emerald-500"></span> إيرادات</span>
                        <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-red-400"></span> مصروفات</span>
                        <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-primary"></span> صافي</span>
                    </div>
                </div>

                <div className="space-y-4">
                    {/* Revenue Bar */}
                    <div className="flex items-center gap-4">
                        <div className="w-24 text-[11px] font-black text-gray-500 dark:text-gray-400 text-left">
                            <ArrowUpRight className="w-3.5 h-3.5 text-emerald-500 inline mr-1" />
                            إيرادات
                        </div>
                        <div className="flex-1 bg-gray-100 dark:bg-white/5 rounded-full h-8 overflow-hidden relative">
                            <div
                                className="h-full bg-gradient-to-l from-emerald-500 to-emerald-400 rounded-full transition-all duration-1000 ease-out flex items-center justify-end px-3"
                                style={{ width: `${stats.totalRevenue > 0 ? Math.min(100, (stats.totalRevenue / Math.max(stats.totalRevenue, totalAllExpenses)) * 100) : 0}%` }}
                            >
                                <span className="text-[10px] font-black text-white whitespace-nowrap">{stats.totalRevenue.toLocaleString()} ج.م</span>
                            </div>
                        </div>
                    </div>

                    {/* Expenses Bar */}
                    <div className="flex items-center gap-4">
                        <div className="w-24 text-[11px] font-black text-gray-500 dark:text-gray-400 text-left">
                            <ArrowDownRight className="w-3.5 h-3.5 text-red-400 inline mr-1" />
                            مصروفات
                        </div>
                        <div className="flex-1 bg-gray-100 dark:bg-white/5 rounded-full h-8 overflow-hidden relative">
                            <div
                                className="h-full bg-gradient-to-l from-red-500 to-red-400 rounded-full transition-all duration-1000 ease-out flex items-center justify-end px-3"
                                style={{ width: `${totalAllExpenses > 0 ? Math.min(100, (totalAllExpenses / Math.max(stats.totalRevenue, totalAllExpenses)) * 100) : 0}%` }}
                            >
                                <span className="text-[10px] font-black text-white whitespace-nowrap">{totalAllExpenses.toLocaleString()} ج.م</span>
                            </div>
                        </div>
                    </div>

                    {/* Net Bar */}
                    <div className="flex items-center gap-4">
                        <div className="w-24 text-[11px] font-black text-gray-500 dark:text-gray-400 text-left">
                            <Minus className="w-3.5 h-3.5 text-primary inline mr-1" />
                            صافي
                        </div>
                        <div className="flex-1 bg-gray-100 dark:bg-white/5 rounded-full h-8 overflow-hidden relative">
                            <div
                                className={`h-full rounded-full transition-all duration-1000 ease-out flex items-center justify-end px-3 ${netProfit >= 0 ? 'bg-gradient-to-l from-primary to-amber-400' : 'bg-gradient-to-l from-red-600 to-red-500'}`}
                                style={{ width: `${Math.abs(netProfit) > 0 ? Math.min(100, (Math.abs(netProfit) / Math.max(stats.totalRevenue, totalAllExpenses)) * 100) : 0}%` }}
                            >
                                <span className="text-[10px] font-black text-white whitespace-nowrap">{netProfit.toLocaleString()} ج.م</span>
                            </div>
                        </div>
                    </div>
                </div>
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pb-20">
                {/* Top Selling Items */}
                <div className="lg:col-span-2 min-h-[500px]">
                    <TopProducts data={topItems} />
                </div>

                {/* Right Sidebar */}
                <div className="space-y-6 flex flex-col">

                    {/* Expense Breakdown Card */}
                    <Card className="p-6 bg-white dark:bg-white/5 !rounded-[2.5rem] border-none shadow-sm">
                        <div className="flex items-center gap-2 mb-5">
                            <div className="w-9 h-9 rounded-xl bg-red-500/10 flex items-center justify-center">
                                <Wallet className="w-4 h-4 text-red-500" />
                            </div>
                            <h3 className="text-sm font-black text-dark dark:text-white">توزيع المصروفات</h3>
                        </div>

                        {Object.keys(expenseCategoryTotals).length > 0 ? (
                            <div className="space-y-3">
                                {Object.entries(expenseCategoryTotals)
                                    .sort(([, a], [, b]) => b - a)
                                    .map(([category, amount]) => {
                                        const catInfo = categoryLabels[category] || { icon: '📋', label: category };
                                        const percentage = totalAllExpenses > 0 ? (amount / totalAllExpenses * 100) : 0;
                                        return (
                                            <div key={category} className="group">
                                                <div className="flex items-center justify-between mb-1.5">
                                                    <span className="text-xs font-bold text-gray-600 dark:text-gray-300 flex items-center gap-1.5">
                                                        <span>{catInfo.icon}</span>
                                                        {catInfo.label}
                                                    </span>
                                                    <span className="text-xs font-black text-dark dark:text-white">{Number(amount).toLocaleString()} <span className="text-gray-400 text-[10px]">ج.م</span></span>
                                                </div>
                                                <div className="w-full bg-gray-100 dark:bg-white/5 rounded-full h-2 overflow-hidden">
                                                    <div
                                                        className="h-full bg-gradient-to-l from-red-500 to-red-400 rounded-full transition-all duration-700 group-hover:from-primary group-hover:to-amber-400"
                                                        style={{ width: `${percentage}%` }}
                                                    ></div>
                                                </div>
                                                <p className="text-[9px] font-bold text-gray-400 mt-0.5 text-left">{percentage.toFixed(1)}%</p>
                                            </div>
                                        );
                                    })}
                            </div>
                        ) : (
                            <div className="text-center py-8">
                                <div className="text-3xl opacity-20 mb-2">💸</div>
                                <p className="text-xs text-gray-400 font-bold">لا توجد مصروفات مسجلة</p>
                            </div>
                        )}
                    </Card>

                    {/* AI Coming Soon Card */}
                    <Card className="bg-gradient-to-br from-dark via-dark-lighter to-dark border-none !rounded-[2.5rem] p-8 text-white relative overflow-hidden shadow-2xl flex flex-col justify-center items-center text-center flex-1 min-h-[280px] ring-1 ring-primary/20 hover:ring-primary/40 transition-all duration-700 group">
                        {/* Background Effects */}
                        <div className="absolute top-0 left-0 w-full h-full opacity-30 pointer-events-none">
                            <div className="absolute -top-20 -left-20 w-72 h-72 bg-gradient-to-br from-primary to-amber-500 rounded-full blur-[100px] animate-pulse"></div>
                            <div className="absolute bottom-0 right-0 w-56 h-56 bg-gradient-to-tl from-violet-600 to-indigo-600 rounded-full blur-[80px] opacity-60 animate-pulse" style={{ animationDelay: '1.5s' }}></div>
                        </div>

                        <div className="w-20 h-20 rounded-[1.5rem] bg-gradient-to-br from-primary/30 to-accent/20 border border-white/15 flex items-center justify-center text-4xl mb-6 shadow-2xl shadow-primary/20 relative z-10 backdrop-blur-md group-hover:scale-110 transition-transform duration-500">
                            🚀
                        </div>

                        <h3 className="text-2xl font-black mb-3 relative z-10 tracking-tight bg-gradient-to-r from-white via-primary-light to-white bg-clip-text text-transparent">الذكاء الاصطناعي قادِم</h3>
                        <p className="text-gray-300 font-bold mb-6 leading-relaxed relative z-10 text-xs max-w-[220px]">
                            محرك تنبؤ ذكي لتوقع حجم الطلبات وتحسين إدارة الموارد
                        </p>

                        <div className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-primary/20 to-accent/20 border border-primary/30 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] relative z-10 backdrop-blur-md text-primary-light shadow-lg shadow-primary/10 group-hover:border-primary/50 transition-colors">
                            <AlertCircle className="w-3.5 h-3.5 text-primary" />
                            قريباً
                        </div>
                    </Card>

                    {/* Quick Analysis */}
                    <Card className="p-6 bg-emerald-500/5 dark:bg-emerald-500/10 !rounded-[2.5rem] border border-emerald-500/10">
                        <div className="flex items-center gap-3 text-emerald-600 dark:text-emerald-400 mb-3">
                            <TrendingUp className="w-5 h-5" />
                            <span className="text-sm font-black">ملخص سريع</span>
                        </div>
                        <div className="space-y-2 text-xs text-gray-500 dark:text-gray-400 font-bold leading-relaxed">
                            <p>📊 عدد الفواتير: <span className="text-dark dark:text-white font-black">{stats.totalOrders}</span></p>
                            <p>💰 إجمالي الإيرادات: <span className="text-emerald-500 font-black">{stats.totalRevenue.toLocaleString()} ج.م</span></p>
                            <p>💸 إجمالي المصروفات: <span className="text-red-400 font-black">{totalAllExpenses.toLocaleString()} ج.م</span></p>
                            <p className="pt-2 border-t border-emerald-500/10">
                                {netProfit >= 0 ? '✅' : '⚠️'} صافي الربح: <span className={`font-black ${netProfit >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>{netProfit.toLocaleString()} ج.م</span>
                            </p>
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
};
