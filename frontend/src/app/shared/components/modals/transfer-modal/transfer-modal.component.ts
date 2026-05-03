import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModalService } from '../../../services/modal.service';
import { TransferRequest } from '../../../../core/models/league-entities.model';
import { AvatarComponent } from '../../avatar/avatar.component';

@Component({
    selector: 'app-transfer-modal',
    standalone: true,
    imports: [CommonModule, AvatarComponent],
    templateUrl: './transfer-modal.component.html'
})
export class TransferModalComponent {
    modalService = inject(ModalService);
    request: any = this.modalService.config().data;

    onConfirm() {
        this.modalService.close();
        // Action handled by the facade/container that opened it, 
        // or we can pass a callback in config.data
        if (this.modalService.config().data?.callback) {
            this.modalService.config().data.callback('approve');
        }
    }

    onCancel() {
        this.modalService.close();
    }
}
