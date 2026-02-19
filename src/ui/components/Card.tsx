import React from 'react';

interface CardProps {
    children: React.ReactNode;
    className?: string;
    onClick?: () => void;
}

export const Card: React.FC<CardProps> = ({ children, className = '', onClick }) => {
    return (
        <div
            className={`
                relative overflow-hidden
                bg-white dark:glass-dark
                rounded-3xl
                border border-gray-100 dark:border-white/5
                shadow-lg shadow-gray-200/50 dark:shadow-black/20
                transition-all duration-500 cubic-bezier(0.16, 1, 0.3, 1)
                ${onClick ? 'cursor-pointer hover:shadow-xl hover:shadow-primary/5 hover:border-primary/20 hover:-translate-y-1 active:scale-[0.98]' : ''}
                ${className}
            `}
            onClick={onClick}
        >
            {/* Subtle Gradient Overlay for Depth */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/50 to-transparent dark:from-white/5 dark:to-transparent pointer-events-none opacity-50"></div>

            {/* Content with relative z-index to sit above overlay */}
            <div className="relative z-10 h-full">
                {children}
            </div>
        </div>
    );
};
