import React, { useState, useEffect, useMemo } from 'react';
import { UserRepository } from '../../data/repositories/UserRepository';
import type { User } from '../../domain/entities';
import { UserRole } from '../../domain/enums';
import { Card } from './Card';
import { Button } from './Button';
import { useAuthStore } from '../hooks/authStore';
import { toast } from 'react-hot-toast';
import { useConfirmationStore } from '../hooks/confirmationStore';
import {
    Shield,
    User as UserIcon,
    ChefHat,
    Eye,
    Users,
    Plus,
    Search,
    X,
    Lock,
    Mail,
    Edit3,
    Trash2,
    CheckCircle2
} from 'lucide-react';
import { useStore } from '../hooks/useStore';

export const UserManager: React.FC = () => {
    const { currentUser } = useAuthStore();
    const { requestConfirmation } = useConfirmationStore();
    const [users, setUsers] = useState<User[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isAdding, setIsAdding] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [searchTerm, setSearchTerm] = useState('');

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        role: UserRole.CASHIER,
        pin: '',
        isActive: true,
    });

    const { updateUser } = useStore();

    const ROLES = [
        { value: UserRole.CASHIER, label: 'كاشير', icon: <UserIcon className="w-4 h-4" />, color: 'bg-blue-500/10 text-blue-500 border-blue-500/20' },
        { value: UserRole.ADMIN, label: 'مدير', icon: <Shield className="w-4 h-4" />, color: 'bg-purple-500/10 text-purple-500 border-purple-500/20' },
        { value: UserRole.SUPERVISOR, label: 'مشرف', icon: <Eye className="w-4 h-4" />, color: 'bg-amber-500/10 text-amber-500 border-amber-500/20' },
        { value: UserRole.CHEF, label: 'باريستا', icon: <ChefHat className="w-4 h-4" />, color: 'bg-orange-500/10 text-orange-500 border-orange-500/20' },
    ];

    const userRepo = new UserRepository();

    const loadUsers = async () => {
        setIsLoading(true);
        try {
            const allUsers = await userRepo.getAll(false);
            setUsers(allUsers);
        } catch (error) {
            console.error('Failed to load users', error);
            toast.error('فشل في تحميل بيانات الموظفين');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadUsers();
    }, []);

    const filteredUsers = useMemo(() => {
        return users.filter(u =>
            u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (u.email && u.email.toLowerCase().includes(searchTerm.toLowerCase()))
        );
    }, [users, searchTerm]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            if (!formData.name || !formData.pin) return;

            if (editingUser) {
                const updates = {
                    ...formData,
                    email: formData.email.trim() || '',
                };
                await updateUser(editingUser.id, updates);
                toast.success('تم تحديث بيانات الموظف بنجاح');
            } else {
                const payload = {
                    ...formData,
                    email: formData.email.trim() || undefined,
                    isDeleted: false,
                    createdAt: new Date(),
                    updatedAt: new Date(),
                };
                await userRepo.create(payload as any);
                toast.success('تم إضافة الموظف بنجاح');
            }

            setIsAdding(false);
            setEditingUser(null);
            setFormData({ name: '', email: '', role: UserRole.CASHIER, pin: '', isActive: true });
            loadUsers();
        } catch (error) {
            toast.error('فشل في حفظ البيانات');
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleEdit = (user: User) => {
        setEditingUser(user);
        setFormData({
            name: user.name,
            email: user.email || '',
            role: user.role,
            pin: (user as any).pin || '',
            isActive: user.isActive,
        });
        setIsAdding(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleDelete = async (id: string) => {
        requestConfirmation({
            title: 'حذف موظف',
            message: 'هل أنت متأكد من حذف هذا الموظف؟ سيتم إيقاف صلاحياته فوراً.',
            onConfirm: async () => {
                setIsLoading(true);
                try {
                    await userRepo.softDelete(id);
                    loadUsers();
                    toast.success('تم حذف الموظف بنجاح');
                } catch (error) {
                    console.error(error);
                    toast.error('فشل في حذف الموظف');
                } finally {
                    setIsLoading(false);
                }
            }
        });
    };

    return (
        <div className="space-y-8 animate-fade-in" dir="rtl">
            {/* Header / Stats */}
            <div className="flex flex-col md:flex-row gap-6 justify-between items-start md:items-center sticky top-0 bg-gray-50/95 dark:bg-dark-deep/95 backdrop-blur-xl py-6 -mt-8 mx-[-2px] z-20 border-b border-gray-100 dark:border-white/5">
                <div>
                    <h2 className="text-3xl font-black text-dark dark:text-white flex items-center gap-3">
                        <Users className="w-8 h-8 text-primary" />
                        إدارة الفريق
                    </h2>
                    <p className="text-gray-400 font-bold text-sm mt-1">إضافة موظفين جدد وتحديد صلاحيات الوصول للنظام</p>
                </div>
                {!isAdding && (
                    <Button onClick={() => setIsAdding(true)} className="h-12 px-8 rounded-2xl shadow-lg shadow-primary/20 bg-primary hover:bg-primary-hover text-sm font-black transition-transform hover:scale-105 active:scale-95 flex items-center gap-2">
                        <Plus className="w-5 h-5" />
                        <span>موظف جديد</span>
                    </Button>
                )}
            </div>

            {/* Content Area */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pb-20">

                {/* Form Area */}
                <div className={`${isAdding ? 'block' : 'hidden lg:block'} lg:col-span-1 animate-slide-up`}>
                    <Card className="p-8 sticky top-32">
                        <div className="flex justify-between items-center mb-8">
                            <h3 className="text-xl font-black text-dark dark:text-white flex items-center gap-3">
                                {editingUser ? <Edit3 className="w-5 h-5 text-primary" /> : <Plus className="w-5 h-5 text-primary" />}
                                {editingUser ? 'تعديل بيانات موظف' : 'إضافة موظف جديد'}
                            </h3>
                            {isAdding && (
                                <button onClick={() => { setIsAdding(false); setEditingUser(null); }} className="lg:hidden p-2 hover:bg-gray-100 dark:hover:bg-white/5 rounded-xl transition-colors">
                                    <X className="w-5 h-5 text-gray-400" />
                                </button>
                            )}
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest mr-1">الاسم الكامل</label>
                                <div className="relative group">
                                    <UserIcon className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-primary transition-colors" />
                                    <input
                                        required
                                        type="text"
                                        placeholder="مثال: أحمد محمد"
                                        className="w-full pr-12 pl-4 h-14 bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 focus:border-primary/50 rounded-2xl outline-none transition-all font-bold text-dark dark:text-white placeholder-gray-400 focus:shadow-[0_0_0_4px_rgba(var(--primary-rgb),0.1)]"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest mr-1">رمز الدخول (PIN)</label>
                                <div className="relative group">
                                    <Lock className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-primary transition-colors" />
                                    <input
                                        required
                                        type="password"
                                        pattern="\d{4,}"
                                        placeholder="****"
                                        className="w-full pr-12 pl-4 h-14 bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 focus:border-primary/50 rounded-2xl outline-none transition-all font-black text-dark dark:text-white tracking-[0.5em] focus:shadow-[0_0_0_4px_rgba(var(--primary-rgb),0.1)]"
                                        value={formData.pin}
                                        onChange={(e) => setFormData({ ...formData, pin: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest mr-1">البريد الإلكتروني (اختياري)</label>
                                <div className="relative group">
                                    <Mail className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-primary transition-colors" />
                                    <input
                                        type="email"
                                        placeholder="user@example.com"
                                        className="w-full pr-12 pl-4 h-14 bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 focus:border-primary/50 rounded-2xl outline-none transition-all font-bold text-dark dark:text-white placeholder-gray-400 focus:shadow-[0_0_0_4px_rgba(var(--primary-rgb),0.1)]"
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest mr-1">صلاحيات الوصول</label>
                                <div className="grid grid-cols-2 gap-3">
                                    {ROLES.map((role) => (
                                        <button
                                            key={role.value}
                                            type="button"
                                            onClick={() => setFormData({ ...formData, role: role.value })}
                                            className={`p-4 rounded-2xl flex flex-col items-center gap-3 border-2 transition-all duration-300 ${formData.role === role.value
                                                ? `${role.color.replace('text-', 'border-')} bg-white dark:bg-white/5 shadow-lg`
                                                : 'bg-transparent border-transparent hover:bg-gray-50 dark:hover:bg-white/5 opacity-60 hover:opacity-100'
                                                }`}
                                        >
                                            <div className={`p-2.5 rounded-xl ${role.color}`}>
                                                {role.icon}
                                            </div>
                                            <span className={`text-xs font-black ${formData.role === role.value ? 'text-dark dark:text-white' : 'text-gray-400'}`}>{role.label}</span>
                                            {formData.role === role.value && (
                                                <div className="absolute top-2 left-2 text-primary">
                                                    <CheckCircle2 className="w-4 h-4 fill-primary text-white" />
                                                </div>
                                            )}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="flex gap-4 pt-6 mt-auto">
                                <Button type="submit" disabled={isLoading} className="flex-1 h-14 rounded-2xl font-black text-base shadow-lg shadow-primary/20 bg-primary hover:bg-primary-hover text-white transition-all hover:-translate-y-1">
                                    {isLoading ? 'جاري الحفظ...' : (editingUser ? 'حفظ التغييرات' : 'إضافة الموظف')}
                                </Button>
                                {isAdding && (
                                    <Button type="button" variant="secondary" onClick={() => { setIsAdding(false); setEditingUser(null); }} className="px-8 h-14 rounded-2xl font-black text-sm hover:bg-gray-100 dark:hover:bg-white/5">إلغاء</Button>
                                )}
                            </div>
                        </form>
                    </Card>
                </div>

                {/* List Area */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Search Bar */}
                    <Card className="p-2 flex items-center gap-4 bg-white dark:bg-white/5 border border-gray-100 dark:border-white/5 !rounded-[1.5rem]">
                        <div className="relative flex-1 group h-14">
                            <Search className="absolute right-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-primary transition-colors" />
                            <input
                                type="text"
                                placeholder="بحث سريع..."
                                className="w-full h-full pr-14 pl-6 bg-transparent border-none outline-none font-bold text-sm text-dark dark:text-white placeholder-gray-400"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </Card>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {filteredUsers.map((user) => (
                            <Card key={user.id} className="group p-6 !rounded-[2rem] hover:border-primary/20 flex flex-col justify-between h-full bg-white dark:bg-white/5">
                                <div>
                                    <div className="flex justify-between items-start mb-6">
                                        <div className="flex items-center gap-4">
                                            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-xl font-black shadow-inner transition-transform duration-500 group-hover:rotate-6 ${user.role === UserRole.ADMIN ? 'bg-purple-500/10 text-purple-500' :
                                                user.role === UserRole.SUPERVISOR ? 'bg-amber-500/10 text-amber-500' :
                                                    user.role === UserRole.CHEF ? 'bg-orange-500/10 text-orange-500' :
                                                        'bg-blue-500/10 text-blue-500'
                                                }`}>
                                                {user.name.charAt(0)}
                                            </div>
                                            <div>
                                                <h4 className="font-black text-lg text-dark dark:text-white mb-1 group-hover:text-primary transition-colors">{user.name}</h4>
                                                <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest border ${user.role === UserRole.ADMIN ? 'bg-purple-500/5 text-purple-500 border-purple-500/10' :
                                                    user.role === UserRole.SUPERVISOR ? 'bg-amber-500/5 text-amber-500 border-amber-500/10' :
                                                        user.role === UserRole.CHEF ? 'bg-orange-500/5 text-orange-500 border-orange-500/10' :
                                                            'bg-blue-500/5 text-blue-500 border-blue-500/10'
                                                    }`}>
                                                    {ROLES.find(r => r.value === user.role)?.label}
                                                </span>
                                            </div>
                                        </div>
                                        <div className={`w-3 h-3 rounded-full shadow-sm ${user.isActive ? 'bg-emerald-500 shadow-emerald-500/50 animate-pulse' : 'bg-gray-400'}`}></div>
                                    </div>

                                    <div className="space-y-3 pl-2 border-l-2 border-dashed border-gray-100 dark:border-white/5 ml-2 py-1">
                                        <div className="flex items-center gap-3 text-xs font-bold text-gray-500 dark:text-gray-400">
                                            <Mail className="w-4 h-4" />
                                            {user.email || 'غير مسجل'}
                                        </div>
                                        <div className="flex items-center gap-3 text-xs font-bold text-gray-500 dark:text-gray-400">
                                            <Lock className="w-4 h-4" />
                                            {'•'.repeat(4)}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 mt-6 pt-6 border-t border-gray-100 dark:border-white/5">
                                    <button
                                        onClick={() => handleEdit(user)}
                                        className="flex-1 py-3 rounded-xl bg-gray-50 dark:bg-white/5 text-dark dark:text-white hover:bg-primary hover:text-white transition-all font-black text-xs flex items-center justify-center gap-2 group/btn"
                                    >
                                        <Edit3 className="w-4 h-4 group-hover/btn:-translate-y-0.5 transition-transform" />
                                        تعديل
                                    </button>
                                    <button
                                        onClick={() => handleDelete(user.id)}
                                        disabled={currentUser?.id === user.id}
                                        className="py-3 px-4 rounded-xl text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all font-black text-xs disabled:opacity-30 disabled:cursor-not-allowed"
                                        title="حذف"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </Card>
                        ))}
                    </div>

                    {filteredUsers.length === 0 && (
                        <div className="flex flex-col items-center justify-center py-20 text-center opacity-40">
                            <Users className="w-16 h-16 mb-4 text-gray-400" />
                            <p className="font-black text-xl text-dark dark:text-white">لا توجد نتائج</p>
                            <p className="text-sm font-bold text-gray-500 mt-2">جرب البحث بكلمة أخرى</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
