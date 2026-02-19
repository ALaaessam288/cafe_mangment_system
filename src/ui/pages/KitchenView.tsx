import React, { useMemo } from 'react';
import {
    ChefHat,
    ArrowLeft,
    CheckCircle,
    LogOut,
    Clock,
    Hash,
    Flame,
    Sun,
    Moon,
    UtensilsCrossed
} from 'lucide-react';
import { useStore } from '../hooks/useStore';
import { useAuthStore } from '../hooks/authStore';
import { Card } from '../components/Card';
import { UserRole } from '../../domain/enums';
import { toast } from 'react-hot-toast';

export const KitchenView: React.FC = () => {
    const {
        kitchenOrders,
        products,
        tables,
        loadKitchenOrders,
        loadProducts,
        loadTables,
        setViewMode,
        markOrderReady,
        finishOrder,
        setOrderUrgency,
        theme,
        toggleTheme
    } = useStore();
    const { currentUser, logout } = useAuthStore();

    React.useEffect(() => {
        loadProducts();
        loadTables();
        loadKitchenOrders();
    }, []);

    const pendingOrders = useMemo(() => {
        return kitchenOrders
            .filter(order => {
                if (currentUser?.role === UserRole.CHEF) {
                    return order.status === 'OPEN';
                }
                return order.status === 'OPEN' || order.status === 'READY';
            })
            .sort((a, b) => {
                const isUrgentA = a.isUrgent;
                const isUrgentB = b.isUrgent;

                if (isUrgentA && !isUrgentB) return -1;
                if (!isUrgentA && isUrgentB) return 1;

                if (a.status === 'READY' && b.status !== 'READY') return 1;
                if (a.status !== 'READY' && b.status === 'READY') return -1;

                return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
            });
    }, [kitchenOrders, currentUser]);

    // Helper to safely get product name even if products aren't fully loaded
    const getProductName = (id: string) => {
        const product = products.find(p => p.id === id);
        return product ? product.name : 'جاري التحميل...';
    };

    const handleLogout = () => {
        logout();
        toast.success('تم تسجيل الخروج بنجاح');
    };

    return (
        <div className="h-screen overflow-hidden bg-gray-50 dark:bg-dark-deep flex flex-col transition-colors duration-500" dir="rtl">
            {/* Header */}
            <header className="flex-none bg-white dark:bg-dark-card text-dark dark:text-white p-4 lg:p-6 shadow-sm z-20 relative border-b border-gray-100 dark:border-white/5">
                <div className="max-w-[1920px] mx-auto flex justify-between items-center">
                    <div className="flex items-center gap-4 lg:gap-6">
                        {currentUser?.role !== UserRole.CHEF && (
                            <button
                                onClick={() => setViewMode('tables')}
                                className="w-12 h-12 rounded-2xl bg-gray-100 dark:bg-white/5 flex items-center justify-center hover:bg-primary hover:text-white transition-all group"
                                title="عودة للرئيسية"
                            >
                                <ArrowLeft className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                            </button>
                        )}

                        <div className="flex items-center gap-4">
                            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/20 text-white">
                                <ChefHat className="w-8 h-8" />
                            </div>
                            <div>
                                <h1 className="text-2xl lg:text-3xl font-black flex items-center gap-3 tracking-tight">
                                    المطبخ الذكي
                                    {pendingOrders.length > 0 && (
                                        <div className="bg-red-500 text-white text-[10px] font-black px-3 py-1 rounded-full animate-pulse shadow-red-500/20 shadow-lg">
                                            {pendingOrders.length} طلبات
                                        </div>
                                    )}
                                </h1>
                                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-[0.2em] mt-1">Kitchen Display System</p>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 lg:gap-4">
                        <button
                            onClick={toggleTheme}
                            className="w-12 h-12 rounded-2xl bg-gray-100 dark:bg-white/5 flex items-center justify-center hover:bg-gray-200 dark:hover:bg-white/10 transition-all text-gray-500 dark:text-gray-400"
                        >
                            {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
                        </button>

                        <div className="hidden md:flex flex-col items-end mx-2 px-6 border-r border-gray-200 dark:border-white/10 border-l lg:border-l-0 h-10 justify-center">
                            <div className="text-primary font-black text-xs tracking-tight">وقت الخدمة</div>
                            <div className="text-gray-400 font-black text-lg tracking-widest font-mono leading-none">
                                {new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}
                            </div>
                        </div>

                        <button
                            onClick={handleLogout}
                            className="flex items-center gap-2 px-6 py-3 bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 hover:bg-red-500 hover:text-white rounded-2xl transition-all font-black text-xs h-12"
                        >
                            <LogOut className="w-4 h-4" />
                            <span className="hidden sm:inline">خروج</span>
                        </button>
                    </div>
                </div>
            </header>

            {/* Content */}
            <main className="flex-1 overflow-hidden relative p-4 lg:p-8">
                {/* Background Pattern */}
                <div className="absolute inset-0 opacity-[0.02] pointer-events-none"
                    style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%239C92AC' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")` }}>
                </div>

                <div className="h-full overflow-y-auto custom-scrollbar">
                    <div className="max-w-[1920px] mx-auto pb-20">
                        {pendingOrders.length > 0 ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6 lg:gap-8">
                                {pendingOrders.map((order, index) => (
                                    <div key={order.id} className="animate-slide-up" style={{ animationDelay: `${index * 100}ms` }}>
                                        <Card
                                            className={`relative flex flex-col h-[500px] border-none shadow-xl transition-all duration-300 group hover:-translate-y-2
                                                ${order.status === 'READY'
                                                    ? 'bg-emerald-50 dark:bg-emerald-900/10 ring-2 ring-emerald-500/30'
                                                    : order.isUrgent
                                                        ? 'bg-red-50 dark:bg-red-900/10 ring-2 ring-red-500/30 shadow-red-500/10'
                                                        : 'bg-white dark:bg-white/5 ring-1 ring-black/5 dark:ring-white/5'
                                                } !rounded-[2.5rem] overflow-hidden`}
                                        >
                                            {/* Order Header */}
                                            <div className={`p-6 flex justify-between items-start border-b ${order.status === 'READY' ? 'border-emerald-100 dark:border-emerald-500/20' : order.isUrgent ? 'border-red-100 dark:border-red-500/20' : 'border-gray-50 dark:border-white/5'}`}>
                                                <div className="flex items-center gap-4">
                                                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl shadow-inner ${order.status === 'READY' ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400' :
                                                        order.isUrgent ? 'bg-red-100 text-red-600 dark:bg-red-500/20 dark:text-red-400 animate-pulse' :
                                                            'bg-gray-100 text-gray-600 dark:bg-white/10 dark:text-white'
                                                        }`}>
                                                        {order.tableId ? <Hash className="w-6 h-6" /> : <UtensilsCrossed className="w-6 h-6" />}
                                                    </div>
                                                    <div>
                                                        <h3 className="text-xl font-black text-dark dark:text-white leading-none mb-2">
                                                            {order.tableId ? `طاولة ${tables.find(t => t.id === order.tableId)?.tableNumber || '?'}` : 'سفري'}
                                                        </h3>
                                                        <div className="flex items-center gap-2">
                                                            <Clock className="w-3.5 h-3.5 text-gray-400" />
                                                            <span className="text-[11px] font-black text-gray-400 uppercase tracking-widest dir-ltr">
                                                                {new Date(order.createdAt).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Items List */}
                                            <div className="flex-1 p-6 overflow-y-auto custom-scrollbar bg-white/50 dark:bg-transparent">
                                                <div className="space-y-3">
                                                    {Array.isArray(order.items) && order.items.map((item: any, idx: number) => (
                                                        <div key={idx} className="flex items-start gap-3 p-3 rounded-2xl bg-white dark:bg-white/5 ring-1 ring-gray-100 dark:ring-white/5 shadow-sm">
                                                            <span className="w-8 h-8 flex items-center justify-center bg-gray-50 dark:bg-white/10 rounded-lg text-sm font-black text-gray-500 dark:text-gray-300">
                                                                x{item.quantity}
                                                            </span>
                                                            <div className="flex-1">
                                                                <h4 className="font-bold text-dark dark:text-white text-base leading-tight">
                                                                    {getProductName(item.productId)}
                                                                </h4>
                                                                {item.notes && (
                                                                    <p className="text-[11px] text-accent font-bold mt-1.5 flex items-center gap-1">
                                                                        <span className="w-1.5 h-1.5 rounded-full bg-accent inline-block"></span>
                                                                        {item.notes}
                                                                    </p>
                                                                )}
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>

                                            {/* Actions */}
                                            <div className="p-4 bg-gray-50 dark:bg-black/20 mt-auto">
                                                {currentUser?.role === UserRole.CHEF ? (
                                                    <button
                                                        onClick={() => markOrderReady(order.id)}
                                                        className="w-full h-14 bg-primary hover:bg-primary-hover text-white rounded-2xl font-black text-lg flex items-center justify-center gap-2 shadow-lg shadow-primary/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
                                                    >
                                                        <CheckCircle className="w-5 h-5" />
                                                        تم التحضير
                                                    </button>
                                                ) : (
                                                    order.status === 'READY' ? (
                                                        <button
                                                            onClick={() => finishOrder(order.id)}
                                                            className="w-full h-14 bg-emerald-500 hover:bg-emerald-600 text-white rounded-2xl font-black text-lg flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
                                                        >
                                                            <CheckCircle className="w-5 h-5" />
                                                            تسليم للعميل
                                                        </button>
                                                    ) : (
                                                        <div className="flex gap-3">
                                                            <button
                                                                onClick={() => setOrderUrgency(order.id, !order.isUrgent)}
                                                                className={`flex-1 h-14 rounded-2xl font-black text-sm flex items-center justify-center gap-2 transition-all ${order.isUrgent
                                                                    ? 'bg-red-500 text-white shadow-red-500/30'
                                                                    : 'bg-white dark:bg-white/5 text-gray-600 dark:text-gray-300 hover:bg-red-50 dark:hover:bg-red-500/10 hover:text-red-500'
                                                                    }`}
                                                            >
                                                                <Flame className={`w-4 h-4 ${order.isUrgent ? 'fill-current' : ''}`} />
                                                                {order.isUrgent ? 'إلغاء العاجل' : 'استعجال'}
                                                            </button>
                                                            <button
                                                                onClick={() => finishOrder(order.id)}
                                                                className="w-14 h-14 bg-white dark:bg-white/5 text-emerald-500 rounded-2xl flex items-center justify-center hover:bg-emerald-50 dark:hover:bg-emerald-500/10 transition-all border border-gray-100 dark:border-white/5"
                                                                title="إنهاء"
                                                            >
                                                                <CheckCircle className="w-6 h-6" />
                                                            </button>
                                                        </div>
                                                    )
                                                )}
                                            </div>
                                        </Card>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center h-[60vh] text-center animate-fade-in">
                                <div className="w-40 h-40 bg-white dark:bg-white/5 rounded-full flex items-center justify-center text-8xl mb-6 shadow-2xl grayscale opacity-30">
                                    🧑‍🍳
                                </div>
                                <h2 className="text-4xl font-black text-dark dark:text-white mb-4">المطبخ هادئ الآن</h2>
                                <p className="text-xl text-gray-400 dark:text-gray-500 max-w-md mx-auto leading-relaxed">
                                    لا توجد طلبات معلقة في الوقت الحالي. استعد للطلبات القادمة!
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
};
