import { signalStore, withState, withMethods, patchState, withComputed } from '@ngrx/signals';
import { withDevtools } from '@angular-architects/ngrx-toolkit';
import { User, StoreStatus } from '../models/league-entities.model';
import { computed } from '@angular/core';

export interface AuthState {
    data: {
        user: User | null;
        token: string | null;
    };
    status: StoreStatus;
    error: string | null;
}

const initialState: AuthState = {
    data: {
        user: null,
        token: localStorage.getItem('token'),
    },
    status: 'idle',
    error: null,
};

export const AuthStore = signalStore(
    { providedIn: 'root' },
    withState(initialState),
    withDevtools('AuthStore'),
    withComputed((store) => ({
        isAuthenticated: computed(() => !!store.data.token() && !!store.data.user()),
        currentUser: computed(() => store.data.user()),
    })),
    withMethods((store) => ({
        setLoading() {
            patchState(store, { status: 'loading' });
        },
        setAuth(user: User, token: string) {
            localStorage.setItem('token', token);
            patchState(store, {
                data: { user, token },
                status: 'success',
                error: null,
            });
        },
        setUser(user: User) {
            patchState(store, (state) => ({
                data: { ...state.data, user },
                status: 'success' as StoreStatus
            }));
        },
        setError(error: string | null) {
            patchState(store, { error, status: 'error' });
        },
        logout() {
            localStorage.removeItem('token');
            patchState(store, {
                data: { user: null, token: null },
                status: 'idle',
                error: null
            });
        },
    }))
);
