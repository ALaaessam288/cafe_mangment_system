import React, { useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { InvoiceStatus } from '../../domain/enums';
import { Bell, Flame } from 'lucide-react';

export const NotificationManager: React.FC = () => {
    useEffect(() => {
        const handleEvent = (data: any) => {
            if (data.type === 'update') {
                if (data.data.status === InvoiceStatus.READY) {
                    const audio = new Audio('/sounds/notification.mp3');
                    audio.play().catch(() => { });

                    toast.custom((t) => (
                        <div
                            className={`${t.visible ? 'animate-enter' : 'animate-leave'} max-w-md w-full bg-white dark:bg-gray-800 shadow-2xl rounded-2xl pointer-events-auto flex border border-emerald-500/20 ring-1 ring-black/5 dark:ring-white/10 overflow-hidden relative`}
                        >
                            <div className="absolute top-0 right-0 w-1.5 h-full bg-emerald-500"></div>
                            <div className="flex-1 w-0 p-4 pl-5">
                                <div className="flex items-start">
                                    <div className="flex-shrink-0 pt-0.5">
                                        <div className="h-10 w-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                                            <Bell className="h-5 w-5 text-emerald-600 dark:text-emerald-400 animate-bounce" />
                                        </div>
                                    </div>
                                    <div className="flex-1 mr-3 text-right">
                                        <p className="text-sm font-black text-dark dark:text-white">طلب جاهز! 🍽️</p>
                                        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400 font-bold leading-relaxed">
                                            تم تحضير الطلب للطاولة رقم <span className="text-emerald-600 dark:text-emerald-400 font-black">{data.data.tableId || 'سفري'}</span>
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className="flex border-r border-gray-100 dark:border-white/5">
                                <button
                                    onClick={() => toast.dismiss(t.id)}
                                    className="w-full border border-transparent rounded-none p-4 flex items-center justify-center text-sm font-bold text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 focus:outline-none transition-colors"
                                >
                                    إغلاق
                                </button>
                            </div>
                        </div>
                    ), { duration: 5000, position: 'top-left' });
                } else if (data.data.isUrgent === true) {
                    const audio = new Audio('/sounds/notification.mp3');
                    audio.play().catch(() => { });

                    toast.custom((t) => (
                        <div
                            className={`${t.visible ? 'animate-enter' : 'animate-leave'} max-w-md w-full bg-white dark:bg-gray-800 shadow-2xl rounded-2xl pointer-events-auto flex border border-red-500/20 ring-1 ring-black/5 dark:ring-white/10 overflow-hidden relative`}
                        >
                            <div className="absolute top-0 right-0 w-1.5 h-full bg-red-500"></div>
                            <div className="flex-1 w-0 p-4 pl-5">
                                <div className="flex items-start">
                                    <div className="flex-shrink-0 pt-0.5">
                                        <div className="h-10 w-10 rounded-xl bg-red-500/10 flex items-center justify-center">
                                            <Flame className="h-5 w-5 text-red-600 dark:text-red-400 animate-pulse" />
                                        </div>
                                    </div>
                                    <div className="flex-1 mr-3 text-right">
                                        <p className="text-sm font-black text-dark dark:text-white">استعجال طلب! 🔥</p>
                                        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400 font-bold leading-relaxed">
                                            الكاشير يستعجل الطلب للطاولة رقم <span className="text-red-600 dark:text-red-400 font-black">{data.data.tableId || 'سفري'}</span>
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className="flex border-r border-gray-100 dark:border-white/5">
                                <button
                                    onClick={() => toast.dismiss(t.id)}
                                    className="w-full border border-transparent rounded-none p-4 flex items-center justify-center text-sm font-bold text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 focus:outline-none transition-colors"
                                >
                                    إغلاق
                                </button>
                            </div>
                        </div>
                    ), { duration: 5000, position: 'top-left' });
                }
            }
        };

        if ((window as any).electron) {
            const unsub = (window as any).electron.db.on('db:change:invoices', handleEvent);
            return () => (window as any).electron.db.removeListener('db:change:invoices', unsub);
        } else {
            // Web environment fallback via SSE
            const apiBase = `http://${window.location.hostname}:3001/api/db`;
            // Singleton pattern for EventSource to avoid multiple connections in dev
            const eventSource = (window as any)._posEventSource || new EventSource(`${apiBase}/events`);
            if (!(window as any)._posEventSource) {
                (window as any)._posEventSource = eventSource;
            }

            const sseHandler = (e: MessageEvent) => {
                try {
                    const parsed = JSON.parse(e.data);
                    // Standardize event structure
                    if (parsed.event === 'db:change:invoices') {
                        handleEvent({ type: 'update', data: parsed.data });
                    }
                } catch (err) {
                    console.error('SSE Parse Error', err);
                }
            };

            eventSource.addEventListener('message', sseHandler);
            return () => eventSource.removeEventListener('message', sseHandler);
        }
    }, []);

    return null; // This component handles side effects only
};
