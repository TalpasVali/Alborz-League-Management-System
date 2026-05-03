import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthStore } from '../store/auth.store';

export const authGuard: CanActivateFn = () => {
    const authStore = inject(AuthStore);
    const router = inject(Router);

    // If we have a token, we allow the route to load initially.
    // getProfile (called in bootstrapAuth) will either load the user or redirect on error.
    if (authStore.data.token()) {
        return true;
    }

    return router.createUrlTree(['/auth/login']);
};

export const guestGuard: CanActivateFn = () => {
    const authStore = inject(AuthStore);
    const router = inject(Router);

    if (!authStore.isAuthenticated()) {
        return true;
    }

    const role = authStore.currentUser()?.role;
    if (role === 'MANAGER') return router.createUrlTree(['/manager']);
    if (role === 'ADMIN') return router.createUrlTree(['/admin']);
    return router.createUrlTree(['/fan']);
};
