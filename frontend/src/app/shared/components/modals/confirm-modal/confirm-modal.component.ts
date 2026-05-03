import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModalService } from '../../../services/modal.service';

export interface ConfirmModalData {
    message: string;
    confirmText?: string;
    cancelText?: string;
    danger?: boolean; // If true, confirm button is red instead of primary
    callback: () => void;
}

@Component({
    selector: 'app-confirm-modal',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './confirm-modal.component.html'
})
export class ConfirmModalComponent {
    modalService = inject(ModalService);
    data: ConfirmModalData = this.modalService.config().data as ConfirmModalData;

    onConfirm() {
        this.modalService.close();
        if (this.data.callback) {
            this.data.callback();
        }
    }

    onCancel() {
        this.modalService.close();
    }
}
