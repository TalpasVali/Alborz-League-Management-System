import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ModalService } from '../../../services/modal.service';
import { UploadService } from '../../../../core/services/upload.service';
import { Series } from '../../../../core/models/league-entities.model';

@Component({
  selector: 'app-add-team-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './add-team-modal.component.html',
})
export class AddTeamModalComponent {
  modalService = inject(ModalService);
  private fb = inject(FormBuilder);
  private uploadService = inject(UploadService);

  isSubmitting = false;
  series: Series[] = this.modalService.config().data?.series ?? [];
  selectedFile = signal<File | null>(null);
  previewUrl = signal<string | null>(null);

  teamForm = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    seriesId: [null as number | null, Validators.required],
    equipmentColor: [''],
  });

  onFileChange(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;
    this.selectedFile.set(file);
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => this.previewUrl.set(e.target?.result as string);
      reader.readAsDataURL(file);
    } else {
      this.previewUrl.set(null);
    }
  }

  onCancel() {
    this.modalService.close();
  }

  onSubmit() {
    if (this.teamForm.invalid) {
      this.teamForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    const file = this.selectedFile();

    const submit = (logoUrl: string | null) => {
      const data = { ...this.teamForm.value, logoUrl: logoUrl ?? '' };
      if (this.modalService.config().data?.callback) {
        this.modalService.config().data.callback(data);
      }
      this.modalService.close();
    };

    if (file) {
      this.uploadService.uploadImage(file).subscribe({
        next: (url) => submit(url),
        error: () => { this.isSubmitting = false; },
      });
    } else {
      submit(null);
    }
  }
}
