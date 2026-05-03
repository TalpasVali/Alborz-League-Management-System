import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminService } from '../../services/admin.service';
import { User, Role } from '../../../../core/models/league-entities.model';
import { ModalService } from '../../../../shared/services/modal.service';
import { DynamicFormModalComponent, DynamicFormField } from '../../../../shared/components/modals/dynamic-form-modal/dynamic-form-modal.component';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-users.component.html'
})
export class AdminUsersComponent implements OnInit {
  private adminService = inject(AdminService);
  private modalService = inject(ModalService);

  users = signal<User[]>([]);
  isLoading = signal(true);
  error = signal<string | null>(null);

  roleOptions = [
    { value: Role.ADMIN, label: 'Admin' },
    { value: Role.MANAGER, label: 'Manager' },
    { value: Role.PLAYER, label: 'Player' },
    { value: Role.SPECTATOR, label: 'Spectator' }
  ];

  teamsOptions = signal<{ value: number; label: string }[]>([]);

  ngOnInit() {
    this.loadUsers();
    this.loadTeams();
  }

  loadTeams() {
    this.adminService.getUsersTeamsOptions().subscribe({
      next: (teams) => {
        const options = teams.map(t => ({
          value: t.id,
          label: t.managerId ? `${t.name} (Already has a manager)` : t.name
        }));
        // Add an empty option to unassign
        options.unshift({ value: '' as any, label: '-- None --' });
        this.teamsOptions.set(options);
      },
      error: (err) => console.error('Failed to load teams', err)
    });
  }

  loadUsers() {
    this.isLoading.set(true);
    this.adminService.getUsers().subscribe({
      next: (users) => {
        this.users.set(users);
        this.isLoading.set(false);
      },
      error: (err) => {
        this.error.set(err.message);
        this.isLoading.set(false);
      }
    });
  }

  openCreateModal() {
    const fields: DynamicFormField[] = [
      { key: 'email', label: 'Email Address', type: 'text', required: true },
      { key: 'password', label: 'Password', type: 'text', required: true },
      { key: 'role', label: 'Role', type: 'select', options: this.roleOptions, required: true },
      { key: 'managedTeamId', label: 'Managed Team (Only applies to Managers)', type: 'select', options: this.teamsOptions(), required: false }
    ];

    this.modalService.open(DynamicFormModalComponent, {
      title: 'Add New User',
      data: {
        fields,
        confirmText: 'Create User',
        callback: (values: any) => {
          this.adminService.createUser(values).subscribe({
            next: () => {
              this.loadUsers();
              this.loadTeams();
            },
            error: (err) => console.error(err)
          });
        }
      }
    });
  }

  openEditModal(user: User) {
    const fields: DynamicFormField[] = [
      { key: 'email', label: 'Email Address', type: 'text', value: user.email, required: true },
      { key: 'password', label: 'Password (leave empty to keep current)', type: 'text', required: false },
      { key: 'role', label: 'Role', type: 'select', value: user.role, options: this.roleOptions, required: true },
      { key: 'managedTeamId', label: 'Managed Team (Only applies to Managers)', type: 'select', value: user.managedTeam?.id, options: this.teamsOptions(), required: false }
    ];

    this.modalService.open(DynamicFormModalComponent, {
      title: 'Edit User',
      data: {
        fields,
        confirmText: 'Save Changes',
        callback: (values: any) => {
          if (!values.password) {
            delete values.password;
          }
          this.adminService.updateUser(user.id, values).subscribe({
            next: () => {
              this.loadUsers();
              this.loadTeams();
            },
            error: (err) => console.error(err)
          });
        }
      }
    });
  }

  deleteUser(id: number) {
    if (confirm('Are you sure you want to delete this user?')) {
      this.adminService.deleteUser(id).subscribe({
        next: () => this.loadUsers(),
        error: (err) => console.error('Error deleting user:', err)
      });
    }
  }

  getRoleBadgeClass(role: Role): string {
    switch (role) {
      case Role.ADMIN: return 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400';
      case Role.MANAGER: return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400';
      case Role.PLAYER: return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400';
      default: return 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400';
    }
  }
}
