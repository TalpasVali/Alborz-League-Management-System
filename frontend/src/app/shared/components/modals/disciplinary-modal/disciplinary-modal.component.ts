import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModalService } from '../../../services/modal.service';
import { FormsModule } from '@angular/forms';
import { AvatarComponent } from '../../avatar/avatar.component';
import { AdminService } from '../../../../features/admin/services/admin.service';

@Component({
    selector: 'app-disciplinary-modal',
    standalone: true,
    imports: [CommonModule, FormsModule, AvatarComponent],
    templateUrl: './disciplinary-modal.component.html'
})
export class DisciplinaryModalComponent {
    modalService = inject(ModalService);
    adminService = inject(AdminService);
    
    player = this.modalService.config().data.player;

    suspensionDuration = 3;
    deductPoints = false;
    caseNotes = '';
    
    // Search state
    searchQuery = signal('');
    searchResults = signal<any[]>([]);
    isSearching = signal(false);

    onSearch() {
        if (this.searchQuery().length < 2) {
            this.searchResults.set([]);
            return;
        }
        this.isSearching.set(true);
        this.adminService.searchPlayers(this.searchQuery()).subscribe({
            next: (results) => {
                this.searchResults.set(results);
                this.isSearching.set(false);
            },
            error: () => this.isSearching.set(false)
        });
    }

    selectPlayer(p: any) {
        this.player = p;
        this.searchResults.set([]);
        this.searchQuery.set('');
    }

    onConfirm() {
        if (!this.player) return;
        this.modalService.close();
        if (this.modalService.config().data?.callback) {
            this.modalService.config().data.callback({
                playerId: this.player.id,
                matchesCount: this.suspensionDuration,
                deductPoints: this.deductPoints,
                reason: this.caseNotes
            });
        }
    }

    onCancel() {
        this.modalService.close();
    }
}
