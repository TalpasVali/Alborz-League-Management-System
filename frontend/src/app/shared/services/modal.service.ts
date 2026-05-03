import { Injectable, signal, Type } from '@angular/core';

export interface ModalConfig {
    title?: string;
    titleColor?: string;
    subtitle?: string;
    size?: 'sm' | 'md' | 'lg' | 'xl';
    data?: any;
}

@Injectable({
    providedIn: 'root'
})
export class ModalService {
    private isOpenSignal = signal(false);
    private componentSignal = signal<Type<any> | null>(null);
    private configSignal = signal<ModalConfig>({});

    isOpen = this.isOpenSignal.asReadonly();
    component = this.componentSignal.asReadonly();
    config = this.configSignal.asReadonly();

    open<T>(component: Type<T>, config: ModalConfig = {}) {
        console.log('[ModalService] open called', component.name);
        this.componentSignal.set(component);
        this.configSignal.set(config);
        this.isOpenSignal.set(true);
    }

    close() {
        this.isOpenSignal.set(false);
        setTimeout(() => {
            this.componentSignal.set(null);
        }, 300); // Wait for animation
    }
}
