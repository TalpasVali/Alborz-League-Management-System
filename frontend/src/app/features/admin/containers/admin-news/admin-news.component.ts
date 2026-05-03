import { Component, inject, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { AdminFacade } from '../../facades/admin.facade';
import { ModalService } from '../../../../shared/services/modal.service';
import { DynamicFormModalComponent } from '../../../../shared/components/modals/dynamic-form-modal/dynamic-form-modal.component';
import { ConfirmModalComponent } from '../../../../shared/components/modals/confirm-modal/confirm-modal.component';
import { ToastStore } from '../../../../core/store/toast.store';

@Component({
    selector: 'app-admin-news',
    standalone: true,
    imports: [CommonModule],
    providers: [DatePipe],
    template: `
    <div class="p-8 space-y-8 max-w-7xl mx-auto">
      <div class="flex justify-between items-center">
        <div>
          <h2 class="text-4xl font-black tracking-tight text-white uppercase italic">League <span class="text-primary">Press Room</span></h2>
          <p class="text-slate-500 font-bold text-[10px] uppercase tracking-[0.2em] mt-1">Broadcast official announcements and news to the community.</p>
        </div>
        <button (click)="openCreateModal()" 
                class="px-8 py-4 bg-primary text-slate-950 font-black text-xs uppercase tracking-widest rounded-2xl hover:shadow-[0_0_40px_rgba(13,242,89,0.3)] hover:scale-[1.02] active:scale-95 transition-all flex items-center gap-3 group">
          <span class="material-symbols-outlined text-lg group-hover:rotate-90 transition-transform">add_box</span>
          Publish New Article
        </button>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        @for (article of vm().news; track article.id) {
          <div class="glass-panel group relative overflow-hidden flex flex-col h-full rounded-2xl border-white/5 bg-white/5 hover:bg-white/10 transition-all duration-500">
            <!-- Article Image -->
            <div class="h-48 overflow-hidden relative">
              <img [src]="article.imageUrl || 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?q=80&w=2000'" 
                   class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 opacity-60 group-hover:opacity-100" />
              <div class="absolute top-4 left-4">
                 <span [class]="article.isPublished ? 'bg-primary text-slate-950' : 'bg-slate-800 text-slate-400'" 
                       class="px-3 py-1 text-[10px] font-black uppercase tracking-tighter rounded-full">
                   {{ article.isPublished ? 'Live' : 'Draft' }}
                 </span>
              </div>
            </div>

            <!-- Content -->
            <div class="p-6 flex-1 flex flex-col">
              <div class="text-[10px] font-black text-primary uppercase tracking-[0.1em] mb-2">
                {{ article.publishedAt | date:'mediumDate' }}
              </div>
              <h3 class="text-xl font-black text-white hover:text-primary transition-colors cursor-pointer mb-3 leading-tight uppercase">
                {{ article.title }}
              </h3>
              <p class="text-slate-400 text-sm line-clamp-3 mb-6 flex-1 italic">
                {{ article.excerpt }}
              </p>

              <!-- Actions -->
              <div class="flex items-center gap-2 pt-6 border-t border-white/5 mt-auto">
                 <button (click)="openEditModal(article)" class="flex-1 py-2 bg-white/5 hover:bg-white/10 text-white font-black text-[10px] uppercase tracking-widest rounded-lg transition-all border border-white/10">
                   Edit
                 </button>
                 <button (click)="onDelete(article.id)" class="px-3 py-2 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white font-black text-[10px] uppercase tracking-widest rounded-lg transition-all border border-red-500/20 group">
                   <span class="material-symbols-outlined text-sm">delete</span>
                 </button>
              </div>
            </div>
          </div>
        } @empty {
          <div class="col-span-full py-32 text-center glass-panel rounded-3xl opacity-40">
             <span class="material-symbols-outlined text-8xl mb-4">news_off</span>
             <p class="font-black uppercase tracking-[0.3em] text-sm">Silence in the press room</p>
          </div>
        }
      </div>
    </div>
  `,
    styles: []
})
export class AdminNewsComponent implements OnInit {
    private adminFacade = inject(AdminFacade);
    private modalService = inject(ModalService);
    private toastStore = inject(ToastStore);
    vm = this.adminFacade.vm;

    ngOnInit() {
        this.adminFacade.loadDashboardData();
    }

    openCreateModal() {
        this.modalService.open(DynamicFormModalComponent, {
            title: 'New Announcement',
            subtitle: 'Official Press Release Protocol',
            data: {
                fields: [
                    { key: 'title', label: 'Headline', type: 'text', required: true },
                    { key: 'excerpt', label: 'Quick Summary', type: 'textarea', required: true, rows: 3 },
                    { key: 'content', label: 'Main Content (Full)', type: 'textarea', required: true, rows: 12 },
                    { key: 'imageUrl', label: 'Feature Image', type: 'image-upload' },
                    { key: 'isPublished', label: 'Publish Immediately?', type: 'checkbox', value: true }
                ],
                callback: (v: any) => {
                    this.adminFacade.createNews(v).subscribe({
                        next: () => this.toastStore.showToast('success', 'Article Live', 'Your announcement has been published.'),
                        error: (err) => this.toastStore.showToast('error', 'Failure', err.message)
                    });
                }
            }
        });
    }

    openEditModal(article: any) {
        this.modalService.open(DynamicFormModalComponent, {
            title: 'Edit Article',
            subtitle: 'Refine Official Coverage',
            data: {
                fields: [
                    { key: 'title', label: 'Headline', type: 'text', required: true, value: article.title },
                    { key: 'excerpt', label: 'Quick Summary', type: 'textarea', required: true, value: article.excerpt, rows: 3 },
                    { key: 'content', label: 'Main Content (Full)', type: 'textarea', required: true, value: article.content, rows: 12 },
                    { key: 'imageUrl', label: 'Feature Image', type: 'image-upload', value: article.imageUrl },
                    { key: 'isPublished', label: 'Is Published?', type: 'checkbox', value: article.isPublished }
                ],
                callback: (v: any) => {
                    this.adminFacade.updateNews(article.id, v).subscribe({
                        next: () => this.toastStore.showToast('success', 'Update Saved', 'Article has been updated successfully.'),
                        error: (err) => this.toastStore.showToast('error', 'Failure', err.message)
                    });
                }
            }
        });
    }

    onDelete(id: number) {
        this.modalService.open(ConfirmModalComponent, {
            title: 'Retract Article',
            data: {
                message: 'Are you sure you want to permanently delete this announcement?',
                danger: true,
                callback: () => {
                    this.adminFacade.deleteNews(id).subscribe({
                        next: () => this.toastStore.showToast('success', 'Deleted', 'Article removed from archives.'),
                        error: (err) => this.toastStore.showToast('error', 'Failure', err.message)
                    });
                }
            }
        });
    }
}
