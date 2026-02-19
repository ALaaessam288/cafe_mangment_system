import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../hooks/authStore';
import { Delete, XCircle, ShieldCheck, Lock, CheckCircle2 } from 'lucide-react';

export const LoginPage: React.FC = () => {
    const { login, isLoading, error } = useAuthStore();
    const [pin, setPin] = useState('');
    const [isShaking, setIsShaking] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    // Auto-submit when PIN reaches 4 digits
    useEffect(() => {
        if (pin.length === 4) {
            handleLogin();
        }
    }, [pin]);

    // Handle shaking on error
    useEffect(() => {
        if (error) {
            setIsShaking(true);
            const timer = setTimeout(() => {
                setIsShaking(false);
                setPin(''); // Clear PIN on error
            }, 500);
            return () => clearTimeout(timer);
        }
    }, [error]);

    const handleLogin = async () => {
        if (pin.length < 4) return;
        const success = await login(pin);
        if (success) {
            setIsSuccess(true);
        }
    };

    const handleNumClick = (num: string) => {
        if (pin.length < 4 && !isLoading && !isSuccess) {
            setPin(prev => prev + num);
        }
    };

    const handleBackspace = () => {
        if (!isLoading && !isSuccess) {
            setPin(prev => prev.slice(0, -1));
        }
    };

    return (
        <div className="h-screen w-full relative overflow-hidden flex items-center justify-center p-4 select-none">
            {/* Dynamic Background */}
            <div className="absolute inset-0 bg-dark-deep">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/20 rounded-full blur-[120px] animate-pulse"></div>
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-primary/10 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '1s' }}></div>
            </div>

            {/* Login Card */}
            <div className={`relative w-full max-w-[420px] z-10 transition-all duration-500 ${isShaking ? 'animate-shake' : ''}`}>
                <div className="bg-white/10 backdrop-blur-2xl border border-white/20 rounded-[2.5rem] shadow-[0_25px_50px_-12px_rgba(0,0,0,0.5)] overflow-hidden">

                    {/* Header */}
                    <div className="pt-10 pb-6 text-center">
                        <div className="w-20 h-20 bg-primary/20 rounded-3xl flex items-center justify-center mx-auto mb-6 border border-primary/30 shadow-2xl shadow-primary/20 animate-bounce-slow">
                            {isSuccess ? (
                                <CheckCircle2 className="w-10 h-10 text-primary animate-scale-in" />
                            ) : (
                                <Lock className="w-10 h-10 text-primary" />
                            )}
                        </div>
                        <h1 className="text-3xl font-black text-white tracking-tight mb-2 uppercase">Wanas Cafe</h1>
                        <p className="text-primary/60 text-xs font-bold uppercase tracking-[0.2em]">Restricted Access Area</p>
                    </div>

                    <div className="px-8 pb-10">
                        {/* PIN Indicators */}
                        <div className="flex justify-center gap-4 mb-10">
                            {[0, 1, 2, 3].map((index) => (
                                <div
                                    key={index}
                                    className={`w-4 h-4 rounded-full border-2 transition-all duration-300 transform scale-100
                                        ${index < pin.length
                                            ? 'bg-primary border-primary shadow-[0_0_15px_rgba(var(--primary-rgb),0.5)] scale-110'
                                            : 'border-white/20'
                                        }
                                        ${isShaking ? 'border-red-500 bg-red-500/20' : ''}
                                    `}
                                />
                            ))}
                        </div>

                        {/* Error Message */}
                        <div className="h-6 mb-4 text-center">
                            {error && (
                                <p className="text-red-400 text-xs font-bold animate-fade-in flex items-center justify-center gap-2">
                                    <XCircle className="w-3 h-3" />
                                    {error}
                                </p>
                            )}
                        </div>

                        {/* Keypad */}
                        <div className="grid grid-cols-3 gap-3" dir="ltr">
                            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
                                <button
                                    key={num}
                                    onClick={() => handleNumClick(num.toString())}
                                    className="h-16 rounded-2xl bg-white/5 border border-white/10 text-2xl font-black text-white hover:bg-white/20 hover:border-white/30 active:scale-90 transition-all duration-200"
                                >
                                    {num}
                                </button>
                            ))}
                            <button
                                onClick={() => setPin('')}
                                className="h-16 rounded-2xl bg-white/5 border border-white/10 text-xs font-black text-red-400 hover:bg-red-500/10 hover:border-red-500/30 active:scale-90 transition-all duration-200"
                            >
                                CLEAR
                            </button>
                            <button
                                onClick={() => handleNumClick('0')}
                                className="h-16 rounded-2xl bg-white/5 border border-white/10 text-2xl font-black text-white hover:bg-white/20 hover:border-white/30 active:scale-90 transition-all duration-200"
                            >
                                0
                            </button>
                            <button
                                onClick={handleBackspace}
                                className="h-16 rounded-2xl bg-white/5 border border-white/10 text-white hover:bg-white/20 hover:border-white/30 active:scale-90 transition-all duration-200 flex items-center justify-center"
                            >
                                <Delete className="w-6 h-6" />
                            </button>
                        </div>

                        {/* Loading State Overlay */}
                        {isLoading && (
                            <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] z-20 flex flex-col items-center justify-center">
                                <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
                                <span className="text-white text-sm font-black tracking-widest uppercase">Verifying...</span>
                            </div>
                        )}
                    </div>
                </div>

                {/* Footer Info */}
                <div className="mt-8 text-center animate-fade-in" style={{ animationDelay: '0.5s' }}>
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 rounded-full border border-white/10 text-[10px] text-white/40 font-bold uppercase tracking-widest">
                        <ShieldCheck className="w-3 h-3 text-primary" />
                        Secure Terminal v2.1.0
                    </div>
                    <p className="mt-4 text-[9px] text-white/20 font-bold uppercase tracking-[0.3em]">
                        Admin Default: 0000
                    </p>
                </div>
            </div>

            {/* Global Animation Styles */}
            <style dangerouslySetInnerHTML={{
                __html: `
                @keyframes shake {
                    0%, 100% { transform: translateX(0); }
                    20%, 60% { transform: translateX(-10px); }
                    40%, 80% { transform: translateX(10px); }
                }
                .animate-shake { animation: shake 0.5s cubic-bezier(.36,.07,.19,.97) both; }
                
                @keyframes bounce-slow {
                    0%, 100% { transform: translateY(0); }
                    50% { transform: translateY(-10px); }
                }
                .animate-bounce-slow { animation: bounce-slow 3s ease-in-out infinite; }
            `}} />
        </div>
    );
};

