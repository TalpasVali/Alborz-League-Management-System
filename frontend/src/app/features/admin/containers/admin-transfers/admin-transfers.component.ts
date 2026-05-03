import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminFacade } from '../../facades/admin.facade';
import { TransferRequestListComponent } from '../../../../shared/components/transfer-request-list/transfer-request-list.component';
import { ModalService } from '../../../../shared/services/modal.service';
import { TransferModalComponent } from '../../../../shared/components/modals/transfer-modal/transfer-modal.component';
import { TransferRequest } from '../../../../core/models/league-entities.model';
import { ConfirmModalComponent } from '../../../../shared/components/modals/confirm-modal/confirm-modal.component';

@Component({
  selector: 'app-admin-transfers',
  standalone: true,
  imports: [CommonModule, TransferRequestListComponent],
  template: `
    <div class="p-8 space-y-8">
      <div class="flex justify-between items-center">
        <div>
          <h2 class="text-3xl font-black tracking-tight dark:text-white uppercase">Player Transfers</h2>
          <p class="text-slate-500 dark:text-primary/60 font-black text-[10px] uppercase tracking-widest mt-1">Manage seasonal transfer requests and windows.</p>
        </div>
        <button class="px-6 py-3 bg-primary text-slate-900 font-black text-xs uppercase tracking-widest rounded-2xl hover:shadow-[0_0_30px_rgba(13,242,89,0.3)] transition-all flex items-center gap-2 group">
          <span class="material-symbols-outlined text-lg group-hover:rotate-180 transition-transform">event</span>
          Manage Windows
        </button>
      </div>

      <app-transfer-request-list 
        [requests]="vm().transferRequests" 
        [isLoading]="vm().isLoading"
        (approve)="openTransferModal($event)"
        (reject)="reject($event)">
      </app-transfer-request-list>
    </div>
  `,
  styles: []
})
export class AdminTransfersComponent implements OnInit {
  private adminFacade = inject(AdminFacade);
  private modalService = inject(ModalService);
  vm = this.adminFacade.vm;

  ngOnInit() {
    this.adminFacade.loadDashboardData();
  }

  openTransferModal(requestId: number) {
    const request = this.vm().transferRequests.find(r => r.id === requestId);
    if (!request) return;

    this.modalService.open(TransferModalComponent, {
      title: 'Review Transfer',
      subtitle: 'Official Market Transaction',
      size: 'md',
      data: {
        ...request,
        callback: (action: 'approve' | 'reject') => {
          if (action === 'approve') {
            this.adminFacade.approveTransfer(requestId).subscribe();
          }
        }
      }
    });
  }

  reject(id: number) {
    this.modalService.open(ConfirmModalComponent, {
      title: 'Reject Transfer',
      size: 'sm',
      data: {
        message: 'Are you sure you want to reject this transfer?',
        danger: true,
        confirmText: 'Reject',
        callback: () => {
          this.adminFacade.rejectTransfer(id).subscribe();
        }
      }
    });
  }
}
