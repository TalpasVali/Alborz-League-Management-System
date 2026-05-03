import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminFacade } from '../../facades/admin.facade';
import { SponsorListComponent } from '../../../../shared/components/sponsor-list/sponsor-list.component';
import { Sponsor } from '../../../../core/models/league-entities.model';
import { ModalService } from '../../../../shared/services/modal.service';
import { SponsorModalComponent } from '../../../../shared/components/modals/sponsor-modal/sponsor-modal.component';
import { ToastStore } from '../../../../core/store/toast.store';
import { ConfirmModalComponent } from '../../../../shared/components/modals/confirm-modal/confirm-modal.component';

@Component({
  selector: 'app-admin-sponsors',
  standalone: true,
  imports: [CommonModule, SponsorListComponent],
  template: `
    <div class="p-8 space-y-8">
      <div class="flex justify-between items-center">
        <div>
          <h2 class="text-3xl font-black tracking-tight dark:text-white uppercase">Sponsors</h2>
          <p class="text-slate-500 dark:text-primary/60 font-black text-[10px] uppercase tracking-widest mt-1">Manage league partners and strategic visibility.</p>
        </div>
        <button (click)="addSponsor()" class="px-6 py-3 bg-primary text-slate-900 font-black text-xs uppercase tracking-widest rounded-2xl hover:shadow-[0_0_30px_rgba(13,242,89,0.3)] transition-all flex items-center gap-2 group">
          <span class="material-symbols-outlined text-lg group-hover:rotate-90 transition-transform">add</span>
          Add New Partner
        </button>
      </div>

      <app-sponsor-list 
        [sponsors]="vm().sponsors" 
        [isLoading]="vm().isLoading"
        (remove)="removeSponsor($event)"
        (edit)="editSponsor($event)">
      </app-sponsor-list>
    </div>
  `,
  styles: []
})
export class AdminSponsorsComponent implements OnInit {
  private adminFacade = inject(AdminFacade);
  private modalService = inject(ModalService);
  private toastStore = inject(ToastStore);
  vm = this.adminFacade.vm;

  ngOnInit() {
    this.adminFacade.loadDashboardData();
  }

  addSponsor() {
    this.modalService.open(SponsorModalComponent, {
      title: 'New Partner',
      subtitle: 'Register a league sponsor',
      size: 'md',
      data: {
        callback: (data: Partial<Sponsor>) => {
          this.adminFacade.createSponsor(data).subscribe({
            next: () => { }, // Handled by facade tap
            error: (err: Error) => this.toastStore.showToast('error', 'Error', err.message)
          });
        }
      }
    });
  }

  editSponsor(sponsor: Sponsor) {
    this.modalService.open(SponsorModalComponent, {
      title: 'Edit Partner',
      subtitle: `Modifying ${sponsor.name}`,
      size: 'md',
      data: {
        sponsor: { ...sponsor },
        callback: (data: Partial<Sponsor>) => {
          // We'll need an update method in facade later, for now we can just create/re-load
          this.adminFacade.createSponsor(data).subscribe();
        }
      }
    });
  }

  removeSponsor(id: number) {
    this.modalService.open(ConfirmModalComponent, {
      title: 'Remove Sponsor',
      size: 'sm',
      data: {
        message: 'Are you sure you want to remove this sponsor?',
        danger: true,
        confirmText: 'Remove',
        callback: () => {
          this.adminFacade.removeSponsor(id).subscribe({
            next: () => this.toastStore.showToast('success', 'Sponsor Removed', 'Sponsor removed successfully'),
            error: (err: Error) => this.toastStore.showToast('error', 'Error', err.message)
          });
        }
      }
    });
  }
}
