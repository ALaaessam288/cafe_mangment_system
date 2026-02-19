import { create } from 'zustand';

interface ConfirmationOptions {
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    variation?: 'danger' | 'warning' | 'info';
    onConfirm: () => void | Promise<void>;
}

interface ConfirmationState {
    isOpen: boolean;
    options: ConfirmationOptions | null;
    isLoading: boolean;

    requestConfirmation: (options: ConfirmationOptions) => void;
    closeConfirmation: () => void;
    confirm: () => Promise<void>;
}

export const useConfirmationStore = create<ConfirmationState>((set, get) => ({
    isOpen: false,
    options: null,
    isLoading: false,

    requestConfirmation: (options) => {
        set({ isOpen: true, options, isLoading: false });
    },

    closeConfirmation: () => {
        set({ isOpen: false, options: null, isLoading: false });
    },

    confirm: async () => {
        const { options } = get();
        if (!options) return;

        set({ isLoading: true });
        try {
            await options.onConfirm();
            set({ isOpen: false, options: null, isLoading: false });
        } catch (error) {
            console.error('Confirmation action failed:', error);
            set({ isLoading: false });
            // Ideally let the caller handle error toast, or re-throw
        }
    }
}));
