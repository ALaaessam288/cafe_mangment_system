import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useStore } from '../hooks/useStore';
import { TableStatus } from '../../domain/enums';
import {
    X,
    ArrowRightLeft,
    Link,
    Search,
    CheckCircle2,
    AlertCircle,
    ArrowRight
} from 'lucide-react';

interface TableActionsModalProps {
    sourceTableId: string;
    onClose: () => void;
}

export const TableActionsModal: React.FC<TableActionsModalProps> = ({ sourceTableId, onClose }) => {
    const { tables, moveTable, mergeTables, isProcessing } = useStore();
    const [action, setAction] = useState<'move' | 'merge'>('move');
    const [targetTableId, setTargetTableId] = useState<string>('');
    const [searchTerm, setSearchTerm] = useState('');
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const searchInputRef = useRef<HTMLInputElement>(null);

    // Auto-focus search when dropdown opens
    useEffect(() => {
        if (isDropdownOpen && searchInputRef.current) {
            searchInputRef.current.focus();
        }
    }, [isDropdownOpen]);

    // Filter and search targets
    const availableTargets = useMemo(() => {
        return tables.filter(t => {
            if (t.id === sourceTableId) return false;
            // Allow merging even if target is deleted? Probably not.
            if (t.isDeleted) return false;

            // Move: Target must be AVAILABLE
            // Merge: Target must be OCCUPIED
            const isCorrectStatus = action === 'move'
                ? t.status === TableStatus.AVAILABLE
                : t.status === TableStatus.OCCUPIED;

            if (!isCorrectStatus) return false;

            return t.tableNumber.toLowerCase().includes(searchTerm.toLowerCase());
        }).sort((a, b) => a.tableNumber.localeCompare(b.tableNumber, undefined, { numeric: true }));
    }, [tables, sourceTableId, action, searchTerm]);

    const selectedTable = useMemo(() => {
        return tables.find(t => t.id === targetTableId);
    }, [tables, targetTableId]);

    const handleConfirm = async () => {
        if (!targetTableId) {
            setError('الرجاء اختيار طاولة');
            return;
        }

        setError(null);
        try {
            if (action === 'move') {
                await moveTable(sourceTableId, targetTableId);
            } else {
                await mergeTables(sourceTableId, targetTableId);
            }
            onClose();
        } catch (err) {
            console.error(err);
            setError('حدث خطأ أثناء تنفيذ العملية');
        }
    };

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-xl flex items-center justify-center p-4 z-[9999] animate-fade-in" dir="rtl">
            <div className="bg-white dark:bg-dark-deep rounded-[3rem] shadow-2xl w-full max-w-lg overflow-visible border border-gray-100 dark:border-white/5 relative z-[106] transition-all">

                {/* Header */}
                <div className="p-8 pb-0 flex justify-between items-start">
                    <div>
                        <h3 className="text-2xl font-black text-dark dark:text-white flex items-center gap-3">
                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-lg ${action === 'move' ? 'bg-primary shadow-primary/20' : 'bg-indigo-500 shadow-indigo-500/20'}`}>
                                {action === 'move' ? <ArrowRightLeft className="w-6 h-6" /> : <Link className="w-6 h-6" />}
                            </div>
                            {action === 'move' ? 'نقل الطاولة' : 'دمج الطاولات'}
                        </h3>
                        <p className="text-gray-400 font-bold mt-2 mr-16 text-xs">
                            {action === 'move'
                                ? 'نقل الطلب الحالي إلى طاولة أخرى فارغة'
                                : 'دمج الطلب الحالي مع طاولة أخرى مشغولة'}
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        className="w-10 h-10 rounded-full hover:bg-gray-100 dark:hover:bg-white/5 flex items-center justify-center text-gray-400 hover:text-red-500 transition-all"
                        disabled={isProcessing}
                    >
                        <X className="w-6 h-6" />
                    </button>
                </div>

                <div className="p-8">
                    {/* Action Selector Tabs */}
                    <div className="bg-gray-50 dark:bg-gray-900/50 p-2 rounded-[1.5rem] mb-8 border border-gray-100 dark:border-white/5 flex relative overflow-hidden">
                        {/* Animated Background Pill */}
                        <div
                            className={`absolute top-2 bottom-2 w-[calc(50%-8px)] bg-white dark:bg-gray-800 rounded-xl shadow-lg transition-all duration-300 ease-out-expo ${action === 'merge' ? 'translate-x-[calc(-100%-8px)]' : 'translate-x-0'
                                }`}
                        />

                        <button
                            className={`flex-1 py-3 z-10 rounded-xl font-black text-sm transition-colors duration-300 flex items-center justify-center gap-2 ${action === 'move' ? 'text-primary dark:text-white' : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300'
                                }`}
                            onClick={() => { setAction('move'); setTargetTableId(''); setSearchTerm(''); }}
                        >
                            <ArrowRightLeft className="w-4 h-4" />
                            نقل الطاولة
                        </button>
                        <button
                            className={`flex-1 py-3 z-10 rounded-xl font-black text-sm transition-colors duration-300 flex items-center justify-center gap-2 ${action === 'merge' ? 'text-indigo-500 dark:text-white' : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300'
                                }`}
                            onClick={() => { setAction('merge'); setTargetTableId(''); setSearchTerm(''); }}
                        >
                            <Link className="w-4 h-4" />
                            دمج الطاولات
                        </button>
                    </div>

                    <div className="mb-8 relative z-20">
                        <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 mr-2">
                            اختر الطاولة المستهدفة ({action === 'move' ? 'فارغة' : 'مشغولة'})
                        </label>

                        {/* Searchable Dropdown Trigger */}
                        <div
                            className={`relative group cursor-pointer transition-all duration-300 ${isDropdownOpen ? 'scale-[1.02]' : ''}`}
                            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                        >
                            <div className={`flex items-center justify-between w-full p-5 bg-white dark:bg-gray-800 border-2 rounded-[1.5rem] transition-all ${isDropdownOpen
                                ? 'border-primary dark:border-primary/50 shadow-xl shadow-primary/10'
                                : 'border-gray-100 dark:border-white/5 hover:border-gray-200 dark:hover:border-white/10'
                                }`}>
                                <div className="flex items-center gap-4">
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg shadow-inner transition-colors ${selectedTable
                                        ? 'bg-primary/10 text-primary'
                                        : 'bg-gray-50 dark:bg-gray-900 text-gray-300'
                                        }`}>
                                        {selectedTable ? <CheckCircle2 className="w-5 h-5" /> : <Search className="w-5 h-5" />}
                                    </div>
                                    <div>
                                        <p className={`font-black text-base ${selectedTable ? 'text-dark dark:text-white' : 'text-gray-400'}`}>
                                            {selectedTable ? `طاولة ${selectedTable.tableNumber}` : 'ابحث عن طاولة...'}
                                        </p>
                                        {selectedTable && (
                                            <p className="text-[10px] text-gray-400 font-bold mt-0.5">
                                                السعة: {selectedTable.capacity} مقاعد
                                            </p>
                                        )}
                                    </div>
                                </div>
                                <ArrowRight className={`w-5 h-5 text-gray-300 transition-transform duration-300 ${isDropdownOpen ? '-rotate-90 text-primary' : 'rotate-90'}`} />
                            </div>

                            {/* Dropdown List */}
                            <div className={`absolute top-[calc(100%+12px)] left-0 right-0 bg-white dark:bg-[#15171e] border border-gray-100 dark:border-white/5 rounded-[2rem] shadow-2xl overflow-hidden transition-all duration-300 origin-top z-50 ${isDropdownOpen ? 'opacity-100 scale-100 visible' : 'opacity-0 scale-95 invisible'
                                }`}>
                                <div className="p-4 border-b border-gray-100 dark:border-white/5 bg-gray-50/50 dark:bg-white/[0.02]">
                                    <div className="relative">
                                        <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                        <input
                                            ref={searchInputRef}
                                            type="text"
                                            placeholder="اكتب رقم الطاولة..."
                                            className="w-full pr-12 pl-4 py-3 bg-white dark:bg-gray-900 border border-gray-100 dark:border-white/5 rounded-xl outline-none focus:border-primary/50 font-bold text-black dark:text-white text-sm transition-all placeholder:text-gray-300"
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                            onClick={(e) => e.stopPropagation()}
                                        />
                                    </div>
                                </div>

                                <div className="max-h-60 overflow-y-auto custom-scrollbar p-2 space-y-1">
                                    {availableTargets.map(table => (
                                        <div
                                            key={table.id}
                                            className={`p-3 rounded-xl cursor-pointer flex justify-between items-center transition-all ${targetTableId === table.id
                                                ? 'bg-primary/10 text-primary dark:text-white'
                                                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-white/5'
                                                }`}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setTargetTableId(table.id);
                                                setIsDropdownOpen(false);
                                            }}
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className={`w-2 h-2 rounded-full ${targetTableId === table.id ? 'bg-primary' : 'bg-gray-300 dark:bg-gray-600'}`}></div>
                                                <span className="font-bold text-sm">طاولة {table.tableNumber}</span>
                                            </div>
                                            {targetTableId === table.id && <CheckCircle2 className="w-4 h-4 text-primary" />}
                                        </div>
                                    ))}

                                    {availableTargets.length === 0 && (
                                        <div className="p-8 text-center flex flex-col items-center gap-3 opacity-50">
                                            <div className="w-12 h-12 bg-gray-100 dark:bg-white/5 rounded-full flex items-center justify-center text-xl">
                                                🤷‍♂️
                                            </div>
                                            <p className="text-sm font-bold text-gray-400 dark:text-gray-500">لا توجد طاولات تطابق البحث</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {error && (
                        <div className="bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 p-4 rounded-xl text-xs mb-6 flex items-center gap-3 animate-shake font-bold border border-red-100 dark:border-red-500/20">
                            <AlertCircle className="w-5 h-5 flex-none" />
                            {error}
                        </div>
                    )}

                    <div className="flex gap-4">
                        <button
                            className={`flex-[2] h-14 rounded-2xl font-black text-sm shadow-xl transition-all active:scale-95 disabled:opacity-50 disabled:grayscale flex items-center justify-center gap-2 ${!targetTableId || isProcessing
                                ? 'bg-gray-100 dark:bg-gray-800 text-gray-400 shadow-none cursor-not-allowed'
                                : 'bg-gradient-to-r from-primary to-primary/90 text-white hover:shadow-primary/30 hover:-translate-y-1'
                                }`}
                            onClick={handleConfirm}
                            disabled={!targetTableId || isProcessing}
                        >
                            {isProcessing ? (
                                <>
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    جاري التنفيذ...
                                </>
                            ) : (
                                <>
                                    <CheckCircle2 className="w-5 h-5" />
                                    تأكيد العملية
                                </>
                            )}
                        </button>
                        <button
                            className="flex-1 h-14 bg-gray-100 dark:bg-white/5 text-gray-500 dark:text-gray-400 rounded-2xl font-black text-sm hover:bg-gray-200 dark:hover:bg-white/10 transition-all active:scale-95"
                            onClick={onClose}
                            disabled={isProcessing}
                        >
                            إلغاء
                        </button>
                    </div>
                </div>
            </div>

            {/* Backdrop click handler */}
            {isDropdownOpen && (
                <div
                    className="fixed inset-0 z-[105] cursor-default bg-transparent"
                    onClick={() => setIsDropdownOpen(false)}
                />
            )}
        </div>
    );
};
