import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ModalService } from '../../../services/modal.service';
import { CustomSelectComponent } from '../../custom-select/custom-select.component';
import { UploadService } from '../../../../core/services/upload.service';
import { firstValueFrom } from 'rxjs';

export interface DynamicFormField {
  key: string;
  label: string;
  type: 'text' | 'number' | 'date' | 'select' | 'textarea' | 'checkbox' | 'image-upload';
  value?: any;
  required?: boolean;
  rows?: number;
  options?: { label: string; value: any }[];
}

export interface DynamicFormModalData {
  title?: string;
  subtitle?: string;
  message?: string;
  fields: DynamicFormField[];
  confirmText?: string;
  cancelText?: string;
  callback: (values: Record<string, any>) => void;
}

@Component({
  selector: 'app-dynamic-form-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, CustomSelectComponent],
  templateUrl: './dynamic-form-modal.component.html',
})
export class DynamicFormModalComponent {
  modalService = inject(ModalService);
  private uploadService = inject(UploadService);

  data: DynamicFormModalData = this.modalService.config()
    .data as DynamicFormModalData;

  // Create a local copy of values
  formValues: Record<string, any> = {};
  isUploading: Record<string, boolean> = {};

  constructor() {
    this.data.fields.forEach((f) => {
      if (f.type === 'checkbox') {
        this.formValues[f.key] = f.value ?? false;
      } else if (f.type === 'number') {
        this.formValues[f.key] = f.value ?? 0;
      } else {
        this.formValues[f.key] = f.value ?? '';
      }
    });
  }

  onFileSelected(event: any, fieldKey: string) {
    const file = event.target.files[0] as File;
    if (file) {
      this.isUploading[fieldKey] = true;
      this.uploadService.uploadImage(file).subscribe({
        next: (url: string) => {
          this.formValues[fieldKey] = url;
          this.isUploading[fieldKey] = false;
        },
        error: (err: any) => {
          console.error('Upload failed', err);
          this.isUploading[fieldKey] = false;
        }
      });
    }
  }

  onConfirm() {
    // Basic validation: check if all required fields have values
    for (const field of this.data.fields) {
      const value = this.formValues[field.key];
      if (field.required && (value === undefined || value === null || value === '')) {
        return;
      }
    }

    this.modalService.close();
    if (this.data.callback) {
      this.data.callback(this.formValues);
    }
  }

  onCancel() {
    this.modalService.close();
  }
}
