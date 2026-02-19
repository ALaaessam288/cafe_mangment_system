import React from 'react';
import { useConfirmationStore } from '../hooks/confirmationStore';
import { Card } from './Card';
import { Button } from './Button';

export const GlobalConfirmation: React.FC = () => {
    const { isOpen, options, isLoading, closeConfirmation, confirm } = useConfirmationStore();

    if (!isOpen || !options) return null;

    const isDanger = options.variation === 'danger' || options.variation === undefined; // Default to danger for deletes

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-[100]">
            <Card className="max-w-sm w-full animate-in fade-in zoom-in duration-200">
                <div className="text-center">
                    <div className={`mx-auto flex items-center justify-center h-12 w-12 rounded-full mb-4 ${isDanger ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'
                        }`}>
                        {isDanger ? (
                            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                        ) : (
                            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        )}
                    </div>
                    <h3 className="text-lg leading-6 font-bold text-gray-900 mb-2">{options.title}</h3>
                    <p className="text-sm text-gray-500 mb-6 mx-4">{options.message}</p>

                    <div className="flex gap-3 justify-center">
                        <Button
                            variant={isDanger ? 'danger' : 'primary'}
                            onClick={confirm}
                            disabled={isLoading}
                            className="min-w-[100px]"
                        >
                            {isLoading ? 'جاري...' : (options.confirmText || 'تأكيد')}
                        </Button>
                        <Button
                            variant="secondary"
                            onClick={closeConfirmation}
                            disabled={isLoading}
                            className="min-w-[100px]"
                        >
                            {options.cancelText || 'إلغاء'}
                        </Button>
                    </div>
                </div>
            </Card>
        </div>
    );
};
