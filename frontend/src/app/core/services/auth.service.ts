import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap, catchError, throwError } from 'rxjs';
import { AuthStore } from '../store/auth.store';
import { User, SigninDto, SignupDto } from '../models/league-entities.model';

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private http = inject(HttpClient);
    private authStore = inject(AuthStore);
    private apiUrl = 'http://localhost:3000/auth';

    signup(dto: SignupDto) {
        this.authStore.setLoading();
        return this.http.post<{ user: User, access_token: string }>(`${this.apiUrl}/signup`, dto).pipe(
            tap(res => this.authStore.setAuth(res.user, res.access_token)),
            catchError(err => {
                const message = err.error?.message || 'Registration failed';
                this.authStore.setError(message);
                return throwError(() => err);
            })
        );
    }

    signin(dto: SigninDto) {
        this.authStore.setLoading();
        return this.http.post<{ user: User, access_token: string }>(`${this.apiUrl}/signin`, dto).pipe(
            tap(res => this.authStore.setAuth(res.user, res.access_token)),
            catchError(err => {
                const message = err.error?.message || 'Login failed';
                this.authStore.setError(message);
                return throwError(() => err);
            })
        );
    }

    bootstrapAuth() {
        const token = localStorage.getItem('token');
        if (token) {
            this.getProfile();
        }
        // No auto-login — unauthenticated users are redirected to /auth/login by the guard
    }

    getProfile() {
        this.authStore.setLoading();
        return this.http.get<User>(`${this.apiUrl}/profile`).subscribe({
            next: (user) => this.authStore.setUser(user),
            error: (err) => {
                console.warn('⚠️ Auth: Token invalid, clearing and re-bootstrapping...', err.status);
                this.logout();
            }
        });
    }

    logout() {
        this.authStore.logout();
    }
}
