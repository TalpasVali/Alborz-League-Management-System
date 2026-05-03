import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface Toast {
    id: string;
    type: ToastType;
    title: string;
    message: string;
}

interface ToastState {
    toasts: Toast[];
}

const initialState: ToastState = {
    toasts: []
};

export const ToastStore = signalStore(
    { providedIn: 'root' },
    withState(initialState),
    withMethods((store) => ({
        showToast(type: ToastType, title: string, message: string, duration = 4000) {
            const id = Math.random().toString(36).substring(2, 9);
            patchState(store, (state) => ({
                toasts: [...state.toasts, { id, type, title, message }]
            }));

            setTimeout(() => {
                this.removeToast(id);
            }, duration);
        },
        removeToast(id: string) {
            patchState(store, (state) => ({
                toasts: state.toasts.filter(t => t.id !== id)
            }));
        }
    }))
);
