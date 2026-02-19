import React from 'react';
import { Card } from './Card';
import { Trophy } from 'lucide-react';

interface ProductStat {
    name: string;
    quantity: number;
    revenue: number;
}

interface TopProductsProps {
    data: ProductStat[];
}

export const TopProducts: React.FC<TopProductsProps> = ({ data }) => {
    // Calculate total revenue from top products to show percentage
    const totalTopRevenue = data.reduce((sum, item) => sum + item.revenue, 0);
    const maxRevenue = data.length > 0 ? Math.max(...data.map(i => i.revenue)) : 0;

    return (
        <Card className="bg-white dark:bg-white/5 border-none !rounded-[2.5rem] p-8 shadow-sm transition-colors h-full flex flex-col relative overflow-hidden">
            {/* Header */}
            <div className="flex items-center gap-4 mb-8 z-10">
                <div className="w-14 h-14 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center shadow-inner relative overflow-hidden group">
                    <div className="absolute inset-0 bg-amber-500/20 blur-xl opacity-50 group-hover:opacity-100 transition-opacity"></div>
                    <Trophy className="w-7 h-7 relative z-10" />
                </div>
                <div>
                    <h3 className="text-2xl font-black text-dark dark:text-white tracking-tight">الأكثر مبيعاً</h3>
                    <p className="text-[11px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mt-1">أفضل الأصناف أداءً هذا الشهر</p>
                </div>
            </div>

            {/* List */}
            <div className="space-y-6 flex-1 overflow-y-auto custom-scrollbar pr-2 -mr-2">
                {data.map((item, index) => {
                    const width = maxRevenue > 0 ? (item.revenue / maxRevenue) * 100 : 0;
                    const percentageOfTotal = totalTopRevenue > 0 ? ((item.revenue / totalTopRevenue) * 100).toFixed(0) : 0;

                    return (
                        <div key={index} className="group relative animate-slide-up" style={{ animationDelay: `${index * 100}ms` }}>
                            {/* Grid Layout for Item */}
                            <div className="flex items-center gap-4 mb-3 relative z-10">
                                {/* Rank Number */}
                                <div className="font-black text-4xl italic text-gray-100 dark:text-white/5 w-12 text-center group-hover:text-primary/20 transition-colors">
                                    {(index + 1).toString().padStart(2, '0')}
                                </div>

                                {/* Info */}
                                <div className="flex-1 min-w-0">
                                    <h4 className="font-black text-dark dark:text-white text-base truncate group-hover:text-primary transition-colors">{item.name}</h4>
                                    <div className="flex items-center gap-2 mt-1">
                                        <span className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-wider">{item.quantity} طلب</span>
                                        <span className="w-1 h-1 bg-gray-300 dark:bg-gray-700 rounded-full"></span>
                                        <span className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-wider">{percentageOfTotal}% من الإجمالي</span>
                                    </div>
                                </div>

                                {/* Revenue Badge */}
                                <div className="text-right flex-shrink-0">
                                    <div className="font-black text-dark dark:text-white bg-gray-50 dark:bg-black/20 px-3 py-2 rounded-xl border border-gray-100 dark:border-white/5 shadow-sm text-xs flex flex-col items-center min-w-[80px]">
                                        <span>{item.revenue.toLocaleString()}</span>
                                        <span className="text-[8px] text-gray-400 uppercase tracking-tighter">ج.م</span>
                                    </div>
                                </div>
                            </div>

                            {/* Progress Bar Container */}
                            <div className="relative h-2.5 w-full bg-gray-100 dark:bg-black/20 rounded-full overflow-hidden">
                                {/* Animated Progress Bar */}
                                <div
                                    className={`h-full rounded-full transition-all duration-[1500ms] ease-out relative shadow-[0_0_10px_rgba(0,0,0,0.1)] 
                                        ${index === 0 ? 'bg-gradient-to-r from-amber-400 to-amber-600 shadow-amber-500/30' :
                                            index === 1 ? 'bg-gradient-to-r from-gray-400 to-gray-600 shadow-gray-500/30' :
                                                index === 2 ? 'bg-gradient-to-r from-orange-400 to-orange-600 shadow-orange-500/30' :
                                                    'bg-gradient-to-r from-primary/60 to-primary shadow-primary/30'
                                        }`}
                                    style={{ width: `${width}%` }}
                                >
                                    <div className="absolute top-0 right-0 w-full h-full bg-white/20 animate-pulse"></div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {data.length === 0 && (
                <div className="flex flex-col items-center justify-center py-12 flex-1 opacity-50">
                    <div className="w-20 h-20 bg-gray-100 dark:bg-white/5 rounded-full flex items-center justify-center text-4xl mb-4 grayscale opacity-30">
                        🏆
                    </div>
                    <p className="text-gray-400 dark:text-gray-500 font-black text-sm uppercase tracking-widest text-center">لا توجد بيانات مبيعات كافية</p>
                    <p className="text-gray-300 dark:text-gray-600 text-xs mt-2 text-center">بمجرد بدء البيع، ستظهر المنتجات الأفضل هنا.</p>
                </div>
            )}
        </Card>
    );
};
