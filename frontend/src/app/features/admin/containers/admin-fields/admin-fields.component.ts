import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminService } from '../../services/admin.service';
import { ModalService } from '../../../../shared/services/modal.service';
import { DynamicFormModalComponent, DynamicFormField } from '../../../../shared/components/modals/dynamic-form-modal/dynamic-form-modal.component';

@Component({
  selector: 'app-admin-fields',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-fields.component.html'
})
export class AdminFieldsComponent implements OnInit {
  private adminService = inject(AdminService);
  private modalService = inject(ModalService);

  fields = signal<any[]>([]);
  isLoading = signal(true);

  ngOnInit() {
    this.loadFields();
  }

  loadFields() {
    this.isLoading.set(true);
    this.adminService.getFields().subscribe({
      next: (fields) => {
        this.fields.set(fields);
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false)
    });
  }

  openCreateModal() {
    const fields: DynamicFormField[] = [
      { key: 'name', label: 'Field Name', type: 'text', required: true },
      { key: 'location', label: 'Location / Address', type: 'text', required: false }
    ];

    this.modalService.open(DynamicFormModalComponent, {
      title: 'Add New Field',
      data: {
        fields,
        confirmText: 'Create Field',
        callback: (values: any) => {
          this.adminService.createField(values).subscribe({
            next: () => this.loadFields(),
            error: (err: any) => console.error(err)
          });
        }
      }
    });
  }

  openEditModal(field: any) {
    const formFields: DynamicFormField[] = [
      { key: 'name', label: 'Field Name', type: 'text', value: field.name, required: true },
      { key: 'location', label: 'Location / Address', type: 'text', value: field.location || '', required: false }
    ];

    this.modalService.open(DynamicFormModalComponent, {
      title: 'Edit Field',
      data: {
        fields: formFields,
        confirmText: 'Save Changes',
        callback: (values: any) => {
          this.adminService.updateField(field.id, values).subscribe({
            next: () => this.loadFields(),
            error: (err: any) => console.error(err)
          });
        }
      }
    });
  }

  deleteField(id: number) {
    if (confirm('Are you sure you want to delete this field?')) {
      this.adminService.deleteField(id).subscribe({
        next: () => this.loadFields(),
        error: (err: any) => console.error(err)
      });
    }
  }
}
