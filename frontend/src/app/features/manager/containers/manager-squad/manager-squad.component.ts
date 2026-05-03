import { Component, inject, OnInit } from '@angular/core';
import { AvatarComponent } from '../../../../shared/components/avatar/avatar.component';
import { CommonModule } from '@angular/common';
import { ManagerFacade } from '../../manager.facade';
import { ModalService } from '../../../../shared/services/modal.service';
import { DynamicFormModalComponent } from '../../../../shared/components/modals/dynamic-form-modal/dynamic-form-modal.component';
import { ConfirmModalComponent } from '../../../../shared/components/modals/confirm-modal/confirm-modal.component';
import { ToastStore } from '../../../../core/store/toast.store';
import { Player } from '../../../../core/models/league-entities.model';

@Component({
  selector: 'app-manager-squad',
  standalone: true,
  imports: [CommonModule, AvatarComponent],
  templateUrl: './manager-squad.component.html'
})
export class ManagerSquadComponent implements OnInit {
  facade = inject(ManagerFacade);
  modalService = inject(ModalService);
  toastStore = inject(ToastStore);
  vm = this.facade.vm;

  ngOnInit() {
    this.facade.loadSquad();
  }

  openAddPlayerModal() {
    this.modalService.open(DynamicFormModalComponent, {
      title: 'Add New Player',
      data: {
        fields: [
          { key: 'firstName', label: 'First Name', type: 'text', required: true },
          { key: 'lastName', label: 'Last Name', type: 'text', required: true },
          { key: 'registrationNumber', label: 'Legitimation Series', type: 'text' },
          { key: 'jerseyNumber', label: 'Jersey Number', type: 'number' },
          { key: 'position', label: 'Position', type: 'text', required: true }
        ],
        callback: (data: any) => {
          this.facade.addPlayer(data)?.subscribe({
            next: () => {
              this.toastStore.showToast('success', 'Player Added', 'New player successfully registered!');
              this.facade.loadSquad();
            },
            error: (err) => this.toastStore.showToast('error', 'Error', err.message || 'Failed to add player')
          });
        }
      }
    });
  }

  editPlayer(player: Player) {
    this.modalService.open(DynamicFormModalComponent, {
      title: `Edit ${player.firstName} ${player.lastName}`,
      data: {
        fields: [
          { key: 'firstName', label: 'First Name', type: 'text', value: player.firstName, required: true },
          { key: 'lastName', label: 'Last Name', type: 'text', value: player.lastName, required: true },
          { key: 'registrationNumber', label: 'Legitimation Series', type: 'text', value: player.registrationNumber },
          { key: 'jerseyNumber', label: 'Jersey Number', type: 'number', value: player.jerseyNumber },
          { key: 'position', label: 'Position', type: 'text', value: player.position, required: true }
        ],
        callback: (data: any) => {
          this.facade.updatePlayer(player.id, data)?.subscribe({
            next: () => {
              this.toastStore.showToast('success', 'Player Updated', 'Player information updated successfully.');
              this.facade.loadSquad();
            },
            error: (err) => this.toastStore.showToast('error', 'Error', err.message || 'Failed to update player')
          });
        }
      }
    });
  }

  deletePlayer(playerId: number) {
    this.modalService.open(ConfirmModalComponent, {
      title: 'Remove Player',
      data: {
        message: 'Are you sure you want to remove this player from your squad?',
        confirmText: 'Remove',
        danger: true,
        callback: () => {
          this.facade.deletePlayer(playerId)?.subscribe({
            next: () => {
              this.toastStore.showToast('success', 'Player Removed', 'Player successfully removed from squad.');
              this.facade.loadSquad();
            },
            error: (err: any) => this.toastStore.showToast('error', 'Error', err.message || 'Failed to remove player')
          });
        }
      }
    });
  }
}
