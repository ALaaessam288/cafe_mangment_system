import React, { useState, useEffect, useRef } from 'react';
import { useStore } from '../hooks/useStore';
import { useAuthStore } from '../hooks/authStore';
import { TableActionsModal } from '../components/TableActionsModal';
import {
    X,
    Search,
    Scissors,
    UtensilsCrossed,
    Trash2,
    CheckSquare,
    Plus,
    Minus,
    ArrowRight
} from 'lucide-react';
import { toast } from 'react-hot-toast';

export const OrderPanel: React.FC = () => {
    const {
        selectedTable,
        currentInvoice,
        products,
        categories,
        addInvoiceItem,
        updateItemQuantity,
        removeInvoiceItems,
        isProcessing,
        splitInvoice,
        sendOrder,
        selectTable
    } = useStore();

    const { currentUser } = useAuthStore();

    const [isSplitMode, setIsSplitMode] = useState(false);
    const [isDeleteMode, setIsDeleteMode] = useState(false);
    const [selectedItems, setSelectedItems] = useState<string[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>('all');
    const [showActionsModal, setShowActionsModal] = useState(false);

    const searchInputRef = useRef<HTMLInputElement>(null);

    // Keyboard Shortcuts
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                if (showActionsModal) setShowActionsModal(false);
                else if (selectedItems.length > 0) setSelectedItems([]);
                else if (isSplitMode || isDeleteMode) { setIsSplitMode(false); setIsDeleteMode(false); }
                else selectTable(null); // Close panel
            }

            // Ctrl combinations
            if (e.ctrlKey || e.metaKey) {
                if (e.key === 'f') {
                    e.preventDefault();
                    searchInputRef.current?.focus();
                }
                if (e.key === 'z') {
                    e.preventDefault();
                    toast('تراجع عن الحذف غير متاح حالياً', { icon: '↩️' });
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [showActionsModal, selectedItems, isSplitMode, isDeleteMode, selectTable]);

    if (!selectedTable || !currentInvoice) return null;

    const toggleItemSelection = (id: string) => {
        setSelectedItems(prev =>
            prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
        );
    };

    const handleSplit = async () => {
        if (selectedItems.length === 0) return;
        await splitInvoice(currentInvoice.id, selectedItems);
        setIsSplitMode(false);
        setSelectedItems([]);
        toast.success('تم تقسيم الفاتورة بنجاح');
    };

    const handleDelete = async () => {
        if (selectedItems.length === 0) return;
        if (confirm(`هل أنت متأكد من حذف ${selectedItems.length} صنف؟`)) {
            // Store for undo (conceptual)
            // const itemsBackup = currentInvoice.items.filter(i => selectedItems.includes(i.id));
            // setLastRemovedItem(itemsBackup);

            await removeInvoiceItems(selectedItems);
            setIsDeleteMode(false);
            setSelectedItems([]);
            toast.success('تم حذف الأصناف');
        }
    };

    const filteredProducts = products.filter(product => {
        const query = searchQuery.trim().toLowerCase();
        const matchesSearch = !query || product.name.toLowerCase().includes(query);
        const matchesCategory = selectedCategoryId === 'all' || product.categoryId === selectedCategoryId;
        return matchesSearch && matchesCategory;
    });

    const categoriesList = [{ id: 'all', name: 'الكل', icon: '🍽️' }, ...categories];
    const invoiceItems = typeof currentInvoice.items === 'string' ? JSON.parse(currentInvoice.items) : (currentInvoice.items || []);

    return (
        <div className="fixed inset-0 bg-gray-50 dark:bg-dark-deep z-[50] flex flex-col animate-fade-in" dir="rtl">

            {/* Top Bar - Dark & Fixed */}
            <div className="h-14 bg-dark-lighter dark:bg-dark-lighter border-b border-white/5 flex items-center justify-between px-6 flex-none text-white shadow-md z-20">
                <div className="flex items-center gap-6">
                    <button
                        onClick={() => selectTable(null)}
                        className="p-2 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition-colors"
                        title="إغلاق (Esc)"
                    >
                        <X className="w-5 h-5" />
                    </button>
                    <div className="flex items-center gap-2">
                        <span className="text-gray-400 text-xs font-bold">الكاشير:</span>
                        <span className="font-black text-sm">{currentUser?.name}</span>
                    </div>
                    <div className="h-4 w-px bg-white/10 mx-2"></div>
                    <div className="flex items-center gap-2">
                        <div className="px-2 py-0.5 bg-primary/20 text-primary rounded text-xs font-black">
                            T-{selectedTable.tableNumber}
                        </div>
                        <span className="text-gray-500 text-[10px] uppercase tracking-wider font-mono">
                            #{currentInvoice.invoiceNumber}
                        </span>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 text-xs text-gray-400 font-bold">
                        <span className="px-1.5 py-0.5 bg-white/5 rounded border border-white/5">Esc</span> خروج
                        <span className="px-1.5 py-0.5 bg-white/5 rounded border border-white/5 ml-2">F</span> بحث
                    </div>
                </div>
            </div>

            {/* Split Screen Layout */}
            <div className="flex-1 flex overflow-hidden">

                {/* LEFT: Product Menu (70%) */}
                <div className="flex-[0.7] flex flex-col relative bg-gray-50 dark:bg-dark-deep">
                    {/* Search & Categories Header */}
                    <div className="p-4 border-b border-gray-200 dark:border-white/5 bg-white dark:bg-dark-card flex-none">
                        <div className="flex gap-4 mb-4">
                            <div className="relative flex-1 group">
                                <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-primary transition-colors" />
                                <input
                                    ref={searchInputRef}
                                    type="text"
                                    placeholder="بحث (Ctrl+F)..."
                                    className="w-full h-12 pr-12 pl-4 rounded-xl bg-gray-100 dark:bg-black/20 border-2 border-transparent focus:border-primary/30 focus:bg-white dark:focus:bg-black/40 outline-none transition-all font-bold text-dark dark:text-white"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </div>
                        </div>

                        {/* Horizontal Categories */}
                        <div className="flex gap-3 overflow-x-auto pb-1 custom-scrollbar no-scrollbar-firefox">
                            {categoriesList.map(cat => (
                                <button
                                    key={cat.id}
                                    onClick={() => setSelectedCategoryId(cat.id)}
                                    className={`flex items-center gap-2 px-5 py-3 rounded-xl font-bold text-sm whitespace-nowrap transition-all active:scale-95 border
                                        ${selectedCategoryId === cat.id
                                            ? 'bg-primary text-white border-primary shadow-lg shadow-primary/25'
                                            : 'bg-white dark:bg-white/5 text-gray-500 dark:text-gray-400 border-gray-200 dark:border-white/5 hover:bg-gray-50 dark:hover:bg-white/10'
                                        }`}
                                >
                                    <span>{cat.icon}</span>
                                    {cat.name}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Product Grid */}
                    <div className="flex-1 overflow-y-auto p-4 custom-scrollbar bg-gray-50 dark:bg-black/5">
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                            {filteredProducts.map(product => (
                                <button
                                    key={product.id}
                                    onClick={() => addInvoiceItem(product)}
                                    disabled={!product.isAvailable}
                                    className={`relative group bg-white dark:bg-dark-card p-4 rounded-2xl border border-transparent hover:border-primary/20 hover:shadow-xl transition-all flex flex-col h-auto aspect-[4/5] active:scale-[0.97] duration-100 overflow-hidden
                                        ${!product.isAvailable ? 'opacity-60 grayscale cursor-not-allowed' : ''}
                                    `}
                                >
                                    <div className="w-full flex-1 bg-gray-100 dark:bg-black/20 rounded-xl mb-3 overflow-hidden relative">
                                        {product.image ? (
                                            <img src={product.image} alt={product.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" loading="lazy" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-3xl opacity-20">🍽️</div>
                                        )}
                                        {!product.isAvailable && (
                                            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                                                <span className="text-white text-xs font-black bg-red-500 px-2 py-1 rounded">غير متوفر</span>
                                            </div>
                                        )}
                                    </div>
                                    <div className="text-right w-full">
                                        <h4 className="font-black text-dark dark:text-white text-sm line-clamp-2 leading-tight mb-1 group-hover:text-primary transition-colors">{product.name}</h4>
                                        <p className="text-primary font-black text-base">{product.price.toLocaleString()} <span className="text-[10px]">ج.م</span></p>
                                    </div>
                                    {/* Tap Feedback Overlay */}
                                    <div className="absolute inset-0 bg-primary/10 opacity-0 active:opacity-100 transition-opacity pointer-events-none rounded-2xl"></div>
                                </button>
                            ))}
                        </div>
                        {filteredProducts.length === 0 && (
                            <div className="h-full flex flex-col items-center justify-center text-gray-400 opacity-60">
                                <Search className="w-12 h-12 mb-4" />
                                <p className="font-bold">لا توجد نتائج</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* RIGHT: Order Summary (30% - Sticky) */}
                <div className="flex-[0.3] flex flex-col bg-white dark:bg-dark-card border-r border-gray-200 dark:border-white/5 relative shadow-[-5px_0_20px_rgba(0,0,0,0.05)] z-10 w-[400px] min-w-[350px]">

                    {/* Items List */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
                        {invoiceItems.length > 0 ? (
                            invoiceItems.map((item: any) => {
                                const product = products.find(p => p.id === item.productId);
                                const isSelected = selectedItems.includes(item.id);
                                const showCheckbox = isSplitMode || isDeleteMode;

                                return (
                                    <div key={item.id}
                                        className={`flex items-center gap-3 p-3 rounded-2xl border transition-all 
                                        ${isSelected ? 'bg-primary/5 border-primary/30 ring-1 ring-primary/20' : 'bg-gray-50 dark:bg-white/5 border-transparent hover:border-gray-200 dark:hover:border-white/10'}
                                        `}
                                        onClick={() => showCheckbox && toggleItemSelection(item.id)}
                                    >
                                        {showCheckbox && (
                                            <div className={`w-5 h-5 rounded border flex items-center justify-center ${isSelected ? 'bg-primary border-primary text-white' : 'border-gray-300'}`}>
                                                {isSelected && <CheckSquare className="w-3 h-3" />}
                                            </div>
                                        )}

                                        <div className="flex-1 min-w-0">
                                            <div className="flex justify-between items-start mb-1">
                                                <h4 className="font-bold text-sm text-dark dark:text-white truncate">{product?.name}</h4>
                                                <span className="font-black text-xs text-dark dark:text-white">{item.total.toLocaleString()}</span>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <p className="text-[10px] text-gray-400">{Number(item.price).toLocaleString()} / وحدة</p>
                                                {item.isSent ? (
                                                    <span className="text-[10px] text-emerald-500 font-bold flex items-center gap-1">
                                                        <CheckSquare className="w-3 h-3" /> تم الإرسال
                                                    </span>
                                                ) : (
                                                    <span className="text-[10px] text-amber-500 font-bold">انتظار</span>
                                                )}
                                            </div>
                                        </div>

                                        {/* Controls */}
                                        {!showCheckbox && !item.isSent && (
                                            <div className="flex items-center gap-1 bg-white dark:bg-black/20 rounded-lg p-0.5 border border-gray-100 dark:border-white/5 shadow-sm">
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); updateItemQuantity(item.id, 1); }}
                                                    className="w-8 h-8 flex items-center justify-center bg-gray-50 hover:bg-primary hover:text-white rounded-md transition-colors active:scale-90"
                                                >
                                                    <Plus className="w-4 h-4" />
                                                </button>
                                                <span className="w-8 text-center font-black text-sm">{item.quantity}</span>
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); if (Number(item.quantity) > 1) updateItemQuantity(item.id, -1); else removeInvoiceItems([item.id]); }}
                                                    className="w-8 h-8 flex items-center justify-center bg-gray-50 hover:bg-red-100 hover:text-red-500 rounded-md transition-colors active:scale-90"
                                                >
                                                    {Number(item.quantity) === 1 ? <Trash2 className="w-4 h-4" /> : <Minus className="w-4 h-4" />}
                                                </button>
                                            </div>
                                        )}

                                        {!showCheckbox && item.isSent && (
                                            <div className="w-8 h-8 flex items-center justify-center font-black text-sm bg-gray-100 dark:bg-white/5 rounded-lg text-gray-500 text-center">
                                                x{item.quantity}
                                            </div>
                                        )}
                                    </div>
                                );
                            })
                        ) : (
                            <div className="flex flex-col items-center justify-center h-64 text-center opacity-40">
                                <UtensilsCrossed className="w-16 h-16 mb-4 text-gray-300" />
                                <p className="font-bold text-gray-500">الفاتورة فارغة</p>
                                <p className="text-xs text-gray-400">اختر صنفاً لإضافته</p>
                            </div>
                        )}
                    </div>

                    {/* Footer Actions */}
                    <div className="p-4 bg-white dark:bg-dark-card border-t border-gray-200 dark:border-white/5 shadow-[0_-5px_20px_rgba(0,0,0,0.03)]">
                        {(!isSplitMode && !isDeleteMode) ? (
                            <>
                                <div className="flex justify-between items-end mb-4 px-2">
                                    <span className="text-gray-400 font-bold text-xs uppercase tracking-wider">الإجمالي</span>
                                    <div className="text-3xl font-black text-dark dark:text-white">
                                        {Number(currentInvoice.totalAmount).toLocaleString()}
                                        <span className="text-sm text-gray-400 mr-2 font-bold">ج.م</span>
                                    </div>
                                </div>
                                <div className="grid grid-cols-4 gap-2 mb-3">
                                    <button
                                        onClick={() => { setIsSplitMode(true); setIsDeleteMode(false); }}
                                        className="col-span-1 py-3 rounded-xl bg-gray-50 dark:bg-white/5 text-gray-500 hover:text-orange-500 hover:bg-orange-50 dark:hover:bg-orange-900/20 font-bold text-xs flex flex-col items-center gap-1 transition-colors"
                                    >
                                        <Scissors className="w-4 h-4" />
                                        <span>تقسيم</span>
                                    </button>
                                    <button
                                        onClick={() => { setIsDeleteMode(true); setIsSplitMode(false); }}
                                        className="col-span-1 py-3 rounded-xl bg-gray-50 dark:bg-white/5 text-gray-500 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 font-bold text-xs flex flex-col items-center gap-1 transition-colors"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                        <span>حذف</span>
                                    </button>
                                    <button
                                        onClick={() => setShowActionsModal(true)}
                                        className="col-span-1 py-3 rounded-xl bg-gray-50 dark:bg-white/5 text-gray-500 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 font-bold text-xs flex flex-col items-center gap-1 transition-colors"
                                    >
                                        <ArrowRight className="w-4 h-4" />
                                        <span>نقل</span>
                                    </button>
                                </div>
                                <button
                                    onClick={sendOrder}
                                    disabled={isProcessing || !invoiceItems.some((i: any) => !i.isSent)}
                                    className="w-full h-14 bg-emerald-500 hover:bg-emerald-600 disabled:bg-gray-200 dark:disabled:bg-gray-800 disabled:text-gray-400 text-white rounded-xl font-black text-lg shadow-lg shadow-emerald-500/20 active:scale-95 transition-all flex items-center justify-center gap-3"
                                >
                                    {isProcessing ? (
                                        <div className="w-6 h-6 border-4 border-white/30 border-t-white rounded-full animate-spin"></div>
                                    ) : (
                                        <>
                                            <span>إرسال الطلب</span>
                                            <span className="bg-white/20 text-xs px-2 py-0.5 rounded text-white/90 font-mono">Enter</span>
                                        </>
                                    )}
                                </button>
                            </>
                        ) : (
                            <div className="space-y-3 animate-slide-up">
                                <div className={`p-4 rounded-xl border ${isDeleteMode ? 'bg-red-50 border-red-100 text-red-600' : 'bg-orange-50 border-orange-100 text-orange-600'} text-center`}>
                                    <p className="font-bold text-sm">
                                        {isDeleteMode ? 'وضع الحذف:' : 'وضع التقسيم:'} تم اختيار {selectedItems.length} صنف
                                    </p>
                                </div>
                                <div className="flex gap-3">
                                    <button
                                        onClick={isDeleteMode ? handleDelete : handleSplit}
                                        disabled={selectedItems.length === 0 || isProcessing}
                                        className={`flex-[2] h-12 rounded-xl font-black text-white shadow-lg active:scale-95 transition-all
                                            ${isDeleteMode ? 'bg-red-500 hover:bg-red-600' : 'bg-orange-500 hover:bg-orange-600'}
                                        `}
                                    >
                                        تنفيذ
                                    </button>
                                    <button
                                        onClick={() => { setIsSplitMode(false); setIsDeleteMode(false); setSelectedItems([]); }}
                                        className="flex-1 h-12 bg-gray-100 dark:bg-white/5 text-dark dark:text-white rounded-xl font-bold border border-transparent hover:border-gray-300"
                                    >
                                        إلغاء
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {showActionsModal && (
                <TableActionsModal
                    sourceTableId={selectedTable.id}
                    onClose={() => setShowActionsModal(false)}
                />
            )}
        </div>
    );
};
