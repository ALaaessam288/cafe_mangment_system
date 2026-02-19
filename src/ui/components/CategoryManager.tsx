import React, { useState } from 'react';
import { useStore } from '../hooks/useStore';
import { Card } from './Card';
import { Button } from './Button';
import { toast } from 'react-hot-toast';
import { useConfirmationStore } from '../hooks/confirmationStore';
import { Sparkles, RefreshCcw, Eye, Plus, Edit3, Trash2, LayoutDashboard, Palette, Smile } from 'lucide-react';

const EMOJI_OPTIONS = ['☕', '🍹', '🍔', '🍰', '🍟', '🍕', '🥗', '🍦', '🍩', '🥐', '🌯', '🍵', '🍽️', '🍳', '🍓', '🍋', '🍎', '🥤', '🥪', '🥙', '🍜'];

const COLOR_OPTIONS = [
    { name: 'Gold', value: 'bg-[#C69F6E]', text: 'text-[#C69F6E]', ring: 'ring-[#C69F6E]' },
    { name: 'Brown', value: 'bg-[#8B7355]', text: 'text-[#8B7355]', ring: 'ring-[#8B7355]' },
    { name: 'Navy', value: 'bg-[#1e293b]', text: 'text-[#1e293b]', ring: 'ring-[#1e293b]' },
    { name: 'Red', value: 'bg-red-500', text: 'text-red-500', ring: 'ring-red-500' },
    { name: 'Green', value: 'bg-emerald-500', text: 'text-emerald-500', ring: 'ring-emerald-500' },
    { name: 'Blue', value: 'bg-blue-500', text: 'text-blue-500', ring: 'ring-blue-500' },
    { name: 'Purple', value: 'bg-purple-500', text: 'text-purple-500', ring: 'ring-purple-500' },
    { name: 'Orange', value: 'bg-orange-500', text: 'text-orange-500', ring: 'ring-orange-500' },
];

// Heuristic mapping for AI suggestions
const SUGGESTIONS_MAP: Record<string, { icon: string; color: string }> = {
    'قهوة': { icon: '☕', color: 'bg-[#C69F6E]' },
    'كافيه': { icon: '☕', color: 'bg-[#8B7355]' },
    'شاي': { icon: '🍵', color: 'bg-emerald-500' },
    'مشروبات': { icon: '🍹', color: 'bg-blue-500' },
    'بارد': { icon: '🍹', color: 'bg-blue-500' },
    'ساخن': { icon: '☕', color: 'bg-red-500' },
    'برجر': { icon: '🍔', color: 'bg-orange-500' },
    'بيتزا': { icon: '🍕', color: 'bg-red-500' },
    'حلويات': { icon: '🍰', color: 'bg-purple-500' },
    'كيك': { icon: '🍰', color: 'bg-pink-500' },
    'سلطة': { icon: '🥗', color: 'bg-emerald-500' },
    'فطور': { icon: '🍳', color: 'bg-orange-500' },
    'ايسكريم': { icon: '🍦', color: 'bg-blue-500' },
    'عصير': { icon: '🍹', color: 'bg-orange-500' },
    'ساندويتش': { icon: '🥪', color: 'bg-orange-500' },
    'معجنات': { icon: '🥐', color: 'bg-[#C69F6E]' },
};

