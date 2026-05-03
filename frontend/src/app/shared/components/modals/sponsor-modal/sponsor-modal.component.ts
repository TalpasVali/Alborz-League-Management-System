import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModalService } from '../../../services/modal.service';
import { FormsModule } from '@angular/forms';
import { Sponsor } from '../../../../core/models/league-entities.model';
import { ToastStore } from '../../../../core/store/toast.store';

@Component({
    selector: 'app-sponsor-modal',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './sponsor-modal.component.html'
})
export class SponsorModalComponent {
    modalService = inject(ModalService);
    toastStore = inject(ToastStore);
    isEdit = !!this.modalService.config().data.sponsor;
    sponsorData: Partial<Sponsor> = this.modalService.config().data.sponsor || {
        name: '',
        logoUrl: '',
        website: '',
        isActive: true
    };

    onConfirm() {
        if (!this.sponsorData.name || !this.sponsorData.logoUrl) {
            this.toastStore.showToast('warning', 'Missing Details', 'Please fill in name and logo URL');
            return;
        }
        this.modalService.close();
        if (this.modalService.config().data?.callback) {
            this.modalService.config().data.callback(this.sponsorData);
        }
    }

    onCancel() {
        this.modalService.close();
    }
}
