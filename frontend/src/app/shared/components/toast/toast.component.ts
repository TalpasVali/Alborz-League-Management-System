import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastStore, ToastType } from '../../../core/store/toast.store';
import { animate, style, transition, trigger } from '@angular/animations';

@Component({
    selector: 'app-toast',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './toast.component.html',
    styleUrl: './toast.component.scss',
    animations: [
        trigger('toastAnimation', [
            transition(':enter', [
                style({ transform: 'translateY(100%)', opacity: 0 }),
                animate('300ms cubic-bezier(0.4, 0, 0.2, 1)', style({ transform: 'translateY(0)', opacity: 1 }))
            ]),
            transition(':leave', [
                animate('250ms cubic-bezier(0.4, 0, 0.2, 1)', style({ transform: 'translateY(20px) scale(0.9)', opacity: 0 }))
            ])
        ])
    ]
})
export class ToastComponent {
    public toastStore = inject(ToastStore);

    getIcon(type: ToastType): string {
        switch (type) {
            case 'success': return 'check_circle';
            case 'error': return 'error';
            case 'warning': return 'warning';
            case 'info': return 'info';
            default: return 'info';
        }
    }

    getColorClass(type: ToastType): string {
        switch (type) {
            case 'success': return 'border-primary text-primary';
            case 'error': return 'border-rose-500 text-rose-500';
            case 'warning': return 'border-amber-400 text-amber-500';
            case 'info': return 'border-sky-500 text-sky-500';
            default: return 'border-primary text-primary';
        }
    }
}