export const CategoryManager: React.FC = () => {
    const { categories, addCategory, updateCategory, deleteCategory, isProcessing, products } = useStore();
    const { requestConfirmation } = useConfirmationStore();

    const [formData, setFormData] = useState({
        name: '',
        icon: '☕',
        color: 'bg-[#C69F6E]'
    });

    const [editingId, setEditingId] = useState<string | null>(null);
    const [editData, setEditData] = useState({
        name: '',
        icon: '',
        color: ''
    });

    const [isSuggesting, setIsSuggesting] = useState(false);

    const getProductCount = (categoryId: string) => {
        return products.filter(p => p.categoryId === categoryId && !p.isDeleted).length;
    };

    const handleAdd = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.name.trim()) return;
        try {
            await addCategory(formData.name.trim(), formData.icon, formData.color);
            toast.success('تم إضافة القسم بنجاح');
            setFormData({ name: '', icon: '☕', color: 'bg-[#C69F6E]' });
        } catch (error) {
            toast.error('حدث خطأ أثناء إضافة القسم');
        }
    };

    const handleUpdate = async (id: string) => {
        if (!editData.name.trim()) return;
        try {
            await updateCategory(id, {
                name: editData.name.trim(),
                icon: editData.icon,
                color: editData.color
            });
            toast.success('تم تحديث القسم بنجاح');
            setEditingId(null);
        } catch (error) {
            toast.error('حدث خطأ أثناء تحديث القسم');
        }
    };

    const handleDelete = async (id: string) => {
        requestConfirmation({
            title: 'حذف القسم',
            message: 'هل أنت متأكد من حذف هذا القسم؟ سيؤثر هذا على المنتجات المرتبطة به.',
            onConfirm: async () => {
                await deleteCategory(id);
                toast.success('تم حذف القسم بنجاح');
            }
        });
    };

    const handleSuggest = () => {
        if (!formData.name.trim()) {
            toast.error('يرجى إدخال اسم القسم أولاً للحصول على اقتراح');
            return;
        }

        setIsSuggesting(true);
        setTimeout(() => {
            const name = formData.name.trim().toLowerCase();
            let suggestion = null;

            for (const key in SUGGESTIONS_MAP) {
                if (name.includes(key)) {
                    suggestion = SUGGESTIONS_MAP[key];
                    break;
                }
            }

            if (suggestion) {
                setFormData(prev => ({
                    ...prev,
                    icon: suggestion.icon,
                    color: suggestion.color
                }));
                toast.success('تم تحديث الشكل بناءً على الاسم ✨');
            } else {
                toast.error('عذراً، لا يوجد اقتراح دقيق لهذا الاسم');
            }
            setIsSuggesting(false);
        }, 600);
    };

    return (
        <div className="space-y-8 animate-fade-in" dir="rtl">
            {/* Header */}
            <div className="flex flex-col md:flex-row gap-6 justify-between items-start md:items-center sticky top-0 z-20 bg-gray-50/95 dark:bg-[#0b0c10]/95 backdrop-blur-xl py-6 -mt-8 mx-[-2px] border-b border-gray-100 dark:border-white/5">
                <div>
                    <h2 className="text-3xl font-black text-dark dark:text-white flex items-center gap-3">
                        <LayoutDashboard className="w-8 h-8 text-primary" />
                        تصنيفات المنيو
                    </h2>
                    <p className="text-gray-400 font-bold text-sm mt-1">إضافة وتعديل أقسام القائمة وتخصيص ألوانها وأيقوناتها</p>
                </div>
            </div>

            {/* Split View: Form & Preview */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Add Category Form */}
                <div className="lg:col-span-2">
                    <Card className="p-8 border-none shadow-xl bg-white dark:bg-white/5 !rounded-[2.5rem] relative overflow-hidden h-full">
                        <div className="absolute top-0 right-0 w-full h-1 bg-gradient-to-r from-primary to-accent"></div>

                        <div className="flex justify-between items-center mb-8">
                            <h3 className="text-xl font-black text-dark dark:text-white flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shadow-inner">
                                    <Plus className="w-5 h-5" />
                                </div>
                                إضافة قسم جديد
                            </h3>
                            <button
                                type="button"
                                onClick={handleSuggest}
                                disabled={isSuggesting || !formData.name.trim()}
                                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-primary/10 to-primary/5 text-primary rounded-xl text-xs font-black hover:from-primary/20 hover:to-primary/10 transition-all disabled:opacity-50"
                            >
                                <Sparkles className={`w-3.5 h-3.5 ${isSuggesting ? 'animate-spin' : ''}`} />
                                اقتراح ذكي
                            </button>
                        </div>

                        <form onSubmit={handleAdd} className="space-y-8">
                            <div>
                                <label className="block text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-2 mr-2">اسم القسم</label>
                                <input
                                    type="text"
                                    placeholder="مثلاً: مشروبات ساخنة، حلويات..."
                                    className="w-full p-4 bg-gray-50 dark:bg-black/20 border-2 border-transparent focus:border-primary/20 rounded-2xl outline-none transition-all font-black dark:text-white text-sm focus:shadow-[0_0_0_4px_rgba(var(--primary-rgb),0.1)]"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div>
                                    <label className="block text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] mb-4 mr-2 flex items-center gap-2">
                                        <Palette className="w-3 h-3" />
                                        اللون المميز
                                    </label>
                                    <div className="flex flex-wrap gap-3 p-4 bg-gray-50 dark:bg-black/20 rounded-3xl border border-gray-100 dark:border-white/5">
                                        {COLOR_OPTIONS.map(color => (
                                            <button
                                                key={color.value}
                                                type="button"
                                                className={`w-10 h-10 rounded-2xl transition-all shadow-sm ${color.value} ${formData.color === color.value ? `ring-2 ring-offset-2 dark:ring-offset-gray-900 scale-110 ${color.ring}` : 'opacity-40 hover:opacity-100 hover:scale-105'}`}
                                                onClick={() => setFormData({ ...formData, color: color.value })}
                                                title={color.name}
                                            />
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] mb-4 mr-2 flex items-center gap-2">
                                        <Smile className="w-3 h-3" />
                                        الأيقونة المختارة
                                    </label>
                                    <div className="flex flex-wrap gap-2 p-4 bg-gray-50 dark:bg-black/20 rounded-3xl max-h-40 overflow-y-auto custom-scrollbar border border-gray-100 dark:border-white/5">
                                        {EMOJI_OPTIONS.map(emoji => (
                                            <button
                                                key={emoji}
                                                type="button"
                                                className={`w-12 h-12 flex items-center justify-center text-2xl rounded-2xl transition-all ${formData.icon === emoji ? 'bg-white dark:bg-white/10 shadow-lg scale-110 border-2 border-primary' : 'hover:bg-white dark:hover:bg-white/5 grayscale-[60%] hover:grayscale-0'}`}
                                                onClick={() => setFormData({ ...formData, icon: emoji })}
                                            >
                                                {emoji}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <Button
                                type="submit"
                                disabled={isProcessing || !formData.name.trim()}
                                className="w-full h-14 text-sm font-black rounded-2xl shadow-xl shadow-primary/20 bg-primary hover:bg-primary-hover transform transition-transform active:scale-[0.98] hover:-translate-y-1"
                            >
                                {isProcessing ? (
                                    <div className="flex items-center gap-2">
                                        <RefreshCcw className="w-4 h-4 animate-spin" />
                                        جاري المعالجة...
                                    </div>
                                ) : 'إضافة القسم للمنيو'}
                            </Button>
                        </form>
                    </Card>
                </div>

                {/* Live Preview Side */}
                <div className="flex flex-col gap-6">
                    <div className="flex items-center justify-between px-2">
                        <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] flex items-center gap-2">
                            <Eye className="w-3.5 h-3.5" />
                            معاينة حية
                        </h4>
                    </div>

                    <Card className="p-8 border-none shadow-xl bg-white dark:bg-white/5 !rounded-[2.5rem] flex flex-col items-center justify-center min-h-[350px] relative overflow-hidden group">
                        {/* Fake background decoration */}
                        <div className={`absolute top-0 right-0 w-48 h-48 ${formData.color} opacity-10 rounded-full -mr-24 -mt-24 transition-all duration-700 group-hover:scale-150 blur-3xl`}></div>
                        <div className={`absolute bottom-0 left-0 w-40 h-40 ${formData.color} opacity-10 rounded-full -ml-20 -mb-20 transition-all duration-700 group-hover:scale-150 blur-3xl`}></div>

                        <div className={`w-32 h-32 rounded-[2.5rem] flex items-center justify-center text-7xl shadow-2xl ${formData.color} bg-opacity-10 dark:bg-opacity-20 mb-8 transition-all duration-500 transform hover:rotate-6 hover:scale-110 border-4 border-white dark:border-white/10`}>
                            <span className="drop-shadow-lg filter">{formData.icon}</span>
                        </div>

                        <div className="text-center z-10">
                            <h4 className="text-3xl font-black text-dark dark:text-white mb-2 tracking-tight">{formData.name || 'اسم القسم'}</h4>
                            <p className="text-gray-400 font-bold text-xs">سيظهر بهذا الشكل في شاشة البيع</p>
                        </div>

                        {/* Bottom indicator bar */}
                        <div className={`absolute bottom-0 left-1/2 -translate-x-1/2 h-1.5 w-1/3 ${formData.color} rounded-t-full opacity-60`}></div>
                    </Card>

                    <div className="p-6 bg-amber-50 dark:bg-amber-900/10 rounded-[2rem] border border-amber-100 dark:border-amber-900/20">
                        <p className="text-[11px] text-amber-700 dark:text-amber-500 font-bold leading-relaxed flex gap-2">
                            <span className="text-lg">💡</span>
                            استخدم ألواناً متباينة للأقسام المختلفة لتسهيل الوصول للأصناف بسرعة من قبل الكاشير أثناء الزحام.
                        </p>
                    </div>
                </div>
            </div>

            {/* Categories List - Standardized Scrollable Grid */}
            <div className="space-y-6">
                <div className="flex items-center justify-between px-2">
                    <h3 className="text-xl font-black text-dark dark:text-white flex items-center gap-3">
                        <LayoutDashboard className="w-5 h-5 text-primary" />
                        الأقسام الحالية ({categories.length})
                    </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pb-20">
                    {categories.map((cat) => (
                        <Card key={cat.id} className="group relative overflow-hidden p-6 border-none shadow-sm hover:shadow-2xl bg-white dark:bg-white/5 !rounded-[2rem] transition-all duration-500 hover:-translate-y-2">
                            {editingId === cat.id ? (
                                <div className="space-y-6 animate-fade-in relative z-10">
                                    <input
                                        type="text"
                                        className="w-full p-4 bg-gray-50 dark:bg-black/20 border-2 border-primary/30 rounded-2xl outline-none font-black dark:text-white text-sm focus:border-primary transition-colors"
                                        value={editData.name}
                                        onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                                        autoFocus
                                    />
                                    <div className="flex flex-wrap gap-2 p-3 bg-gray-50 dark:bg-black/20 rounded-2xl max-h-32 overflow-y-auto custom-scrollbar">
                                        {EMOJI_OPTIONS.map(emoji => (
                                            <button
                                                key={emoji}
                                                className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg transition-all ${editData.icon === emoji ? 'bg-primary text-white shadow-lg scale-110' : 'bg-white dark:bg-white/10 hover:bg-gray-200 dark:hover:bg-white/20'}`}
                                                onClick={() => setEditData({ ...editData, icon: emoji })}
                                            >
                                                {emoji}
                                            </button>
                                        ))}
                                    </div>
                                    <div className="flex gap-2 justify-center">
                                        {COLOR_OPTIONS.map(c => (
                                            <button
                                                key={c.value}
                                                className={`w-8 h-8 rounded-full transition-transform ${c.value} ${editData.color === c.value ? 'ring-2 ring-offset-2 ring-primary scale-110' : 'opacity-40 hover:opacity-100 hover:scale-110'}`}
                                                onClick={() => setEditData({ ...editData, color: c.value })}
                                            />
                                        ))}
                                    </div>
                                    <div className="flex gap-3 pt-4 border-t border-gray-100 dark:border-white/5">
                                        <Button size="sm" onClick={() => handleUpdate(cat.id)} className="flex-1 font-black text-xs h-10 rounded-xl">حفظ</Button>
                                        <Button size="sm" variant="secondary" onClick={() => setEditingId(null)} className="flex-1 font-black text-xs h-10 rounded-xl">إلغاء</Button>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    <div className={`absolute top-0 right-0 w-32 h-32 ${cat.color} opacity-[0.03] rounded-full -mr-16 -mt-16 transition-all duration-500 group-hover:opacity-10 group-hover:scale-150`}></div>

                                    <div className="relative z-10">
                                        <div className="flex justify-between items-start mb-6">
                                            <div className={`w-16 h-16 rounded-[1.5rem] flex items-center justify-center text-3xl shadow-lg ${cat.color || 'bg-[#C69F6E]'} bg-opacity-10 dark:bg-opacity-20 transition-transform duration-500 group-hover:rotate-6 group-hover:scale-110 border border-white/50 dark:border-white/5`}>
                                                <span className="drop-shadow-md filter">{cat.icon || '☕'}</span>
                                            </div>

                                            <div className="flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-x-2 group-hover:translate-x-0">
                                                <button
                                                    onClick={() => {
                                                        setEditingId(cat.id);
                                                        setEditData({ name: cat.name, icon: cat.icon || '☕', color: cat.color || 'bg-[#C69F6E]' });
                                                    }}
                                                    className="w-9 h-9 bg-blue-50 dark:bg-blue-500/10 text-blue-600 rounded-xl flex items-center justify-center hover:bg-blue-600 hover:text-white transition-all shadow-sm"
                                                    title="تعديل"
                                                >
                                                    <Edit3 className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(cat.id)}
                                                    className="w-9 h-9 bg-red-50 dark:bg-red-500/10 text-red-600 rounded-xl flex items-center justify-center hover:bg-red-600 hover:text-white transition-all shadow-sm"
                                                    title="حذف"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>

                                        <div>
                                            <h4 className="font-black text-lg text-dark dark:text-white group-hover:text-primary transition-colors tracking-tight line-clamp-1">{cat.name}</h4>
                                            <div className="flex items-center gap-2 mt-2">
                                                <span className="text-[10px] bg-gray-100 dark:bg-white/5 text-gray-500 dark:text-gray-400 px-3 py-1.5 rounded-lg font-black border border-gray-200 dark:border-white/5">{getProductCount(cat.id)} منتجات</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Subtle decorative bar */}
                                    <div className={`absolute bottom-0 left-0 h-1.5 w-0 group-hover:w-full ${cat.color || 'bg-[#C69F6E]'} opacity-60 transition-all duration-500`}></div>
                                </>
                            )}
                        </Card>
                    ))}
                </div>

                {categories.length === 0 && (
                    <div className="text-center py-20 bg-white dark:bg-white/5 rounded-[3rem] border-4 border-dashed border-gray-100 dark:border-white/5 animate-pulse">
                        <div className="text-8xl mb-6 opacity-20 filter grayscale">📁</div>
                        <p className="text-2xl font-black text-gray-400 dark:text-gray-500">لا توجد أقسام مضافة حالياً</p>
                        <p className="text-gray-300 dark:text-gray-600 mt-2">ابدأ بإضافة أول قسم لبناء المنيو الخاص بك</p>
                    </div>
                )}
            </div>
        </div>
    );
};
