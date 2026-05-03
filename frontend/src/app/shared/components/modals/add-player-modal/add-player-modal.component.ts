import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ModalService } from '../../../services/modal.service';

@Component({
  selector: 'app-add-player-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './add-player-modal.component.html'
})
export class AddPlayerModalComponent {
  modalService = inject(ModalService);
  private fb = inject(FormBuilder);

  isSubmitting = false;

  playerForm = this.fb.group({
    firstName: ['', [Validators.required, Validators.minLength(2)]],
    lastName: ['', [Validators.required, Validators.minLength(2)]],
    registrationNumber: [''],
    jerseyNumber: [null as number | null, [Validators.min(1), Validators.max(99)]],
    position: ['', Validators.required],
  });

  onCancel() {
    this.modalService.close();
  }

  onSubmit() {
    if (this.playerForm.valid) {
      this.isSubmitting = true;
      const data = this.playerForm.value;

      // Pass the data back to the component that opened the modal via the callback
      if (this.modalService.config().data?.callback) {
        this.modalService.config().data.callback(data);
      }
    } else {
      this.playerForm.markAllAsTouched();
    }
  }
}
