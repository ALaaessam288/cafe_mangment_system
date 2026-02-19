import React, { useState, useEffect } from 'react';
import { AuditRepository } from '../../data/repositories/AuditRepository';
import { Card } from './Card';
import { toast } from 'react-hot-toast';
import { ShieldCheck, RefreshCcw, Search, Clock, Activity, ArrowRight, User } from 'lucide-react';

export const AuditLogViewer: React.FC = () => {
    const [logs, setLogs] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const auditRepo = new AuditRepository();

    const loadLogs = async () => {
        setIsLoading(true);
        try {
            const data = await auditRepo.getRecent(100);
            setLogs(data);
        } catch (error) {
            console.error('Failed to load logs:', error);
            toast.error('فشل في تحميل سجل العمليات');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadLogs();
    }, []);

    const filteredLogs = logs.filter(log =>
        (log.userName?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
        (log.action?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
        (JSON.stringify(log.details || {}).toLowerCase().includes(searchTerm.toLowerCase()))
    );

    const getActionStyle = (action: string) => {
        const styles: Record<string, { bg: string, text: string, border: string, icon?: string }> = {
            'ADD_PRODUCT': { bg: 'bg-emerald-500/10', text: 'text-emerald-500', border: 'border-emerald-500/20', icon: '➕' },
            'UPDATE_PRODUCT': { bg: 'bg-amber-500/10', text: 'text-amber-500', border: 'border-amber-500/20', icon: '✏️' },
            'DELETE_PRODUCT': { bg: 'bg-red-500/10', text: 'text-red-500', border: 'border-red-500/20', icon: '🗑️' },
            'DELETE_TABLE': { bg: 'bg-red-500/10', text: 'text-red-500', border: 'border-red-500/20', icon: '🗑️' },
            'MOVE_TABLE': { bg: 'bg-blue-500/10', text: 'text-blue-500', border: 'border-blue-500/20', icon: '↔️' },
            'PAY_INVOICE': { bg: 'bg-green-500/10', text: 'text-green-500', border: 'border-green-500/20', icon: '💰' },
            'MERGE_TABLES': { bg: 'bg-purple-500/10', text: 'text-purple-500', border: 'border-purple-500/20', icon: '🔗' },
            'LOGIN': { bg: 'bg-primary/10', text: 'text-primary', border: 'border-primary/20', icon: '🔓' },
        };
        return styles[action] || { bg: 'bg-gray-500/10', text: 'text-gray-500', border: 'border-gray-500/20', icon: '📝' };
    };

    const formatAction = (action: string) => {
        const labels: Record<string, string> = {
            'ADD_PRODUCT': 'إضافة منتج',
            'UPDATE_PRODUCT': 'تعديل منتج',
            'DELETE_PRODUCT': 'حذف منتج',
            'ADD_CATEGORY': 'إضافة قسم',
            'UPDATE_CATEGORY': 'تعديل قسم',
            'DELETE_CATEGORY': 'حذف قسم',
            'DELETE_TABLE': 'حذف طاولة',
            'ADD_TABLE': 'إضافة طاولة',
            'MOVE_TABLE': 'نقل طاولة',
            'MERGE_TABLES': 'دمج طاولات',
            'PAY_INVOICE': 'دفع فاتورة',
            'UPDATE_INVOICE_STATUS': 'تحديث حالة الطلب',
            'LOGIN': 'تسجيل دخول',
        };
        return labels[action] || action;
    };

    return (
        <div className="space-y-8 animate-fade-in" dir="rtl">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 sticky top-0 z-20 bg-gray-50/95 dark:bg-dark-deep/95 backdrop-blur-xl py-6 -mt-8 mx-[-2px] border-b border-gray-100 dark:border-white/5">
                <div>
                    <h2 className="text-3xl font-black text-dark dark:text-white flex items-center gap-3">
                        <ShieldCheck className="w-8 h-8 text-primary" />
                        سجلات النشاط
                    </h2>
                    <p className="text-gray-400 font-bold text-sm mt-1">تتبع التغييرات والعمليات الحساسة لضمان أمن النظام</p>
                </div>
                <div className="flex items-center gap-4">
                    <div className="relative group">
                        <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-primary transition-colors" />
                        <input
                            type="text"
                            placeholder="بحث في السجلات..."
                            className="pr-12 pl-4 py-3 bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 focus:border-primary/50 rounded-2xl outline-none font-bold text-xs dark:text-white shadow-sm transition-all w-64 focus:w-80"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <button
                        onClick={loadLogs}
                        disabled={isLoading}
                        className="w-12 h-12 bg-white dark:bg-white/5 rounded-2xl flex items-center justify-center text-primary shadow-sm border border-gray-200 dark:border-white/10 hover:bg-primary hover:text-white transition-all hover:rotate-180 duration-500"
                        title="تحديث البيانات"
                    >
                        <RefreshCcw className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
                    </button>
                </div>
            </div>

            {/* Timeline View */}
            <div className="relative pb-20">
                {/* Vertical Line */}
                <div className="absolute right-8 top-8 bottom-20 w-px bg-gradient-to-b from-gray-200 via-gray-200 to-transparent dark:from-white/10 dark:via-white/10 hidden md:block"></div>

                <div className="space-y-6">
                    {filteredLogs.map((log, index) => {
                        const style = getActionStyle(log.action);
                        return (
                            <div key={log.id} className="relative md:pr-20 group animate-slide-up" style={{ animationDelay: `${index * 50}ms` }}>
                                {/* Timeline Dot */}
                                <div className={`absolute right-[25px] top-8 w-4 h-4 rounded-full border-4 border-gray-50 dark:border-[#0B0C15] ${style.bg.replace('/10', '')} z-10 hidden md:block shadow-lg transition-transform duration-500 group-hover:scale-150`}></div>

                                <Card className="bg-white dark:bg-white/5 border-none !rounded-[2rem] p-6 shadow-sm hover:shadow-xl hover:shadow-primary/5 transition-all duration-300 group-hover:-translate-y-1 border border-transparent dark:border-white/5 group-hover:border-primary/10">
                                    <div className="flex flex-col lg:flex-row gap-6">
                                        {/* Icon & User */}
                                        <div className="flex items-start gap-4 min-w-[200px]">
                                            <div className={`w-14 h-14 rounded-2xl ${style.bg} flex items-center justify-center text-2xl border ${style.border}`}>
                                                {style.icon}
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-2 mb-1">
                                                    <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider ${style.bg} ${style.text} border ${style.border}`}>
                                                        {formatAction(log.action)}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-2 text-gray-400 font-bold text-[10px] mt-2">
                                                    <Clock className="w-3 h-3" />
                                                    <span className="dir-ltr">
                                                        {new Date(log.createdAt).toLocaleDateString('ar-EG')} - {new Date(log.createdAt).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Details */}
                                        <div className="flex-1 pt-1 lg:pt-0">
                                            <h4 className="font-black text-sm text-dark dark:text-white mb-3 flex items-center gap-2">
                                                <User className="w-4 h-4 text-gray-400" />
                                                <span className="text-primary">{log.userName || 'مستخدم غير معروف'}</span>
                                                <ArrowRight className="w-3 h-3 text-gray-300 rtl:rotate-180" />
                                                <span className="text-gray-500 dark:text-gray-400">قام بتنفيذ عملية {formatAction(log.action)}</span>
                                            </h4>

                                            {/* Action JSON Details */}
                                            {(() => {
                                                try {
                                                    if (!log.details) return null;
                                                    const detailsObj = typeof log.details === 'string' ? JSON.parse(log.details) : log.details;
                                                    if (!detailsObj || Object.keys(detailsObj).length === 0) return null;

                                                    return (
                                                        <div className="bg-gray-50 dark:bg-black/20 rounded-2xl p-4 border border-gray-100 dark:border-white/5 text-xs font-mono overflow-x-auto">
                                                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-2">
                                                                {Object.entries(detailsObj).map(([key, val]: any) => {
                                                                    if (key === 'password' || key === 'token') return null;
                                                                    return (
                                                                        <div key={key} className="flex flex-col">
                                                                            <span className="text-[9px] font-black uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-0.5">{key}</span>
                                                                            <span className="text-dark dark:text-gray-300 font-bold truncate" title={val?.toString()}>{val?.toString()}</span>
                                                                        </div>
                                                                    )
                                                                })}
                                                            </div>
                                                        </div>
                                                    );
                                                } catch { return null; }
                                            })()}
                                        </div>
                                    </div>
                                </Card>
                            </div>
                        );
                    })}
                </div>

                {filteredLogs.length === 0 && !isLoading && (
                    <div className="flex flex-col items-center justify-center py-24 text-center opacity-50">
                        <div className="w-24 h-24 bg-gray-100 dark:bg-white/5 rounded-full flex items-center justify-center text-4xl mb-6 grayscale opacity-30">
                            <Activity className="w-12 h-12 text-gray-400" />
                        </div>
                        <p className="font-black text-dark dark:text-white text-lg">لا توجد سجلات مطابقة</p>
                        <p className="text-gray-400 dark:text-gray-500 mt-2 text-sm font-bold">حاول تغيير مصطلحات البحث أو قم بإلغاء التصفية</p>
                    </div>
                )}
            </div>
        </div>
    );
};
