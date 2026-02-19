import React, { useState } from 'react';
import {
    Plus,
    Trash2,
    Edit3,
    Hash,
    Users as UsersIcon,
    X,
    Save,
    LayoutDashboard,
    Coffee
} from 'lucide-react';
import { useStore } from '../hooks/useStore';
import { Button } from './Button';
import { Card } from './Card';
import { TableStatus } from '../../domain/enums';
import { toast } from 'react-hot-toast';
import { useConfirmationStore } from '../hooks/confirmationStore';

export const TableManager: React.FC = () => {
    const {
        tables,
        addTable,
        updateTable,
        deleteTable
    } = useStore();
    const { requestConfirmation } = useConfirmationStore();

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingTable, setEditingTable] = useState<any>(null);
    const [formData, setFormData] = useState({ tableNumber: '', capacity: 4 });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editingTable) {
                await updateTable(editingTable.id, formData);
                toast.success('تم تحديث الطاولة بنجاح');
            } else {
                await addTable({
                    ...formData,
                    status: TableStatus.AVAILABLE,
                });
                toast.success('تم إضافة الطاولة بنجاح');
            }
            setIsModalOpen(false);
            setEditingTable(null);
            setFormData({ tableNumber: '', capacity: 4 });
        } catch (error: any) {
            if (error.message === 'DUPLICATE_TABLE') {
                toast.error('رقم هذه الطاولة موجود بالفعل');
            } else {
                toast.error('حدث خطأ أثناء حفظ الطاولة');
            }
        }
    };

    const handleEdit = (table: any) => {
        setEditingTable(table);
        setFormData({ tableNumber: table.tableNumber, capacity: table.capacity });
        setIsModalOpen(true);
    };

    return (
        <div className="space-y-8 animate-fade-in" dir="rtl">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 sticky top-0 z-20 bg-gray-50/95 dark:bg-[#0b0c10]/95 backdrop-blur-xl py-6 -mt-8 border-b border-gray-100 dark:border-white/5 mx-[-2px]">
                <div>
                    <h2 className="text-3xl font-black text-dark dark:text-white flex items-center gap-3">
                        <LayoutDashboard className="w-8 h-8 text-primary" />
                        هيكل الصالة
                    </h2>
                    <p className="text-gray-400 font-bold text-sm mt-1">توزيع الطاولات وسعة الجلوس لكل منطقة</p>

                    {/* Legend */}
                    <div className="flex items-center gap-4 mt-4">
                        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(34,197,94,0.4)] animate-pulse"></span>
                            <span className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">متاح</span>
                        </div>
                        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/20">
                            <span className="w-2 h-2 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.4)]"></span>
                            <span className="text-[10px] font-black text-red-600 dark:text-red-400 uppercase tracking-wider">مشغول</span>
                        </div>
                    </div>
                </div>
                <Button
                    onClick={() => { setEditingTable(null); setFormData({ tableNumber: '', capacity: 4 }); setIsModalOpen(true); }}
                    className="h-12 px-8 rounded-2xl shadow-lg shadow-primary/20 bg-primary hover:bg-primary-hover text-xs transition-transform hover:scale-105 active:scale-95"
                >
                    <Plus className="w-5 h-5 ml-2" />
                    <span className="font-black text-sm">طاولة جديدة</span>
                </Button>
            </div>

            {/* Grid with Internal Scrolling */}
            <div className="pb-20">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-8">
                    {tables.sort((a, b) => {
                        const numA = parseInt(a.tableNumber.match(/\d+/)?.join('') || '0');
                        const numB = parseInt(b.tableNumber.match(/\d+/)?.join('') || '0');
                        return numA - numB;
                    }).map((table, index) => (
                        <div key={table.id} className="relative group animate-slide-up" style={{ animationDelay: `${index * 50}ms` }}>
                            {/* Glow Effect */}
                            <div className={`absolute -inset-0.5 rounded-[2.5rem] bg-gradient-to-br opacity-0 group-hover:opacity-40 transition duration-500 blur-xl ${table.status === TableStatus.AVAILABLE ? 'from-emerald-400/50 to-emerald-600/50' : 'from-red-400/50 to-red-600/50'
                                }`}></div>

                            <Card className="relative h-full bg-white dark:bg-white/5 border-none !rounded-[2.25rem] p-8 flex flex-col items-center justify-center transition-all duration-500 group-hover:translate-y-[-4px] group-hover:shadow-2xl shadow-sm overflow-hidden min-h-[280px]">
                                {
                                    /* Seats Visualization */
                                    Array.from({ length: Math.min(table.capacity, 8) }).map((_, i) => {
                                        const angle = (360 / Math.min(table.capacity, 8)) * i;
                                        const radius = 36; // Distance from center
                                        return (
                                            <div
                                                key={i}
                                                className={`absolute w-2.5 h-2.5 rounded-full transition-colors duration-300 ${table.status === TableStatus.AVAILABLE ? 'bg-emerald-200 dark:bg-emerald-900 group-hover:bg-emerald-400' : 'bg-red-200 dark:bg-red-900 group-hover:bg-red-400'
                                                    }`}
                                                style={{
                                                    top: `calc(50% - 30px + ${Math.sin(angle * Math.PI / 180) * radius}px)`,
                                                    left: `calc(50% + ${Math.cos(angle * Math.PI / 180) * radius}px)`,
                                                }}
                                            />
                                        );
                                    })
                                }

                                <div className={`w-20 h-20 rounded-[1.5rem] mb-6 flex items-center justify-center text-3xl shadow-xl transition-transform duration-500 group-hover:scale-110 z-10 relative ${table.status === TableStatus.AVAILABLE
                                        ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 ring-4 ring-emerald-100 dark:ring-emerald-500/20'
                                        : 'bg-red-50 dark:bg-red-500/10 text-red-600 ring-4 ring-red-100 dark:ring-red-500/20'
                                    }`}>
                                    {table.status === TableStatus.AVAILABLE ? <Coffee className="w-8 h-8" /> : <div className="text-2xl font-black">🚫</div>}

                                    {/* Status Dot */}
                                    <div className={`absolute -top-1 -right-1 w-3 h-3 rounded-full border-2 border-white dark:border-gray-800 ${table.status === TableStatus.AVAILABLE ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'
                                        }`}></div>
                                </div>

                                <div className="text-3xl font-black text-dark dark:text-white mb-2 tracking-tight relative z-10">
                                    {table.tableNumber}
                                </div>

                                <div className="flex items-center gap-1.5 text-[10px] font-black text-gray-400 dark:text-gray-500 mb-8 px-4 py-1.5 bg-gray-50 dark:bg-black/20 rounded-full relative z-10 border border-gray-100 dark:border-white/5">
                                    <UsersIcon className="w-3 h-3" />
                                    سعة {table.capacity} أفراد
                                </div>

                                <div className="flex gap-3 w-full pt-4 border-t border-gray-100 dark:border-white/5 relative z-10 opacity-0 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0 transition-all duration-300">
                                    <button
                                        onClick={() => handleEdit(table)}
                                        className="flex-1 text-dark dark:text-white hover:text-primary dark:hover:text-primary text-xs font-black transition-all py-3 rounded-xl hover:bg-gray-50 dark:hover:bg-white/5 flex items-center justify-center gap-2"
                                    >
                                        <Edit3 className="w-3.5 h-3.5" />
                                        تعديل
                                    </button>
                                    <div className="w-px bg-gray-200 dark:bg-white/10 h-8 self-center"></div>
                                    <button
                                        onClick={() => {
                                            requestConfirmation({
                                                title: 'حذف الطاولة',
                                                message: `هل أنت متأكد من حذف الطاولة رقم ${table.tableNumber}؟`,
                                                onConfirm: async () => {
                                                    await deleteTable(table.id);
                                                    toast.success('تم حذف الطاولة بنجاح');
                                                }
                                            });
                                        }}
                                        className="flex-1 text-dark dark:text-white hover:text-red-500 text-xs font-black transition-all py-3 rounded-xl hover:bg-red-50 dark:hover:bg-red-500/10 flex items-center justify-center gap-2"
                                    >
                                        <Trash2 className="w-3.5 h-3.5" />
                                        حذف
                                    </button>
                                </div>
                            </Card>
                        </div>
                    ))}
                </div>

                {tables.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-24 text-center opacity-50">
                        <div className="w-24 h-24 bg-gray-100 dark:bg-white/5 rounded-full flex items-center justify-center text-5xl mb-6 grayscale opacity-30">
                            🛋️
                        </div>
                        <p className="text-2xl font-black text-dark dark:text-white">لا توجد طاولات في النظام حالياً</p>
                        <p className="text-gray-400 dark:text-gray-500 mt-2 font-bold">ابدأ بإضافة أول طاولة لتصميم صالة المقهى</p>
                    </div>
                )}
            </div>

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fade-in" dir="rtl">
                    <Card className="max-w-md w-full shadow-2xl scale-in bg-white dark:bg-gray-900 border-none !rounded-[2.5rem] p-8 overflow-hidden relative">
                        <div className="absolute top-0 right-0 w-full h-1.5 bg-gradient-to-r from-primary to-accent"></div>
                        <div className="flex justify-between items-center mb-8">
                            <h2 className="text-2xl font-black text-dark dark:text-white">
                                {editingTable ? 'تعديل الطاولة' : 'طاولة جديدة'}
                            </h2>
                            <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-gray-100 dark:hover:bg-white/5 rounded-xl transition-all">
                                <X className="w-6 h-6 text-gray-400" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div>
                                <label className="block text-[10px] font-black text-gray-400 dark:text-gray-500 mb-2 uppercase tracking-[0.2em] mr-1">رقم / اسم الطاولة</label>
                                <div className="relative group">
                                    <Hash className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300 group-focus-within:text-primary transition-colors" />
                                    <input
                                        type="text"
                                        required
                                        placeholder="مثلاً: 10، VIP-1..."
                                        className="w-full pr-12 pl-4 py-4 bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 focus:border-primary/50 rounded-2xl outline-none text-right font-black transition-all dark:text-white text-sm focus:shadow-[0_0_0_4px_rgba(var(--primary-rgb),0.1)]"
                                        value={formData.tableNumber}
                                        onChange={(e) => setFormData({ ...formData, tableNumber: e.target.value })}
                                        autoFocus
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-[10px] font-black text-gray-400 dark:text-gray-500 mb-2 uppercase tracking-[0.2em] mr-1">سعة الأفراد</label>
                                <div className="relative group">
                                    <UsersIcon className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300 group-focus-within:text-primary transition-colors" />
                                    <input
                                        type="number"
                                        required
                                        min="1"
                                        className="w-full pr-12 pl-4 py-4 bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 focus:border-primary/50 rounded-2xl outline-none text-right font-black transition-all dark:text-white text-sm focus:shadow-[0_0_0_4px_rgba(var(--primary-rgb),0.1)]"
                                        value={formData.capacity}
                                        onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) })}
                                    />
                                </div>
                            </div>

                            <div className="flex gap-4 pt-4">
                                <Button type="submit" className="flex-1 h-14 rounded-2xl font-black text-base shadow-lg shadow-primary/20 bg-primary hover:bg-primary-hover text-white transition-all hover:-translate-y-1">
                                    <Save className="w-5 h-5 ml-2" />
                                    {editingTable ? 'حفظ التغييرات' : 'إضافة الطاولة'}
                                </Button>
                                <Button type="button" variant="secondary" className="px-8 h-14 rounded-2xl font-black text-sm hover:bg-gray-100 dark:hover:bg-white/5" onClick={() => setIsModalOpen(false)}>إلغاء</Button>
                            </div>
                        </form>
                    </Card>
                </div>
            )}
        </div>
    );
};
