import React from 'react';
import { Card } from './Card';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface StatsCardProps {
    title: string;
    value: string | number;
    icon?: React.ReactNode;
    description?: string;
    trend?: 'up' | 'down' | 'neutral';
    trendValue?: string;
}

export const StatsCard: React.FC<StatsCardProps> = ({ title, value, icon, description, trend, trendValue }) => {
    return (
        <Card className="relative overflow-hidden p-6 bg-white dark:bg-white/5 !rounded-[2rem] border-none shadow-sm hover:shadow-xl hover:shadow-primary/5 transition-all duration-500 group">
            {/* Background Decoration */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-primary/10 to-transparent rounded-full -mr-10 -mt-10 blur-2xl transition-transform duration-700 group-hover:scale-150 opacity-0 group-hover:opacity-100"></div>

            <div className="relative z-10 flex flex-col h-full justify-between">
                <div className="flex justify-between items-start mb-4">
                    <div className="w-12 h-12 rounded-2xl bg-gray-50 dark:bg-white/10 flex items-center justify-center text-xl text-gray-400 dark:text-gray-300 group-hover:text-primary group-hover:bg-primary/10 transition-all duration-300 shadow-inner">
                        {icon}
                    </div>
                    {trend && (
                        <div className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider ${trend === 'up' ? 'bg-emerald-500/10 text-emerald-500' :
                                trend === 'down' ? 'bg-red-500/10 text-red-500' :
                                    'bg-gray-500/10 text-gray-500'
                            }`}>
                            {trend === 'up' && <TrendingUp className="w-3 h-3" />}
                            {trend === 'down' && <TrendingDown className="w-3 h-3" />}
                            {trend === 'neutral' && <Minus className="w-3 h-3" />}
                            {trendValue}
                        </div>
                    )}
                </div>

                <div>
                    <h3 className="text-3xl font-black text-dark dark:text-white tracking-tight mb-1 group-hover:translate-x-1 transition-transform">{value}</h3>
                    <p className="text-gray-400 dark:text-gray-500 text-xs font-bold uppercase tracking-widest">{title}</p>
                </div>

                {description && (
                    <div className="mt-4 pt-4 border-t border-gray-50 dark:border-white/5">
                        <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 leading-relaxed">
                            {description}
                        </p>
                    </div>
                )}
            </div>
        </Card>
    );
};
