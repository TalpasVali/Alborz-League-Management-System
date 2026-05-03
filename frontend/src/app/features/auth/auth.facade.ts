import { Injectable, inject, computed } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { AuthStore } from '../../core/store/auth.store';
import { SigninDto, SignupDto } from '../../core/models/league-entities.model';

@Injectable({ providedIn: 'root' })
export class AuthFacade {
    private authService = inject(AuthService);
    private authStore = inject(AuthStore);
    private router = inject(Router);

    vm = computed(() => ({
        isLoading: this.authStore.status() === 'loading',
        error: this.authStore.error(),
        isAuthenticated: this.authStore.isAuthenticated(),
        user: this.authStore.currentUser(),
    }));

    login(dto: SigninDto) {
        return this.authService.signin(dto);
    }

    register(dto: SignupDto) {
        return this.authService.signup(dto);
    }

    logout() {
        this.authService.logout();
        this.router.navigate(['/fan']);
    }

    navigateAfterLogin() {
        const user = this.authStore.currentUser();
        if (user?.role === 'ADMIN') {
            this.router.navigate(['/admin']);
        } else if (user?.role === 'MANAGER') {
            this.router.navigate(['/manager']);
        } else {
            this.router.navigate(['/fan']);
        }
    }
}
