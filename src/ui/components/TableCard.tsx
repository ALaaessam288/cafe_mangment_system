import React from 'react';
import { Bell, CheckCircle, Clock } from 'lucide-react';
import { TableStatus } from '../../domain/enums';
import { useStore } from '../hooks/useStore';
import { Card } from './Card';

interface TableCardProps {
    id: string;
    tableNumber: string;
    capacity: number;
    status: TableStatus;
    kitchenOrder?: any;
    onClick: () => void;
}

export const TableCard: React.FC<TableCardProps> = ({
    tableNumber,
    status,
    kitchenOrder,
    onClick
}) => {
    const { setOrderUrgency, finishOrder } = useStore();

    const handleUrgencyToggle = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (kitchenOrder) {
            setOrderUrgency(kitchenOrder.id, !kitchenOrder.isUrgent);
        }
    };

    const handleFinish = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (kitchenOrder) {
            finishOrder(kitchenOrder.id);
        }
    };

    return (
        <Card
            onClick={onClick}
            className={`relative group overflow-hidden border-2 flex flex-col items-center justify-center p-6 cursor-pointer
                ${status === TableStatus.AVAILABLE ? 'bg-white dark:bg-gray-800/50 border-emerald-500/10 hover:border-emerald-500/30' :
                    status === TableStatus.OCCUPIED ? 'bg-rose-50/30 dark:bg-rose-500/5 border-rose-500/20 hover:border-rose-500/40' :
                        'bg-amber-50/30 dark:bg-amber-500/5 border-amber-500/20 hover:border-amber-500/40'}
                hover:shadow-2xl hover:-translate-y-1 transition-all duration-500 rounded-[2.5rem] min-h-[180px]`}
        >
            {/* Background Decoration */}
            <div className={`absolute -top-10 -right-10 w-32 h-32 rounded-full opacity-[0.03] transition-transform duration-1000 group-hover:scale-150 
                ${status === TableStatus.AVAILABLE ? 'bg-emerald-500' : status === TableStatus.OCCUPIED ? 'bg-rose-500' : 'bg-amber-500'}`}
            />

            {/* Status Quick Actions */}
            {kitchenOrder && (
                <div className="absolute top-4 left-4 flex flex-col gap-2 z-10 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-2 group-hover:translate-x-0">
                    <button
                        onClick={handleUrgencyToggle}
                        className={`w-9 h-9 rounded-xl shadow-lg flex items-center justify-center transition-all hover:scale-110 active:scale-95
                            ${kitchenOrder.isUrgent ? 'bg-rose-500 text-white' : 'glass bg-white/80 text-rose-500'}
                        `}
                    >
                        <Bell className={`w-4 h-4 ${kitchenOrder.isUrgent ? 'animate-swing' : ''}`} />
                    </button>
                    {kitchenOrder.status === 'READY' && (
                        <button
                            onClick={handleFinish}
                            className="w-9 h-9 rounded-xl bg-emerald-500 text-white shadow-lg flex items-center justify-center transition-all hover:scale-110 active:scale-95"
                        >
                            <CheckCircle className="w-4 h-4" />
                        </button>
                    )}
                </div>
            )}

            {/* Main Content */}
            <div className="relative z-10 flex flex-col items-center">
                <span className="text-[10px] font-black tracking-[0.2em] text-gray-400 dark:text-gray-500 uppercase mb-2">الطاولة</span>
                <div className={`text-5xl font-black transition-all duration-500 group-hover:scale-110 
                    ${status === TableStatus.OCCUPIED ? 'text-rose-600 dark:text-rose-400' :
                        status === TableStatus.AVAILABLE ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600'}`}>
                    {tableNumber}
                </div>

                {/* Status Badge */}
                <div className={`mt-5 px-4 py-1.5 rounded-2xl text-[10px] font-black flex items-center gap-2 border shadow-sm
                    ${status === TableStatus.AVAILABLE ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600' :
                        status === TableStatus.OCCUPIED ? 'bg-rose-500/10 border-rose-500/20 text-rose-600' :
                            'bg-amber-500/10 border-amber-500/20 text-amber-600'}`}>
                    <span className={`w-2 h-2 rounded-full ${status === TableStatus.AVAILABLE ? 'bg-emerald-500' : status === TableStatus.OCCUPIED ? 'bg-rose-500' : 'bg-amber-500'} animate-pulse`} />
                    {status === TableStatus.AVAILABLE ? 'متاحة' : status === TableStatus.OCCUPIED ? 'مشغولة' : 'محجوزة'}
                </div>

                {/* Kitchen Indicators */}
                {kitchenOrder && (
                    <div className="mt-3 flex items-center gap-2">
                        {kitchenOrder.status === 'READY' ? (
                            <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-500 text-white rounded-lg text-[9px] font-black shadow-md animate-bounce">
                                <CheckCircle className="w-3 h-3" />
                                جاهز للتسليم
                            </div>
                        ) : (
                            <div className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-[9px] font-black shadow-sm
                                ${kitchenOrder.isUrgent ? 'bg-rose-500 text-white animate-pulse' : 'bg-gray-100 dark:bg-gray-700 text-gray-500'}`}>
                                <Clock className="w-3 h-3" />
                                قيد التحضير
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Bottom Glow Decoration */}
            <div className={`absolute bottom-0 left-1/2 -translate-x-1/2 w-1/2 h-1 blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500
                ${status === TableStatus.AVAILABLE ? 'bg-emerald-500' : status === TableStatus.OCCUPIED ? 'bg-rose-500' : 'bg-amber-500'}`}
            />
        </Card>
    );
};
