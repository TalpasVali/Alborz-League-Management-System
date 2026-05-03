import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AvatarComponent } from '../../../../shared/components/avatar/avatar.component';
import { AdminService } from '../../services/admin.service';
import { ModalService } from '../../../../shared/services/modal.service';
import { ToastStore } from '../../../../core/store/toast.store';
import { DynamicFormModalComponent } from '../../../../shared/components/modals/dynamic-form-modal/dynamic-form-modal.component';
import { DisciplinaryModalComponent } from '../../../../shared/components/modals/disciplinary-modal/disciplinary-modal.component';

@Component({
  selector: 'app-admin-sanctions',
  standalone: true,
  imports: [CommonModule, AvatarComponent],
  templateUrl: './admin-sanctions.component.html',
  styleUrl: './admin-sanctions.component.scss'
})
export class AdminSanctionsComponent implements OnInit {
  private adminService = inject(AdminService);
  private modalService = inject(ModalService);
  private toastStore = inject(ToastStore);

  suspensions = signal<any[]>([]);
  isLoading = signal<boolean>(false);
  total = signal<number>(0);
  page = signal<number>(1);
  limit = 20;

  ngOnInit(): void {
    this.loadSuspensions();
  }

  loadSuspensions(pageNumber: number = 1): void {
    this.isLoading.set(true);
    this.page.set(pageNumber);
    this.adminService.getAllSuspensions({ page: pageNumber, limit: this.limit }).subscribe({
      next: (res) => {
        this.suspensions.set(res.data || []);
        this.total.set(res.total || 0);
        this.isLoading.set(false);
      },
      error: (err) => {
        this.toastStore.showToast('error', 'Error', 'Failed to load sanctions: ' + err.message);
        this.isLoading.set(false);
      }
    });
  }

  addSanction(): void {
    this.modalService.open(DisciplinaryModalComponent, {
      title: 'Add Sanction',
      size: 'md',
      data: {
        callback: (v: any) => {
          this.adminService.createSuspension(v).subscribe({
            next: () => {
              this.toastStore.showToast('success', 'Success', 'Sanction added successfully!');
              this.loadSuspensions(this.page());
            },
            error: (err) => this.toastStore.showToast('error', 'Error', err.message)
          });
        }
      }
    });
  }

  editSanction(suspension: any): void {
    this.modalService.open(DynamicFormModalComponent, {
      title: 'Edit Sanction',
      size: 'md',
      data: {
        fields: [
          { key: 'reason', label: 'Reason', type: 'text', value: suspension.reason, required: true },
          { key: 'matchesCount', label: 'Matches Count', type: 'number', value: suspension.matchesCount, required: true },
          { key: 'isServed', label: 'Is Served?', type: 'checkbox', value: suspension.isServed }
        ],
        callback: (v: Record<string, any>) => {
          const payload = {
            reason: v['reason'],
            matchesCount: Number(v['matchesCount']),
            isServed: v['isServed']
          };
          this.adminService.updateSuspension(suspension.id, payload).subscribe({
            next: () => {
              this.toastStore.showToast('success', 'Success', 'Sanction updated!');
              this.loadSuspensions(this.page());
            },
            error: (err) => this.toastStore.showToast('error', 'Error', err.message)
          });
        }
      }
    });
  }

  deleteSanction(id: number): void {
    this.modalService.open(DynamicFormModalComponent, {
      title: 'Delete Sanction',
      size: 'sm',
      data: {
        message: 'Are you sure you want to delete this sanction?',
        confirmText: 'Delete',
        fields: [],
        callback: () => {
          this.adminService.deleteSuspension(id).subscribe({
            next: () => {
              this.toastStore.showToast('success', 'Success', 'Sanction deleted!');
              this.loadSuspensions(this.page());
            },
            error: (err) => this.toastStore.showToast('error', 'Error', err.message)
          });
        }
      }
    });
  }
}
