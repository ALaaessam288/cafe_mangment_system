import React, { useEffect, useState } from 'react';
import { useStore } from '../hooks/useStore';
import { Clock, CheckCircle2, Flame, Bell, UtensilsCrossed } from 'lucide-react';
import { toast } from 'react-hot-toast';

export const KitchenDisplay: React.FC = () => {
    const { kitchenOrders, markOrderReady, finishOrder, setOrderUrgency, loadKitchenOrders, tables } = useStore();
    const [currentTime, setCurrentTime] = useState(new Date());

    useEffect(() => {
        loadKitchenOrders();
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    // Filter out completed orders (SERVED)
    // We want to show OPEN and READY orders
    const activeOrders = kitchenOrders
        .filter(order => order.status !== 'SERVED')
        .sort((a, b) => {
            // Urgent first
            if (a.isUrgent && !b.isUrgent) return -1;
            if (!a.isUrgent && b.isUrgent) return 1;
            // Then by time (oldest first)
            const dateA = new Date(a.createdAt).getTime();
            const dateB = new Date(b.createdAt).getTime();
            return dateA - dateB;
        });

    const getElapsedTime = (dateInput: string | Date | any) => {
        const date = dateInput instanceof Date ? dateInput : new Date(dateInput);
        const start = date.getTime();
        const now = currentTime.getTime();
        const diff = Math.floor((now - start) / 1000 / 60); // minutes
        return diff;
    };

    const getTableNumber = (tableId: string | null) => {
        if (!tableId) return 'سفري';
        return tables.find(t => t.id === tableId)?.tableNumber || '?';
    };

    return (
        <div className="h-full flex flex-col bg-gray-50 dark:bg-dark-deep p-6 overflow-hidden animate-fade-in" dir="rtl">
            {/* Header */}
            <div className="flex justify-between items-center mb-8">
                <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-orange-500/10 rounded-2xl flex items-center justify-center text-orange-500 shadow-lg shadow-orange-500/20">
                        <UtensilsCrossed className="w-7 h-7" />
                    </div>
                    <div>
                        <h2 className="text-3xl font-black text-dark dark:text-white tracking-tight">شاشة المطبخ</h2>
                        <div className="flex items-center gap-2 mt-1">
                            <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
                            <p className="text-sm font-bold text-gray-400 dark:text-gray-500">
                                {activeOrders.length} طلبات قيد التحضير
                            </p>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-4 bg-white dark:bg-dark-card px-6 py-3 rounded-2xl border border-gray-100 dark:border-white/5 shadow-sm">
                    <Clock className="w-5 h-5 text-primary" />
                    <span className="text-xl font-black text-dark dark:text-white tracking-widest">
                        {currentTime.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                </div>
            </div>

            {/* Orders Grid */}
            <div className="flex-1 overflow-y-auto custom-scrollbar">
                {activeOrders.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pb-20">
                        {activeOrders.map((order) => {
                            const elapsed = getElapsedTime(order.createdAt);
                            const isLate = elapsed > 20; // Highlight if older than 20 mins
                            const isReady = order.status === 'READY';
                            const items = typeof order.items === 'string' ? JSON.parse(order.items) : order.items || [];

                            return (
                                <div
                                    key={order.id}
                                    className={`relative flex flex-col bg-white dark:bg-dark-card rounded-[2rem] overflow-hidden border-2 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl
                                        ${order.isUrgent
                                            ? 'border-red-500 shadow-red-500/20'
                                            : isReady
                                                ? 'border-emerald-500/50 shadow-emerald-500/20'
                                                : isLate
                                                    ? 'border-amber-500/50'
                                                    : 'border-transparent dark:border-white/5 shadow-lg'
                                        }
                                    `}
                                >
                                    {order.isUrgent && (
                                        <div className="absolute top-0 left-0 bg-red-500 text-white text-[10px] font-black px-3 py-1 rounded-br-xl z-10 flex items-center gap-1 animate-pulse">
                                            <Flame className="w-3 h-3" />
                                            عاجل
                                        </div>
                                    )}

                                    {/* Card Header */}
                                    <div className={`p-5 border-b ${isReady ? 'bg-emerald-500/5 border-emerald-500/10' : 'bg-gray-50/50 dark:bg-white/5 border-gray-100 dark:border-white/5'}`}>
                                        <div className="flex justify-between items-start mb-2">
                                            <div className="flex items-center gap-3">
                                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-lg shadow-inner
                                                    ${isReady ? 'bg-emerald-500 text-white' : 'bg-dark dark:bg-white/10 text-white'}
                                                `}>
                                                    {getTableNumber(order.tableId)}
                                                </div>
                                                <div>
                                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">الطاولة</p>
                                                    <p className="text-xs font-bold text-gray-500 dark:text-gray-400">Order #{order.invoiceId?.slice(-4)}</p>
                                                </div>
                                            </div>
                                            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border ${isLate && !isReady ? 'bg-amber-500/10 border-amber-500/20 text-amber-600' : 'bg-white dark:bg-black/20 border-gray-100 dark:border-white/5 text-gray-400'}`}>
                                                <Clock className="w-3 h-3" />
                                                <span className="text-xs font-black">{elapsed} د</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Items List */}
                                    <div className="flex-1 p-5 overflow-y-auto max-h-[300px] custom-scrollbar space-y-3">
                                        {items.map((item: any, idx: number) => (
                                            <div key={idx} className="flex items-start gap-3">
                                                <div className="w-6 h-6 rounded-md bg-gray-100 dark:bg-white/10 flex items-center justify-center font-black text-xs text-dark dark:text-white mt-0.5 flex-shrink-0">
                                                    {item.quantity}
                                                </div>
                                                <div className="flex-1">
                                                    <p className="font-bold text-dark dark:text-white text-sm leading-tight">
                                                        {item.productName || 'منتج'}
                                                    </p>
                                                    {item.notes && (
                                                        <p className="text-[10px] text-amber-500 mt-1 font-bold bg-amber-500/10 px-2 py-0.5 rounded inline-block">
                                                            {item.notes}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Action Footer */}
                                    <div className="p-4 bg-gray-50 dark:bg-black/20 border-t border-gray-100 dark:border-white/5">
                                        {isReady ? (
                                            <button
                                                onClick={() => {
                                                    if (window.confirm('هل تم تسليم الطلب للعميل؟')) {
                                                        finishOrder(order.id);
                                                        toast.success('تم تسليم الطلب');
                                                    }
                                                }}
                                                className="w-full py-4 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-black text-sm shadow-lg shadow-emerald-500/20 active:scale-95 transition-all flex items-center justify-center gap-2"
                                            >
                                                <CheckCircle2 className="w-5 h-5" />
                                                تم التسليم
                                            </button>
                                        ) : (
                                            <div className="flex gap-3">
                                                <button
                                                    onClick={() => markOrderReady(order.id)}
                                                    className="flex-1 py-4 bg-dark dark:bg-white/10 hover:bg-primary text-white rounded-xl font-black text-sm shadow-lg active:scale-95 transition-all flex items-center justify-center gap-2 group"
                                                >
                                                    <Bell className="w-4 h-4 group-hover:animate-bounce" />
                                                    جاهز للتقديم
                                                </button>
                                                {!order.isUrgent && (
                                                    <button
                                                        onClick={() => setOrderUrgency(order.id, true)}
                                                        className="w-14 bg-red-50 dark:bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white border border-red-200 dark:border-red-500/20 rounded-xl flex items-center justify-center transition-colors active:scale-95"
                                                        title="تحديد كعاجل"
                                                    >
                                                        <Flame className="w-5 h-5" />
                                                    </button>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="h-full flex flex-col items-center justify-center opacity-40">
                        <div className="w-32 h-32 bg-gray-200 dark:bg-black/20 rounded-full flex items-center justify-center mb-6">
                            <CheckCircle2 className="w-16 h-16 text-gray-400" />
                        </div>
                        <h3 className="text-2xl font-black text-gray-400 dark:text-gray-500">لا توجد طلبات نشطة</h3>
                        <p className="text-gray-400 mt-2 font-bold">المطبخ جاهز لاستقبال الطلبات الجديدة</p>
                    </div>
                )}
            </div>
        </div>
    );
};
