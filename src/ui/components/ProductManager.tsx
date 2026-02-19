import React, { useState, useMemo } from 'react';
import { useStore } from '../hooks/useStore';
import { Card } from './Card';
import { Button } from './Button';
import { toast } from 'react-hot-toast';
import { useConfirmationStore } from '../hooks/confirmationStore';
import {
    Plus,
    Search,
    Edit3,
    Trash2,
    TrendingUp,
    Package,
    X,
    Save,
    Image as ImageIcon,
    Coffee,
    DollarSign,
    Layers,
    FileText
} from 'lucide-react';

export const ProductManager: React.FC = () => {
    const { products, categories, addProduct, updateProduct, deleteProduct, isProcessing } = useStore();
    const { requestConfirmation } = useConfirmationStore();
    const [isAdding, setIsAdding] = useState(false);
    const [editingProduct, setEditingProduct] = useState<any>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('ALL');

    const [formData, setFormData] = useState({
        name: '',
        price: '',
        costPrice: '',
        categoryId: '',
        description: '',
        image: '',
        requiresPreparation: true
    });

    const resetForm = () => {
        setFormData({ name: '', price: '', costPrice: '', categoryId: '', description: '', image: '', requiresPreparation: true });
        setIsAdding(false);
        setEditingProduct(null);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const data = {
            ...formData,
            price: parseFloat(formData.price),
            costPrice: parseFloat(formData.costPrice) || 0,
            isAvailable: true,
            requiresPreparation: formData.requiresPreparation
        };

        try {
            if (editingProduct) {
                await updateProduct(editingProduct.id, data);
                toast.success('تم تحديث المنتج بنجاح');
            } else {
                await addProduct(data);
                toast.success('تم إضافة المنتج بنجاح');
            }
            resetForm();
        } catch (error) {
            toast.error('حدث خطأ أثناء حفظ المنتج');
        }
    };

    const filteredProducts = useMemo(() => {
        return products.filter(p => {
            const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesCategory = categoryFilter === 'ALL' || p.categoryId === categoryFilter;
            return matchesSearch && matchesCategory;
        });
    }, [products, searchTerm, categoryFilter]);

    const getCategoryName = (id: string) => {
        return categories.find(c => c.id === id)?.name || 'غير محدد';
    };

    const handleEdit = (product: any) => {
        setEditingProduct(product);
        setFormData({
            name: product.name,
            price: product.price.toString(),
            costPrice: (product.costPrice || 0).toString(),
            categoryId: product.categoryId,
            description: product.description || '',
            image: product.image || '',
            requiresPreparation: product.requiresPreparation !== false
        });
        setIsAdding(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <div className="space-y-8 animate-fade-in" dir="rtl">
            {/* Header / Stats */}
            <div className="flex flex-col md:flex-row gap-6 justify-between items-start md:items-center sticky top-0 z-20 bg-gray-50/95 dark:bg-dark-deep/95 backdrop-blur-xl py-6 -mt-8 mx-[-2px] border-b border-gray-100 dark:border-white/5">
                <div>
                    <h2 className="text-3xl font-black text-dark dark:text-white flex items-center gap-3">
                        <Package className="w-8 h-8 text-primary" />
                        إدارة المنتجات
                    </h2>
                    <p className="text-gray-400 font-bold text-sm mt-1">تحكم في قائمة الأصناف والأسعار وتكاليف الإنتاج</p>
                </div>
                {!isAdding && (
                    <Button onClick={() => setIsAdding(true)} className="h-12 px-8 rounded-2xl shadow-lg shadow-primary/20 bg-primary hover:bg-primary-hover text-sm font-black transition-transform hover:scale-105 active:scale-95 flex items-center gap-2">
                        <Plus className="w-5 h-5" />
                        <span>منتج جديد</span>
                    </Button>
                )}
            </div>

            {/* Main Interface */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 pb-20">

                {/* Filters Sidebar */}
                <div className="lg:col-span-1 space-y-6">
                    <Card className="p-6 !rounded-[1.5rem] bg-white dark:bg-white/5">
                        <div className="space-y-6">
                            <div>
                                <label className="block text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-3 mr-1">بحث سريع</label>
                                <div className="relative group">
                                    <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-primary transition-colors" />
                                    <input
                                        type="text"
                                        placeholder="بحث عن منتج..."
                                        className="w-full pr-12 pl-4 py-3.5 bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 focus:border-primary/50 rounded-xl outline-none transition-all font-bold dark:text-white text-xs placeholder-gray-400"
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-3 mr-1">تصفية بالأقسام</label>
                                <div className="space-y-2">
                                    <button
                                        onClick={() => setCategoryFilter('ALL')}
                                        className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all ${categoryFilter === 'ALL'
                                            ? 'bg-primary text-white shadow-lg shadow-primary/25 font-black'
                                            : 'bg-gray-50 dark:bg-white/5 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/10 font-bold'}`}
                                    >
                                        <span className="text-xs">الكل</span>
                                        <span className="bg-white/20 px-2 py-0.5 rounded-md text-[10px]">{products.length}</span>
                                    </button>
                                    {categories.map(cat => (
                                        <button
                                            key={cat.id}
                                            onClick={() => setCategoryFilter(cat.id)}
                                            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all ${categoryFilter === cat.id
                                                ? 'bg-primary text-white shadow-lg shadow-primary/25 font-black'
                                                : 'bg-gray-50 dark:bg-white/5 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/10 font-bold'}`}
                                        >
                                            <span className="text-xs">{cat.name}</span>
                                            <span className={`px-2 py-0.5 rounded-md text-[10px] ${categoryFilter === cat.id ? 'bg-white/20' : 'bg-gray-200 dark:bg-white/10'}`}>
                                                {products.filter(p => p.categoryId === cat.id).length}
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </Card>

                    <Card className="p-6 bg-primary/5 border border-primary/10 !rounded-[1.5rem]">
                        <div className="flex items-center gap-3 text-primary mb-3">
                            <TrendingUp className="w-5 h-5" />
                            <span className="text-xs font-black">تحليل التكاليف</span>
                        </div>
                        <p className="text-[11px] text-gray-500 dark:text-gray-400 font-bold leading-relaxed">
                            تأكد من ضبط "سعر التكلفة" بدقة ليتمكن النظام من حساب هوامش الربح والتقارير المالية بشكل صحيح.
                        </p>
                    </Card>
                </div>

                {/* Content Area */}
                <div className="lg:col-span-3 space-y-6">
                    {/* Form Panel */}
                    {(isAdding || editingProduct) && (
                        <Card className="p-8 !rounded-[2rem] animate-slide-up mb-8 relative overflow-hidden bg-white dark:bg-white/5">
                            <div className="absolute top-0 right-0 w-full h-1 bg-gradient-to-r from-primary to-accent"></div>

                            <div className="flex justify-between items-center mb-8">
                                <h3 className="text-xl font-black text-dark dark:text-white flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                                        {editingProduct ? <Edit3 className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                                    </div>
                                    {editingProduct ? `تعديل الصنف: ${editingProduct.name}` : 'إضافة صنف جديد للقائمة'}
                                </h3>
                                <button onClick={resetForm} className="p-2 hover:bg-gray-100 dark:hover:bg-white/5 rounded-xl transition-all">
                                    <X className="w-6 h-6 text-gray-400" />
                                </button>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-8">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="space-y-6">
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest mr-1">اسم الصنف</label>
                                            <div className="relative group">
                                                <Coffee className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-primary transition-colors" />
                                                <input
                                                    required
                                                    type="text"
                                                    placeholder="مثلاً: كابتشينو، برجر دجاج..."
                                                    className="w-full pr-12 pl-4 h-14 bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 focus:border-primary/50 rounded-2xl outline-none transition-all font-bold text-dark dark:text-white placeholder-gray-400 focus:shadow-[0_0_0_4px_rgba(var(--primary-rgb),0.1)]"
                                                    value={formData.name}
                                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                                />
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest mr-1">سعر البيع</label>
                                                <div className="relative group">
                                                    <DollarSign className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-primary transition-colors" />
                                                    <input
                                                        required
                                                        type="number"
                                                        step="0.01"
                                                        className="w-full pr-12 pl-12 h-14 bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 focus:border-primary/50 rounded-2xl outline-none transition-all font-black text-dark dark:text-white focus:shadow-[0_0_0_4px_rgba(var(--primary-rgb),0.1)] ltr:text-right"
                                                        value={formData.price}
                                                        onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                                    />
                                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-400">ج.م</span>
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest mr-1">سعر التكلفة</label>
                                                <div className="relative group">
                                                    <TrendingUp className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-primary transition-colors" />
                                                    <input
                                                        required
                                                        type="number"
                                                        step="0.01"
                                                        className="w-full pr-12 pl-12 h-14 bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 focus:border-primary/50 rounded-2xl outline-none transition-all font-black text-dark dark:text-white focus:shadow-[0_0_0_4px_rgba(var(--primary-rgb),0.1)]"
                                                        value={formData.costPrice}
                                                        onChange={(e) => setFormData({ ...formData, costPrice: e.target.value })}
                                                    />
                                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-400">ج.م</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest mr-1">القسم</label>
                                            <div className="relative group">
                                                <Layers className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-primary transition-colors" />
                                                <select
                                                    required
                                                    className="w-full pr-12 pl-4 h-14 bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 focus:border-primary/50 rounded-2xl outline-none transition-all font-bold text-dark dark:text-white appearance-none focus:shadow-[0_0_0_4px_rgba(var(--primary-rgb),0.1)]"
                                                    value={formData.categoryId}
                                                    onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                                                >
                                                    <option value="">اختر القسم المناسب</option>
                                                    {categories.map(cat => (
                                                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                                                    ))}
                                                </select>
                                                <div className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none">
                                                    <div className="w-0 h-0 border-l-[5px] border-l-transparent border-r-[5px] border-r-transparent border-t-[6px] border-t-gray-400"></div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-6">
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest mr-1">رابط الصورة</label>
                                            <div className="relative group">
                                                <ImageIcon className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-primary transition-colors" />
                                                <input
                                                    type="text"
                                                    placeholder="URL لصورة المنتج..."
                                                    className="w-full pr-12 pl-4 h-14 bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 focus:border-primary/50 rounded-2xl outline-none transition-all font-bold text-dark dark:text-white placeholder-gray-400 focus:shadow-[0_0_0_4px_rgba(var(--primary-rgb),0.1)]"
                                                    value={formData.image}
                                                    onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                                                />
                                            </div>
                                            {formData.image && (
                                                <div className="mt-2 h-32 rounded-2xl overflow-hidden bg-gray-100 dark:bg-black/20 border border-gray-200 dark:border-white/10">
                                                    <img src={formData.image} alt="Preview" className="w-full h-full object-cover" onError={(e) => (e.currentTarget.src = '')} />
                                                </div>
                                            )}
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest mr-1">الوصف</label>
                                            <div className="relative group">
                                                <FileText className="absolute right-4 top-4 w-4 h-4 text-gray-400 group-focus-within:text-primary transition-colors" />
                                                <textarea
                                                    className="w-full pr-12 pl-4 py-4 bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 focus:border-primary/50 rounded-2xl outline-none transition-all font-bold text-dark dark:text-white placeholder-gray-400 h-32 resize-none focus:shadow-[0_0_0_4px_rgba(var(--primary-rgb),0.1)]"
                                                    placeholder="أضف وصفاً جذاباً للصنف..."
                                                    value={formData.description}
                                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                                />
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-black/20 rounded-2xl border border-transparent hover:border-primary/20 transition-all cursor-pointer" onClick={() => setFormData({ ...formData, requiresPreparation: !formData.requiresPreparation })}>
                                            <div className={`w-6 h-6 rounded-lg border flex items-center justify-center transition-all ${formData.requiresPreparation ? 'bg-primary border-primary' : 'border-gray-300 dark:border-white/20'}`}>
                                                {formData.requiresPreparation && <div className="w-2.5 h-2.5 bg-white rounded-full" />}
                                            </div>
                                            <span className="text-xs font-black text-dark dark:text-white select-none">
                                                يحتاج لتجهيز في المطبخ (مثل القهوة والأكل)
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex gap-4 pt-6 mt-auto border-t border-gray-100 dark:border-white/5">
                                    <Button type="submit" disabled={isProcessing} className="flex-1 h-14 rounded-2xl font-black text-base shadow-lg shadow-primary/20 bg-primary hover:bg-primary-hover text-white transition-all hover:-translate-y-1">
                                        <Save className="w-5 h-5 ml-2" />
                                        {isProcessing ? 'جاري الحفظ...' : (editingProduct ? 'حفظ التغييرات' : 'إضافة المنتج')}
                                    </Button>
                                    <Button type="button" variant="secondary" onClick={resetForm} className="px-8 h-14 rounded-2xl font-black text-sm hover:bg-gray-100 dark:hover:bg-white/5">إلغاء</Button>
                                </div>
                            </form>
                        </Card>
                    )}

                    {/* Filter Info */}
                    <div className="flex items-center justify-between px-2">
                        <span className="text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest">
                            النتائج: <span className="text-dark dark:text-white">{filteredProducts.length}</span> صنف
                        </span>
                    </div>

                    {/* Products Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                        {filteredProducts.map((product) => {
                            const margin = product.price - ((product as any).costPrice || 0);
                            const marginPercent = product.price > 0 ? (margin / product.price) * 100 : 0;

                            return (
                                <Card key={product.id} className="group !rounded-[2rem] flex flex-col overflow-hidden hover:shadow-2xl hover:shadow-primary/5 transition-all duration-500 bg-white dark:bg-white/5">
                                    <div className="relative h-48 overflow-hidden bg-gray-100 dark:bg-black/20">
                                        {product.image ? (
                                            <img src={product.image} alt={product.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" loading="lazy" />
                                        ) : (
                                            <div className="w-full h-full flex flex-col items-center justify-center text-gray-300 dark:text-white/10">
                                                <Package className="w-12 h-12 mb-2" />
                                                <span className="text-[10px] font-black uppercase tracking-widest">No Image</span>
                                            </div>
                                        )}

                                        <div className="absolute top-4 right-4 z-10">
                                            <span className="bg-white/90 dark:bg-black/80 backdrop-blur-md text-dark dark:text-white px-3 py-1.5 rounded-xl text-[10px] font-black shadow-lg border border-white/20">
                                                {getCategoryName(product.categoryId)}
                                            </span>
                                        </div>

                                        {marginPercent > 0 && (
                                            <div className="absolute bottom-4 left-4 z-10">
                                                <span className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider flex items-center gap-1 shadow-lg ${marginPercent > 40 ? 'bg-emerald-500 text-white shadow-emerald-500/20' : 'bg-amber-500 text-white shadow-amber-500/20'}`}>
                                                    <TrendingUp className="w-3 h-3" />
                                                    {Math.round(marginPercent)}% ربح
                                                </span>
                                            </div>
                                        )}

                                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60"></div>
                                    </div>

                                    <div className="p-6 flex-1 flex flex-col">
                                        <div className="flex justify-between items-start mb-2">
                                            <h4 className="font-black text-lg text-dark dark:text-white line-clamp-1 flex-1 ml-2 group-hover:text-primary transition-colors">{product.name}</h4>
                                            <div className="text-primary font-black text-lg whitespace-nowrap">{product.price.toLocaleString()} <span className="text-[10px]">ج.م</span></div>
                                        </div>

                                        <p className="text-gray-400 dark:text-gray-500 text-xs font-bold line-clamp-2 mb-6 leading-relaxed min-h-[2.5em]">
                                            {product.description || 'لا يوجد وصف متاح لهذا المنتج.'}
                                        </p>

                                        <div className="mt-auto grid grid-cols-2 gap-3 bg-gray-50 dark:bg-black/20 p-3 rounded-2xl mb-6 border border-gray-100 dark:border-white/5">
                                            <div className="flex flex-col border-l border-gray-200 dark:border-white/5 pl-3">
                                                <span className="text-[9px] font-black text-gray-400 uppercase tracking-wider mb-0.5">التكلفة</span>
                                                <span className="text-dark dark:text-gray-300 text-xs font-black">{(product as any).costPrice || 0} ج.م</span>
                                            </div>
                                            <div className="flex flex-col pr-1">
                                                <span className="text-[9px] font-black text-gray-400 uppercase tracking-wider mb-0.5">صافي الربح</span>
                                                <span className="text-emerald-600 dark:text-emerald-500 text-xs font-black">{margin.toFixed(2)} ج.م</span>
                                            </div>
                                        </div>

                                        <div className="flex gap-3 pt-6 border-t border-gray-100 dark:border-white/5">
                                            <button
                                                onClick={() => handleEdit(product)}
                                                className="flex-1 h-11 rounded-xl bg-gray-50 dark:bg-white/5 text-dark dark:text-white hover:bg-primary hover:text-white transition-all font-black text-xs flex items-center justify-center gap-2 group/btn"
                                            >
                                                <Edit3 className="w-4 h-4 group-hover/btn:-translate-y-0.5 transition-transform" />
                                                تعديل
                                            </button>
                                            <button
                                                onClick={() => {
                                                    requestConfirmation({
                                                        title: 'حذف المنتج',
                                                        message: `هل أنت متأكد من حذف المنتج "${product.name}"؟ سيتم إزالته من المنيو نهائياً.`,
                                                        onConfirm: async () => {
                                                            await deleteProduct(product.id);
                                                            toast.success('تم حذف المنتج بنجاح');
                                                        }
                                                    });
                                                }}
                                                className="h-11 w-11 rounded-xl text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all flex items-center justify-center"
                                                title="حذف"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                </Card>
                            );
                        })}
                    </div>

                    {filteredProducts.length === 0 && (
                        <div className="flex flex-col items-center justify-center py-20 text-center opacity-40">
                            <Search className="w-16 h-16 mb-4 text-gray-400" />
                            <p className="font-black text-xl text-dark dark:text-white">لا توجد نتائج</p>
                            <p className="text-sm font-bold text-gray-500 mt-2">جرب البحث بكلمة أخرى أو تغيير القسم</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
