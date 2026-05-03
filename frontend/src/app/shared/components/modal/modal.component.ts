import { Component, inject } from '@angular/core';
import { CommonModule, NgComponentOutlet } from '@angular/common';
import { ModalService } from '../../services/modal.service';
import { animate, style, transition, trigger } from '@angular/animations';

@Component({
    selector: 'app-modal',
    standalone: true,
    imports: [CommonModule, NgComponentOutlet],
    template: `
    @if (modalService.isOpen()) {
      <div class="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
           [@backdrop]>
        
        <div class="bg-white dark:bg-slate-900 w-full rounded-2xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800 flex flex-col"
             [ngClass]="sizeClasses()"
             [@modal]>
          
          <!-- Header -->
          <div class="px-6 py-5 flex items-center justify-between border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
            <div class="flex items-center gap-3">
              <div class="size-10 bg-primary/20 rounded-xl flex items-center justify-center">
                <span class="material-symbols-outlined text-primary">dynamic_form</span>
              </div>
              <div>
                <h3 class="text-lg font-black tracking-tight uppercase" [style.color]="modalService.config().titleColor">{{ modalService.config().title || 'Action' }}</h3>
                <p class="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{{ modalService.config().subtitle }}</p>
              </div>
            </div>
            <button (click)="modalService.close()" class="size-8 flex items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
              <span class="material-symbols-outlined text-sm">close</span>
            </button>
          </div>

          <!-- Dynamic Content -->
          <div class="flex-1 overflow-y-auto">
            <ng-container *ngComponentOutlet="modalService.component()"></ng-container>
          </div>
        </div>
      </div>
    }
  `,
    styles: [],
    animations: [
        trigger('backdrop', [
            transition(':enter', [
                style({ opacity: 0 }),
                animate('200ms ease-out', style({ opacity: 1 }))
            ]),
            transition(':leave', [
                animate('200ms ease-in', style({ opacity: 0 }))
            ])
        ]),
        trigger('modal', [
            transition(':enter', [
                style({ opacity: 0, transform: 'scale(0.95) translateY(10px)' }),
                animate('300ms cubic-bezier(0.34, 1.56, 0.64, 1)', style({ opacity: 1, transform: 'scale(1) translateY(0)' }))
            ]),
            transition(':leave', [
                animate('200ms ease-in', style({ opacity: 0, transform: 'scale(0.95) translateY(10px)' }))
            ])
        ])
    ]
})
export class ModalComponent {
    modalService = inject(ModalService);

    sizeClasses() {
        const size = this.modalService.config().size || 'md';
        switch (size) {
            case 'sm': return 'max-w-md';
            case 'md': return 'max-w-lg';
            case 'lg': return 'max-w-2xl';
            case 'xl': return 'max-w-4xl';
            default: return 'max-w-lg';
        }
    }
}
