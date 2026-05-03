import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ManagerFacade } from '../../manager.facade';
import { TransferRequest, Player } from '../../../../core/models/league-entities.model';
import { ToastStore } from '../../../../core/store/toast.store';
import { ModalService } from '../../../../shared/services/modal.service';
import { DynamicFormModalComponent } from '../../../../shared/components/modals/dynamic-form-modal/dynamic-form-modal.component';
import { AdminService } from '../../../admin/services/admin.service';

@Component({
  selector: 'app-manager-transfers',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="p-8 max-w-6xl mx-auto">
      <header class="mb-10">
        <h2 class="text-4xl font-black text-slate-100 uppercase tracking-tighter mb-2">Transfer <span class="text-primary">Center</span></h2>
        <p class="text-slate-400 font-medium">Manage player movements, release players, and sign new talent.</p>
      </header>

      <!-- Tabs -->
      <div class="flex gap-4 mb-8 border-b border-primary/10 pb-4">
        <button (click)="activeTab.set('inbox')" 
                [class]="activeTab() === 'inbox' ? 'text-primary border-b-2 border-primary' : 'text-slate-500 hover:text-slate-300'"
                class="px-6 py-2 font-black uppercase tracking-widest text-xs transition-all">
          Incoming (Inbox)
        </button>
        <button (click)="activeTab.set('market')" 
                [class]="activeTab() === 'market' ? 'text-primary border-b-2 border-primary' : 'text-slate-500 hover:text-slate-300'"
                class="px-6 py-2 font-black uppercase tracking-widest text-xs transition-all">
          Market (Initiate)
        </button>
      </div>

      <!-- Content -->
      @if (activeTab() === 'inbox') {
        <div class="space-y-4">
          @for (req of vm().transfers; track req.id) {
            <div class="glass-panel p-6 rounded-2xl flex items-center justify-between border-l-4 border-primary">
              <div class="flex items-center gap-6">
                <div class="size-12 rounded-xl bg-primary/10 flex items-center justify-center">
                   <span class="material-symbols-outlined text-primary">person</span>
                </div>
                <div>
                  <div class="font-black text-lg text-white uppercase">{{ req.player?.firstName }} {{ req.player?.lastName }}</div>
                  <div class="text-xs text-slate-500 font-bold uppercase tracking-wider">Requested by: <span class="text-slate-300">{{ req.toTeam?.name }}</span></div>
                </div>
              </div>
              
              <div class="flex items-center gap-3">
                <button (click)="onRelease(req.id)" class="px-5 py-2 bg-green-500 text-slate-950 font-black text-[10px] rounded-lg uppercase tracking-widest hover:brightness-110 transition-all">
                  Release Player
                </button>
                <button (click)="onReject(req.id)" class="px-5 py-2 bg-slate-800 text-white font-black text-[10px] rounded-lg border border-slate-700 uppercase tracking-widest hover:bg-red-500/10 hover:text-red-500 hover:border-red-500/40 transition-all">
                  Reject
                </button>
              </div>
            </div>
          } @empty {
            <div class="py-20 text-center glass-panel rounded-2xl flex flex-col items-center opacity-40">
               <span class="material-symbols-outlined text-6xl mb-4">move_to_inbox</span>
               <p class="font-bold uppercase tracking-widest text-xs">Your inbox is empty</p>
            </div>
          }
        </div>
      } @else {
        <!-- Market Section -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
           <div class="glass-panel p-8 rounded-3xl border-primary/20 bg-primary/5">
              <h3 class="font-black text-white text-xl uppercase tracking-tighter mb-4">New Transfer Request</h3>
              <p class="text-slate-400 text-sm mb-8">Sign a player from another team by submitting a formal request.</p>
              
              <button (click)="openMarketModal()" 
                      class="w-full py-4 bg-primary text-slate-950 font-black uppercase tracking-widest rounded-2xl shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all">
                Submit Request
              </button>
           </div>
           
           <div class="glass-panel p-8 rounded-3xl opacity-50">
              <h3 class="font-black text-white text-xl uppercase tracking-tighter mb-4">Free Agents</h3>
              <p class="text-slate-400 text-sm mb-8">Service currently unavailable. Please contact League Admin for free agent signings.</p>
           </div>
        </div>
      }
    </div>
  `,
  styles: []
})
export class ManagerTransfersComponent implements OnInit {
  facade = inject(ManagerFacade);
  adminService = inject(AdminService);
  toastStore = inject(ToastStore);
  modalService = inject(ModalService);

  vm = this.facade.vm;
  activeTab = signal<'inbox' | 'market'>('inbox');

  ngOnInit() {
    this.facade.loadTransfers();
  }

  onRelease(requestId: number) {
    this.facade.releaseTransfer(requestId).subscribe({
      next: () => {
        this.toastStore.showToast('success', 'Player Released', 'The player is now waiting for league validation.');
        this.facade.loadTransfers();
      },
      error: (err) => this.toastStore.showToast('error', 'Error', err.message)
    });
  }

  onReject(requestId: number) {
    this.facade.rejectTransfer(requestId).subscribe({
      next: () => {
        this.toastStore.showToast('success', 'Request Rejected', 'The transfer request has been cancelled.');
        this.facade.loadTransfers();
      },
      error: (err) => this.toastStore.showToast('error', 'Error', err.message)
    });
  }

  openMarketModal() {
    this.modalService.open(DynamicFormModalComponent, {
      title: 'Initiate Transfer',
      subtitle: 'Official signing request protocol',
      data: {
        fields: [
          { key: 'playerId', label: 'Player ID', type: 'number', required: true },
          { key: 'toTeamId', label: 'Your Team ID (Confirmation)', type: 'number', required: true }
        ],
        callback: (v: any) => {
          this.facade.addPlayerTransfer({
            playerId: Number(v.playerId),
            toTeamId: Number(v.toTeamId)
          }).subscribe({
            next: () => this.toastStore.showToast('success', 'Requested', 'Request sent to player\'s current manager.'),
            error: (err) => this.toastStore.showToast('error', 'Failure', err.message)
          });
        }
      }
    });
  }
}
