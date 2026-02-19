import React, { useState, useEffect, useMemo } from 'react';
import {
    Wallet,
    Plus,
    Trash2,
    Search,
    Calendar,
    DollarSign,
    TrendingDown,
    Filter,
    X,
    Edit3,
    Receipt
} from 'lucide-react';
import { ExpenseRepository } from '../../data/repositories/ExpenseRepository';
import { AuditRepository } from '../../data/repositories/AuditRepository';
import { useAuthStore } from '../hooks/authStore';
import { useConfirmationStore } from '../hooks/confirmationStore';
import { Card } from './Card';
import { toast } from 'react-hot-toast';
import type { Expense } from '../../domain/entities';

const expenseRepo = new ExpenseRepository();
const auditRepo = new AuditRepository();

// Expense categories with icons and colors
const EXPENSE_CATEGORIES = [
    { id: 'مشتريات', label: 'مشتريات', icon: '🛒', color: 'emerald' },
    { id: 'رواتب', label: 'رواتب', icon: '💼', color: 'blue' },
    { id: 'إيجار', label: 'إيجار', icon: '🏠', color: 'purple' },
    { id: 'كهرباء_وماء', label: 'كهرباء وماء', icon: '💡', color: 'amber' },
    { id: 'صيانة', label: 'صيانة', icon: '🔧', color: 'orange' },
    { id: 'نقل', label: 'نقل وتوصيل', icon: '🚚', color: 'sky' },
    { id: 'تسويق', label: 'تسويق وإعلان', icon: '📢', color: 'pink' },
    { id: 'مستلزمات', label: 'مستلزمات', icon: '📦', color: 'indigo' },
    { id: 'أخرى', label: 'أخرى', icon: '📋', color: 'gray' },
];

