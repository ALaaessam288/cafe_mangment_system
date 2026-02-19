import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'success' | 'danger' | 'ghost' | 'outline';
    size?: 'sm' | 'md' | 'lg' | 'xl';
    children: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
    variant = 'primary',
    size = 'md',
    className = '',
    children,
    ...props
}) => {
    const baseStyles = 'inline-flex items-center justify-center font-black transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none select-none';

    const variants = {
        primary: 'bg-primary text-white hover:bg-primary-hover shadow-lg shadow-primary/20 hover:shadow-primary/30 active:scale-[0.97] hover:-translate-y-0.5',
        secondary: 'bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-white hover:bg-gray-200 dark:hover:bg-white/20 active:scale-[0.97]',
        success: 'bg-emerald-500 text-white hover:bg-emerald-600 shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/30 active:scale-[0.97] hover:-translate-y-0.5',
        danger: 'bg-red-500 text-white hover:bg-red-600 shadow-lg shadow-red-500/20 hover:shadow-red-500/30 active:scale-[0.97] hover:-translate-y-0.5',
        ghost: 'bg-transparent text-gray-500 hover:text-dark dark:hover:text-white hover:bg-gray-50 dark:hover:bg-white/5',
        outline: 'bg-transparent border-2 border-gray-200 dark:border-white/10 text-gray-500 hover:border-primary hover:text-primary'
    };

    const sizes = {
        sm: 'px-3 py-1.5 text-xs rounded-lg',
        md: 'px-5 py-2.5 text-sm rounded-xl',
        lg: 'px-8 py-3.5 text-base rounded-2xl',
        xl: 'px-10 py-4 text-lg rounded-2xl'
    };

    const variantStyles = (variants as any)[variant] || variants.primary;
    const sizeStyles = (sizes as any)[size] || sizes.md;

    return (
        <button
            className={`${baseStyles} ${variantStyles} ${sizeStyles} ${className}`}
            {...props}
        >
            {children}
        </button>
    );
};
