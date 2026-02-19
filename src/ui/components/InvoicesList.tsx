import React, { useState, useRef, useEffect } from 'react';
import { useReactToPrint } from 'react-to-print';
import { useStore } from '../hooks/useStore';
import { useAuthStore } from '../hooks/authStore';
import { ReceiptTemplate } from './printing/ReceiptTemplate';
import {
    Trash2,
    Search,
    Printer,
    CreditCard,
    Calendar,
    Hash,
    Moon,
    Sun,
    TrendingUp,
    CheckCircle2,
    X
} from 'lucide-react';
import type { Invoice } from '../../domain/entities';

export const InvoicesList: React.FC = () => {
    const { allInvoices, tables, products, payInvoice, deleteInvoice, isProcessing, theme, toggleTheme } = useStore();
    const { currentUser } = useAuthStore();
    const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState<'ALL' | 'PAID' | 'OPEN'>('ALL');


    // Printing Logic
    const componentRef = useRef<HTMLDivElement>(null);
    const [printInvoice, setPrintInvoice] = useState<any>(null);

    const handlePrintReceipt = useReactToPrint({
        contentRef: componentRef,
        onAfterPrint: () => setPrintInvoice(null),
    });

    useEffect(() => {
        if (printInvoice && componentRef.current) {
            const timer = setTimeout(() => {
                handlePrintReceipt();
            }, 100);
            return () => clearTimeout(timer);
        }
    }, [printInvoice]);

    const triggerPrint = (invoice: any) => {
        setPrintInvoice(invoice);
    };

    const formatDate = (date: any) => {
        const d = date instanceof Date ? date : (date?.toDate?.() || new Date());
        return new Intl.DateTimeFormat('ar-EG', {
            hour: '2-digit',
            minute: '2-digit',
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        }).format(d);
    };

    const getTableName = (tableId: string | null) => {
        if (!tableId) return 'سفري';
        return `طاولة ${tables.find(t => t.id === tableId)?.tableNumber || ''}`;
    };

    // Filter Logic
    const filteredInvoices = allInvoices.filter(inv => {
        const tableName = getTableName(inv.tableId);
        const matchesSearch = inv.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
            tableName.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = filterStatus === 'ALL' || (filterStatus === 'PAID' ? inv.status === 'PAID' as any : inv.status !== 'PAID' as any);
        return matchesSearch && matchesStatus;
    });

    // Calculate Today's Total
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayInvoices = allInvoices.filter(inv => {
        const invDate = inv.createdAt instanceof Date ? inv.createdAt : (inv.createdAt as any)?.toDate?.() || new Date();
        return invDate >= today;
    });

    const totalRevenue = todayInvoices
        .filter(inv => inv.status === 'PAID' as any)
        .reduce((sum, inv) => sum + Number(inv.totalAmount || 0), 0);
    const paidInvoicesCount = todayInvoices.filter(inv => inv.status === 'PAID' as any).length;


    return (
        <div className="flex flex-col pb-20 animate-fade-in" dir="rtl">
            {/* Header / Actions Sidebar Toggle or something? No, let's keep it simple but premium */}
            <div className="flex justify-between items-center mb-10">
                <div>
                    <h2 className="text-3xl font-black text-dark dark:text-white flex items-center gap-3">
                        <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center text-white shadow-lg shadow-primary/20">
                            <CreditCard className="w-6 h-6" />
                        </div>
                        الفواتير والمعاملات
                    </h2>
                    <p className="text-gray-400 dark:text-gray-500 font-bold mt-1 mr-15 text-sm">تتبع المبيعات اليومية وإدارة مدفوعات الطاولات</p>
                </div>

                <div className="flex gap-4">
                    {/* Theme Toggle */}
                    <button
                        onClick={toggleTheme}
                        className="w-12 h-12 rounded-2xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-white/5 flex items-center justify-center transition-all shadow-sm group relative overflow-hidden"
                    >
                        <div className={`transition-all duration-500 ${theme === 'light' ? 'translate-y-0 rotate-0 opacity-100' : 'translate-y-10 rotate-45 opacity-0'}`}>
                            <Moon className="w-5 h-5 text-gray-400 group-hover:text-primary" />
                        </div>
                        <div className={`absolute transition-all duration-500 ${theme === 'dark' ? 'translate-y-0 rotate-0 opacity-100' : '-translate-y-10 -rotate-45 opacity-0'}`}>
                            <Sun className="w-6 h-6 text-yellow-500" />
                        </div>
                    </button>
                </div>
            </div>

            {/* Revenue Summary - Premium Modern Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12 print:hidden">
                <div className="relative overflow-hidden p-8 rounded-[2.5rem] bg-white dark:bg-gray-800 border border-transparent dark:border-white/5 shadow-xl transition-all hover:scale-[1.02] group">
                    <div className="absolute top-0 right-0 w-48 h-48 bg-primary/10 rounded-full -mr-24 -mt-24 blur-3xl transition-transform group-hover:scale-150 duration-700"></div>
                    <div className="flex justify-between items-start mb-6">
                        <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                            <TrendingUp className="w-6 h-6" />
                        </div>
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest bg-gray-50 dark:bg-gray-900 px-3 py-1 rounded-full">اليوم</span>
                    </div>
                    <div>
                        <p className="text-gray-400 dark:text-gray-500 text-xs font-black uppercase tracking-[0.2em] mb-2">إجمالي مبيعات اليوم</p>
                        <div className="flex items-end gap-3">
                            <h3 className="text-5xl font-black text-dark dark:text-white tracking-tighter">
                                {totalRevenue.toLocaleString('ar-EG', { minimumFractionDigits: 2 })}
                            </h3>
                            <span className="text-primary font-bold mb-2 ml-1 text-lg">ج.م</span>
                        </div>
                    </div>
                </div>

                <div className="relative overflow-hidden p-8 rounded-[2.5rem] bg-white dark:bg-gray-800 border border-transparent dark:border-white/5 shadow-xl transition-all hover:scale-[1.02] group">
                    <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-500/10 rounded-full -mr-24 -mt-24 blur-3xl transition-transform group-hover:scale-150 duration-700"></div>
                    <div className="flex justify-between items-start mb-6">
                        <div className="w-12 h-12 bg-emerald-500/10 rounded-xl flex items-center justify-center text-emerald-500">
                            <CheckCircle2 className="w-6 h-6" />
                        </div>
                        <span className="text-[10px] font-black text-emerald-500 bg-emerald-500/10 px-3 py-1 rounded-full uppercase tracking-widest">مستقر</span>
                    </div>
                    <div>
                        <p className="text-gray-400 dark:text-gray-500 text-xs font-black uppercase tracking-[0.2em] mb-2">الفواتير المحصلة</p>
                        <div className="flex items-center gap-4">
                            <h3 className="text-5xl font-black text-emerald-600 dark:text-emerald-500 tracking-tighter">
                                {paidInvoicesCount}
                            </h3>
                            <div className="mt-2">
                                <p className="text-[10px] font-black text-gray-400 dark:text-gray-500 leading-tight">عملية دفع <br /> مكتملة بنجاح</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Invoices List Container */}
            <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-white/5 rounded-[3rem] p-10 shadow-sm print:hidden transition-colors duration-500">
                {/* Advanced Filtering */}
                <div className="flex flex-col xl:flex-row gap-8 justify-between items-center mb-12 pb-10 border-b border-gray-100 dark:border-white/5">
                    <div className="relative w-full xl:w-[500px] group">
                        <Search className="absolute right-6 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-300 group-focus-within:text-primary transition-colors" />
                        <input
                            type="text"
                            placeholder="بحث برقم الفاتورة أو اسم الطاولة..."
                            className="w-full pr-16 pl-8 py-5 bg-gray-50 dark:bg-gray-900 border-2 border-transparent focus:bg-white dark:focus:bg-gray-950 focus:border-primary/20 rounded-[1.5rem] outline-none transition-all font-bold text-black dark:text-white text-sm shadow-inner"
                            onChange={(e) => setSearchTerm(e.target.value)}
                            value={searchTerm}
                        />
                    </div>

                    <div className="flex bg-gray-100/50 dark:bg-gray-900/50 p-2 rounded-[1.2rem] border border-gray-200/50 dark:border-white/5 shadow-sm self-stretch xl:self-auto" dir="rtl">
                        {[
                            { id: 'ALL', label: 'كافة الفواتير' },
                            { id: 'PAID', label: 'المدفوعة فقط' },
                            { id: 'OPEN', label: 'المفتوحة (قيد الطلب)' }
                        ].map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setFilterStatus(tab.id as any)}
                                className={`px-8 py-3 rounded-[1rem] text-[11px] font-black transition-all whitespace-nowrap uppercase tracking-widest relative ${filterStatus === tab.id
                                    ? `bg-dark dark:bg-gray-700 text-white shadow-xl scale-105 z-10`
                                    : `text-gray-400 dark:text-gray-500 hover:text-dark dark:hover:text-white hover:bg-white dark:hover:bg-gray-800`
                                    }`}
                            >
                                {tab.label}
                                {filterStatus === tab.id && (
                                    <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-primary rounded-full"></div>
                                )}
                            </button>
                        ))}
                    </div>
                </div>

                {/* The List - High density cards */}
                <div className="space-y-6">
                    {filteredInvoices.map((inv) => (
                        <div
                            key={inv.id}
                            className="group bg-gray-50/50 dark:bg-gray-900/30 border border-transparent dark:border-white/5 rounded-[2.25rem] p-6 flex flex-col md:flex-row items-center gap-8 transition-all duration-500 hover:bg-white dark:hover:bg-gray-700 hover:shadow-2xl hover:border-primary/20 hover:-translate-y-1"
                        >
                            {/* Visual ID Badge */}
                            <div className="w-16 h-16 bg-white dark:bg-gray-800 rounded-2xl flex flex-col items-center justify-center border border-gray-100 dark:border-white/10 shadow-sm relative overflow-hidden group-hover:rotate-6 transition-transform">
                                <div className="absolute top-0 left-0 w-full h-1 bg-primary"></div>
                                <span className="text-[10px] font-black text-gray-400 uppercase tracking-tighter">INV</span>
                                <span className="text-base font-black text-dark dark:text-white leading-none mt-1">
                                    {inv.invoiceNumber.split('-').pop()?.slice(-3)}
                                </span>
                            </div>

                            {/* Core Info Grid */}
                            <div className="flex-1 grid grid-cols-2 lg:grid-cols-4 gap-8 w-full">
                                <div>
                                    <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1 opacity-60">المكان / الطاولة</p>
                                    <p className="text-sm font-black text-dark dark:text-white flex items-center gap-2">
                                        <div className="w-2 h-2 rounded-full bg-primary/30"></div>
                                        {getTableName(inv.tableId)}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1 opacity-60">تاريخ المعاملة</p>
                                    <div className="flex items-center gap-2 text-xs font-bold text-gray-500 dark:text-gray-400">
                                        <Calendar className="w-3.5 h-3.5" />
                                        {formatDate(inv.createdAt)}
                                    </div>
                                </div>

                                <div>
                                    <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1 opacity-60">الحالة</p>
                                    <div className="flex">
                                        <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest flex items-center gap-2 border shadow-sm
                                            ${inv.status === 'PAID' as any
                                                ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-100 dark:border-emerald-500/20'
                                                : 'bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-100 dark:border-rose-500/20 animate-pulse'
                                            }`}>
                                            <div className={`w-2 h-2 rounded-full ${inv.status === 'PAID' as any ? 'bg-emerald-500' : 'bg-rose-500'}`}></div>
                                            {inv.status === 'PAID' as any ? 'تم التحصيل' : 'في الانتظار'}
                                        </span>
                                    </div>
                                </div>

                                <div>
                                    <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1 opacity-60">المبلغ الكلي</p>
                                    <p className="text-xl font-black text-primary tracking-tighter">
                                        {Number(inv.totalAmount).toLocaleString()}
                                        <span className="text-[10px] mr-1 opacity-60">ج.م</span>
                                    </p>
                                </div>
                            </div>

                            {/* Actions Group */}
                            <div className="flex items-center gap-3 w-full md:w-auto mt-6 md:mt-0 pt-6 md:pt-0 border-t md:border-t-0 md:border-r border-gray-100 dark:border-white/5 md:pr-8">
                                <button
                                    onClick={() => setSelectedInvoice(inv)}
                                    className="flex-1 md:flex-none h-12 px-6 bg-dark dark:bg-gray-700 text-white rounded-xl hover:bg-primary transition-all font-black text-xs shadow-lg active:scale-95"
                                >
                                    مراجعة
                                </button>
                                {inv.status !== 'PAID' as any && (
                                    <button
                                        onClick={() => payInvoice(inv.id)}
                                        className="flex-1 md:flex-none h-12 px-8 bg-emerald-500 text-white rounded-xl hover:bg-emerald-600 transition-all font-black text-xs shadow-lg shadow-emerald-500/20 active:scale-95"
                                        disabled={isProcessing}
                                    >
                                        دفع
                                    </button>
                                )}
                                <button
                                    onClick={() => {
                                        if (window.confirm('🚨 هل أنت متأكد من حذف هذه الفاتورة نهائياً؟')) {
                                            deleteInvoice(inv.id);
                                        }
                                    }}
                                    className="w-12 h-12 flex items-center justify-center bg-gray-100 dark:bg-gray-900/50 text-gray-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-all rounded-xl border border-transparent dark:border-white/5"
                                    disabled={isProcessing}
                                >
                                    <Trash2 className="w-5 h-5" />
                                </button>
                            </div>
                        </div>
                    ))}

                    {filteredInvoices.length === 0 && (
                        <div className="py-24 flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-900/30 rounded-[2.5rem] border-4 border-dashed border-gray-100 dark:border-white/5">
                            <div className="text-8xl mb-6 grayscale opacity-20">📂</div>
                            <h3 className="text-2xl font-black text-gray-300 dark:text-gray-700">لا توجد سجلات مطابقة</h3>
                            <p className="text-gray-400 dark:text-gray-600 font-bold mt-2">جرب تعديل كلمة البحث أو تغيير حالة الفلتر</p>
                        </div>
                    )}
                </div>
            </div>


            {/* Detailed View Modal - Enterprise Redesign */}
            {selectedInvoice && (
                <div className="fixed inset-0 bg-black/70 backdrop-blur-xl flex items-center justify-center p-6 z-[200] animate-fade-in" dir="rtl">
                    <div className="bg-white dark:bg-dark-deep w-full max-w-xl rounded-[3rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh] active:scale-100 transition-all">
                        {/* Modal Header */}
                        <div className="p-8 pb-6 border-b border-gray-100 dark:border-white/5 flex justify-between items-center bg-gray-50/50 dark:bg-gray-900/50">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary">
                                    <Hash className="w-6 h-6" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-black text-dark dark:text-white tracking-tight">تفاصيل الفاتورة</h3>
                                    <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest">{selectedInvoice.invoiceNumber}</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setSelectedInvoice(null)}
                                className="w-10 h-10 rounded-full hover:bg-gray-200 dark:hover:bg-gray-800 flex items-center justify-center text-gray-400 hover:text-rose-500 transition-all"
                            >
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        {/* Modal Content - Scrollable */}
                        <div className="p-8 overflow-y-auto custom-scrollbar">
                            {/* Summary Grid */}
                            <div className="grid grid-cols-2 gap-4 mb-8">
                                <div className="p-4 bg-gray-50 dark:bg-gray-900/50 rounded-2xl border border-gray-100 dark:border-white/5">
                                    <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1">المكان</p>
                                    <p className="text-sm font-black text-dark dark:text-white capitalize">{getTableName(selectedInvoice.tableId)}</p>
                                </div>
                                <div className="p-4 bg-gray-50 dark:bg-gray-900/50 rounded-2xl border border-gray-100 dark:border-white/5">
                                    <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1">قيمة الفاتورة</p>
                                    <p className="text-xl font-black text-primary tracking-tighter">{Number(selectedInvoice.totalAmount).toLocaleString()} ج.م</p>
                                </div>
                            </div>

                            {/* Items Table - Modern List */}
                            <div className="space-y-4 mb-8">
                                <label className="block text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] mb-4 mr-2">مكونات الطلب</label>
                                {Array.isArray(selectedInvoice.items) && selectedInvoice.items.map((item: any, idx) => {
                                    const product = products.find(p => p.id === item.productId);
                                    return (
                                        <div key={idx} className="flex justify-between items-center p-4 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-white/5 group hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 bg-gray-50 dark:bg-gray-900 rounded-xl flex items-center justify-center text-lg shadow-inner group-hover:scale-110 transition-transform">
                                                    {product?.image ? <img src={product.image} className="w-full h-full object-cover rounded-xl" /> : '🍽️'}
                                                </div>
                                                <div>
                                                    <div className="font-black text-sm text-dark dark:text-white">{product?.name || 'صنف غير معروف'}</div>
                                                    <div className="text-[10px] text-gray-400 font-bold">{item.quantity} × {Number(item.price).toLocaleString()} ج.م</div>
                                                </div>
                                            </div>
                                            <div className="font-black text-sm text-primary">{Number(item.total).toLocaleString()} ج.م</div>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Summary Footer */}
                            <div className="pt-6 border-t-2 border-dashed border-gray-100 dark:border-white/10">
                                <div className="flex justify-between items-center">
                                    <div>
                                        <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">الإجمالي النهائي</p>
                                        <div className="flex items-baseline gap-2">
                                            <span className="text-4xl font-black text-dark dark:text-white tracking-tighter">{Number(selectedInvoice.totalAmount).toLocaleString()}</span>
                                            <span className="text-sm font-black text-primary">ج.م</span>
                                        </div>
                                    </div>
                                    <span className={`px-5 py-2 rounded-2xl text-[10px] font-black uppercase border-2 ${selectedInvoice.status === 'PAID' as any
                                        ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20'
                                        : 'bg-rose-500/10 text-rose-600 border-rose-500/20 animate-pulse'
                                        }`}>
                                        {selectedInvoice.status === 'PAID' as any ? 'مدفوعة بالكامل' : 'في انتظار التحصيل'}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Modal Actions */}
                        <div className="p-8 bg-gray-50/50 dark:bg-gray-900/50 border-t border-gray-100 dark:border-white/5 flex gap-4">
                            <button
                                onClick={() => triggerPrint(selectedInvoice)}
                                className="flex-1 h-14 bg-white dark:bg-gray-800 text-dark dark:text-white border border-gray-200 dark:border-white/10 rounded-2xl flex items-center justify-center gap-3 font-black text-sm shadow-sm hover:shadow-lg transition-all active:scale-95"
                            >
                                <Printer className="w-5 h-5 text-gray-400" />
                                طباعة الإيصال
                            </button>
                            {selectedInvoice.status !== 'PAID' as any && (
                                <button
                                    onClick={() => {
                                        payInvoice(selectedInvoice.id);
                                        setSelectedInvoice(null);
                                    }}
                                    disabled={isProcessing}
                                    className="flex-1 h-14 bg-emerald-500 hover:bg-emerald-600 text-white rounded-2xl flex items-center justify-center gap-3 font-black text-sm shadow-lg shadow-emerald-500/20 transition-all active:scale-95"
                                >
                                    <CreditCard className="w-5 h-5" />
                                    تحصيل الفاتورة
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Hidden Receipt Template for Print */}
            <div style={{ position: 'absolute', top: '-10000px', left: '-10000px' }}>
                {printInvoice && (
                    <ReceiptTemplate
                        ref={componentRef}
                        invoice={printInvoice}
                        products={products}
                        user={currentUser}
                    />
                )}
            </div>
        </div>
    );
};