export const ExpenseManager: React.FC = () => {
    const { currentUser } = useAuthStore();
    const { requestConfirmation } = useConfirmationStore();
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterCategory, setFilterCategory] = useState('ALL');
    const [todayTotal, setTodayTotal] = useState(0);

    // Form state
    const [formAmount, setFormAmount] = useState('');
    const [formCategory, setFormCategory] = useState('مشتريات');
    const [formDescription, setFormDescription] = useState('');
    const [formPaymentMethod, setFormPaymentMethod] = useState('CASH');
    const [formDate, setFormDate] = useState(new Date().toISOString().split('T')[0]);

    const loadExpenses = async () => {
        setIsLoading(true);
        try {
            const data = await expenseRepo.getAllActive();
            setExpenses(Array.isArray(data) ? data : []);
            try {
                const total = await expenseRepo.getTodayTotal();
                setTodayTotal(typeof total === 'number' ? total : 0);
            } catch { setTodayTotal(0); }
        } catch (e) {
            console.error('Failed to load expenses:', e);
            setExpenses([]);
            setTodayTotal(0);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadExpenses();
    }, []);

    const resetForm = () => {
        setFormAmount('');
        setFormCategory('مشتريات');
        setFormDescription('');
        setFormPaymentMethod('CASH');
        setFormDate(new Date().toISOString().split('T')[0]);
        setEditingExpense(null);
        setShowForm(false);
    };

    const handleSubmit = async () => {
        if (!formAmount || parseFloat(formAmount) <= 0) {
            toast.error('يرجى إدخال مبلغ صحيح');
            return;
        }

        try {
            const expenseData = {
                amount: parseFloat(formAmount),
                category: formCategory,
                description: formDescription || null,
                paymentMethod: formPaymentMethod,
                expenseDate: formDate,
                createdBy: currentUser?.id || null,
            };

            if (editingExpense) {
                await expenseRepo.update(editingExpense.id, expenseData as any);
                toast.success('تم تعديل المصروف بنجاح');
                await auditRepo.log(currentUser?.id || 'unknown', 'UPDATE_EXPENSE', { amount: expenseData.amount, category: expenseData.category });
            } else {
                await expenseRepo.create(expenseData as any);
                toast.success('تم إضافة المصروف بنجاح');
                await auditRepo.log(currentUser?.id || 'unknown', 'ADD_EXPENSE', { amount: expenseData.amount, category: expenseData.category });
            }

            resetForm();
            loadExpenses();
        } catch (e) {
            console.error('Failed to save expense:', e);
            toast.error('فشل حفظ المصروف');
        }
    };

    const handleDelete = (expense: Expense) => {
        requestConfirmation({
            title: 'حذف مصروف',
            message: `هل أنت متأكد من حذف هذا المصروف (${expense.amount} ج.م)؟`,
            variation: 'danger',
            confirmText: 'حذف',
            onConfirm: async () => {
                try {
                    await expenseRepo.softDelete(expense.id);
                    toast.success('تم حذف المصروف');
                    await auditRepo.log(currentUser?.id || 'unknown', 'DELETE_EXPENSE', { amount: expense.amount, category: expense.category });
                    loadExpenses();
                } catch (e) {
                    toast.error('فشل حذف المصروف');
                }
            }
        });
    };

    const handleEdit = (expense: Expense) => {
        setEditingExpense(expense);
        setFormAmount(String(expense.amount));
        setFormCategory(expense.category);
        setFormDescription(expense.description || '');
        setFormPaymentMethod(expense.paymentMethod);
        setFormDate(typeof expense.expenseDate === 'string' ? expense.expenseDate.split('T')[0] : new Date(expense.expenseDate).toISOString().split('T')[0]);
        setShowForm(true);
    };

    const filteredExpenses = useMemo(() => {
        return expenses.filter(exp => {
            const matchesSearch = searchTerm === '' ||
                exp.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                exp.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
                String(exp.amount).includes(searchTerm);
            const matchesCategory = filterCategory === 'ALL' || exp.category === filterCategory;
            return matchesSearch && matchesCategory;
        });
    }, [expenses, searchTerm, filterCategory]);

    const totalFiltered = useMemo(() => {
        return filteredExpenses.reduce((sum, exp) => sum + Number(exp.amount), 0);
    }, [filteredExpenses]);

    const categoryTotals = useMemo(() => {
        const totals: Record<string, number> = {};
        expenses.forEach(exp => {
            totals[exp.category] = (totals[exp.category] || 0) + Number(exp.amount);
        });
        return totals;
    }, [expenses]);

    const getCategoryInfo = (catId: string) => {
        return EXPENSE_CATEGORIES.find(c => c.id === catId) || EXPENSE_CATEGORIES[EXPENSE_CATEGORIES.length - 1];
    };

    return (
        <div className="space-y-8 animate-fade-in" dir="rtl">
            {/* Header */}
            <div className="flex flex-col md:flex-row gap-6 justify-between items-start md:items-center sticky top-0 z-20 bg-gray-50/95 dark:bg-dark-deep/95 backdrop-blur-xl py-6 -mt-8 mx-[-2px] border-b border-gray-100 dark:border-white/5">
                <div>
                    <h2 className="text-3xl font-black text-dark dark:text-white flex items-center gap-3">
                        <Wallet className="w-8 h-8 text-primary" />
                        إدارة المصروفات
                    </h2>
                    <p className="text-sm font-bold text-gray-400 mt-1">
                        تتبع جميع مصروفات المطعم
                    </p>
                </div>
                <button
                    onClick={() => { resetForm(); setShowForm(true); }}
                    className="flex items-center gap-2 px-6 py-3 bg-primary hover:bg-primary-hover text-white rounded-2xl font-black text-sm shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all hover:-translate-y-0.5 active:scale-95"
                >
                    <Plus className="w-5 h-5" />
                    إضافة مصروف
                </button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card className="p-5 bg-white dark:bg-dark-card border border-gray-100 dark:border-white/5">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center">
                            <TrendingDown className="w-5 h-5 text-red-500" />
                        </div>
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">مصروفات اليوم</span>
                    </div>
                    <p className="text-2xl font-black text-red-500">{todayTotal.toFixed(2)} <span className="text-sm">ج.م</span></p>
                </Card>

                <Card className="p-5 bg-white dark:bg-dark-card border border-gray-100 dark:border-white/5">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center">
                            <DollarSign className="w-5 h-5 text-amber-500" />
                        </div>
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">إجمالي معروض</span>
                    </div>
                    <p className="text-2xl font-black text-dark dark:text-white">{totalFiltered.toFixed(2)} <span className="text-sm text-gray-400">ج.م</span></p>
                </Card>

                <Card className="p-5 bg-white dark:bg-dark-card border border-gray-100 dark:border-white/5">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                            <Receipt className="w-5 h-5 text-primary" />
                        </div>
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">عدد العمليات</span>
                    </div>
                    <p className="text-2xl font-black text-dark dark:text-white">{filteredExpenses.length}</p>
                </Card>

                <Card className="p-5 bg-white dark:bg-dark-card border border-gray-100 dark:border-white/5">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center">
                            <Filter className="w-5 h-5 text-purple-500" />
                        </div>
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">أكبر فئة</span>
                    </div>
                    <p className="text-sm font-black text-dark dark:text-white">
                        {Object.entries(categoryTotals).sort(([, a], [, b]) => b - a)[0]?.[0] || '-'}
                    </p>
                </Card>
            </div>

            {/* Search & Filters */}
            <div className="flex flex-col md:flex-row gap-4">
                <div className="relative flex-1 group">
                    <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-primary transition-colors" />
                    <input
                        type="text"
                        placeholder="بحث في المصروفات..."
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        className="w-full pr-12 pl-4 py-4 bg-white dark:bg-dark-card border border-gray-100 dark:border-white/5 rounded-2xl outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30 transition-all font-bold text-dark dark:text-white text-sm"
                    />
                </div>
                <div className="flex gap-2 flex-wrap">
                    <button
                        onClick={() => setFilterCategory('ALL')}
                        className={`px-4 py-2 rounded-xl text-xs font-black transition-all ${filterCategory === 'ALL' ? 'bg-dark dark:bg-white/10 text-white' : 'bg-white dark:bg-dark-card text-gray-500 hover:bg-gray-100 dark:hover:bg-white/10 border border-gray-100 dark:border-white/5'}`}
                    >
                        الكل
                    </button>
                    {EXPENSE_CATEGORIES.map(cat => (
                        <button
                            key={cat.id}
                            onClick={() => setFilterCategory(cat.id)}
                            className={`px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 ${filterCategory === cat.id ? 'bg-dark dark:bg-white/10 text-white' : 'bg-white dark:bg-dark-card text-gray-500 hover:bg-gray-100 dark:hover:bg-white/10 border border-gray-100 dark:border-white/5'}`}
                        >
                            <span>{cat.icon}</span>
                            {cat.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Expense List */}
            <div className="space-y-3">
                {isLoading ? (
                    <div className="text-center py-20">
                        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                        <p className="text-sm font-bold text-gray-400">جاري التحميل...</p>
                    </div>
                ) : filteredExpenses.length > 0 ? (
                    filteredExpenses.map((expense) => {
                        const catInfo = getCategoryInfo(expense.category);
                        return (
                            <Card key={expense.id} className="p-5 bg-white dark:bg-dark-card border border-gray-100 dark:border-white/5 hover:border-primary/20 transition-all group">
                                <div className="flex items-center gap-4">
                                    {/* Icon */}
                                    <div className="w-12 h-12 rounded-2xl bg-gray-50 dark:bg-white/5 flex items-center justify-center text-2xl flex-shrink-0">
                                        {catInfo.icon}
                                    </div>

                                    {/* Info */}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="text-xs font-black px-2.5 py-0.5 rounded-lg bg-gray-100 dark:bg-white/10 text-gray-600 dark:text-gray-300">
                                                {catInfo.label}
                                            </span>
                                            <span className="text-[10px] font-bold text-gray-400 flex items-center gap-1">
                                                <Calendar className="w-3 h-3" />
                                                {new Date(expense.expenseDate).toLocaleDateString('ar-EG', { day: 'numeric', month: 'short', year: 'numeric' })}
                                            </span>
                                        </div>
                                        <p className="text-sm font-bold text-dark dark:text-white truncate">
                                            {expense.description || 'بدون وصف'}
                                        </p>
                                        <p className="text-[10px] text-gray-400 font-bold mt-0.5">
                                            {expense.paymentMethod === 'CASH' ? '💵 نقدي' : expense.paymentMethod === 'CARD' ? '💳 بطاقة' : '📱 تحويل'}
                                            {expense.createdByName && (
                                                <span className="mr-2">
                                                    • بواسطة <span className="text-primary font-black">{expense.createdByName}</span>
                                                </span>
                                            )}
                                        </p>
                                    </div>

                                    {/* Amount */}
                                    <div className="text-left flex-shrink-0">
                                        <p className="text-xl font-black text-red-500">{Number(expense.amount).toFixed(2)}</p>
                                        <p className="text-[10px] font-bold text-gray-400">ج.م</p>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all">
                                        <button
                                            onClick={() => handleEdit(expense)}
                                            className="w-9 h-9 rounded-xl bg-primary/10 text-primary hover:bg-primary hover:text-white flex items-center justify-center transition-all"
                                        >
                                            <Edit3 className="w-4 h-4" />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(expense)}
                                            className="w-9 h-9 rounded-xl bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white flex items-center justify-center transition-all"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            </Card>
                        );
                    })
                ) : (
                    <div className="text-center py-20 bg-white dark:bg-dark-card rounded-2xl border-2 border-dashed border-gray-100 dark:border-white/10">
                        <div className="text-6xl mb-4 opacity-20">💸</div>
                        <h3 className="text-xl font-bold text-gray-400">لا توجد مصروفات</h3>
                        <p className="text-sm text-gray-300 dark:text-gray-600 mt-2">اضغط "إضافة مصروف" لتسجيل مصروف جديد</p>
                    </div>
                )}
            </div>

            {/* Add/Edit Modal */}
            {showForm && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-[100] animate-fade-in" dir="rtl">
                    <div className="bg-white dark:bg-dark-deep w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden">
                        {/* Modal Header */}
                        <div className="p-6 pb-4 border-b border-gray-100 dark:border-white/5 flex justify-between items-center">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                                    <Wallet className="w-5 h-5 text-primary" />
                                </div>
                                <h3 className="text-lg font-black text-dark dark:text-white">
                                    {editingExpense ? 'تعديل المصروف' : 'إضافة مصروف جديد'}
                                </h3>
                            </div>
                            <button
                                onClick={resetForm}
                                className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-white/5 flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Form */}
                        <div className="p-6 space-y-5">
                            {/* Amount */}
                            <div>
                                <label className="text-xs font-black text-gray-500 dark:text-gray-400 mb-2 block">المبلغ (ج.م) *</label>
                                <div className="relative">
                                    <DollarSign className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                    <input
                                        type="number"
                                        value={formAmount}
                                        onChange={e => setFormAmount(e.target.value)}
                                        placeholder="0.00"
                                        step="0.01"
                                        min="0"
                                        className="w-full pr-12 pl-4 py-4 bg-gray-50 dark:bg-dark-card border border-gray-200 dark:border-white/10 rounded-2xl text-2xl font-black text-dark dark:text-white outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30 transition-all text-left"
                                        dir="ltr"
                                        autoFocus
                                    />
                                </div>
                            </div>

                            {/* Category */}
                            <div>
                                <label className="text-xs font-black text-gray-500 dark:text-gray-400 mb-2 block">التصنيف *</label>
                                <div className="grid grid-cols-3 gap-2">
                                    {EXPENSE_CATEGORIES.map(cat => (
                                        <button
                                            key={cat.id}
                                            onClick={() => setFormCategory(cat.id)}
                                            className={`p-3 rounded-xl text-xs font-black flex items-center gap-2 transition-all border ${formCategory === cat.id
                                                ? 'bg-primary/10 border-primary/30 text-primary shadow-sm'
                                                : 'bg-gray-50 dark:bg-dark-card border-gray-100 dark:border-white/5 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/10'
                                                }`}
                                        >
                                            <span>{cat.icon}</span>
                                            {cat.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Description */}
                            <div>
                                <label className="text-xs font-black text-gray-500 dark:text-gray-400 mb-2 block">الوصف (اختياري)</label>
                                <input
                                    type="text"
                                    value={formDescription}
                                    onChange={e => setFormDescription(e.target.value)}
                                    placeholder="مثال: شراء خضراوات..."
                                    className="w-full px-4 py-3 bg-gray-50 dark:bg-dark-card border border-gray-200 dark:border-white/10 rounded-2xl font-bold text-dark dark:text-white outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30 transition-all text-sm"
                                />
                            </div>

                            {/* Date & Payment Method */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-black text-gray-500 dark:text-gray-400 mb-2 block">التاريخ</label>
                                    <input
                                        type="date"
                                        value={formDate}
                                        onChange={e => setFormDate(e.target.value)}
                                        className="w-full px-4 py-3 bg-gray-50 dark:bg-dark-card border border-gray-200 dark:border-white/10 rounded-2xl font-bold text-dark dark:text-white outline-none focus:ring-2 focus:ring-primary/20 text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-black text-gray-500 dark:text-gray-400 mb-2 block">طريقة الدفع</label>
                                    <select
                                        value={formPaymentMethod}
                                        onChange={e => setFormPaymentMethod(e.target.value)}
                                        className="w-full px-4 py-3 bg-gray-50 dark:bg-dark-card border border-gray-200 dark:border-white/10 rounded-2xl font-bold text-dark dark:text-white outline-none focus:ring-2 focus:ring-primary/20 text-sm"
                                    >
                                        <option value="CASH">نقدي</option>
                                        <option value="CARD">بطاقة</option>
                                        <option value="DIGITAL">تحويل</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="p-6 pt-2 flex gap-3">
                            <button
                                onClick={handleSubmit}
                                className="flex-1 py-4 bg-primary hover:bg-primary-hover text-white rounded-2xl font-black text-sm shadow-lg shadow-primary/20 transition-all active:scale-95 flex items-center justify-center gap-2"
                            >
                                {editingExpense ? (
                                    <><Edit3 className="w-4 h-4" /> تحديث المصروف</>
                                ) : (
                                    <><Plus className="w-4 h-4" /> إضافة المصروف</>
                                )}
                            </button>
                            <button
                                onClick={resetForm}
                                className="px-6 py-4 bg-gray-100 dark:bg-white/5 text-gray-500 rounded-2xl font-black text-sm transition-all hover:bg-gray-200 dark:hover:bg-white/10 active:scale-95"
                            >
                                إلغاء
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
