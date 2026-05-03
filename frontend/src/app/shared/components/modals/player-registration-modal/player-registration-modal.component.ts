import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModalService } from '../../../services/modal.service';
import { FormsModule } from '@angular/forms';

@Component({
    selector: 'app-player-registration-modal',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './player-registration-modal.component.html'
})
export class PlayerRegistrationModalComponent {
    modalService = inject(ModalService);

    formData = {
        fullName: '',
        dateOfBirth: '',
        legitimationNumber: '',
        teamId: null
    };

    onConfirm() {
        this.modalService.close();
        if (this.modalService.config().data?.callback) {
            this.modalService.config().data.callback(this.formData);
        }
    }

    onCancel() {
        this.modalService.close();
    }
}
