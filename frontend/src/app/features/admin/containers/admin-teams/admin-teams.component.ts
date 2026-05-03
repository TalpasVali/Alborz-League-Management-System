import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AvatarComponent } from '../../../../shared/components/avatar/avatar.component';
import { AdminFacade } from '../../facades/admin.facade';
import { ModalService } from '../../../../shared/services/modal.service';
import { ToastStore } from '../../../../core/store/toast.store';
import { AddTeamModalComponent } from '../../../../shared/components/modals/add-team-modal/add-team-modal.component';
import { Team } from '../../../../core/models/league-entities.model';

@Component({
  selector: 'app-admin-teams',
  standalone: true,
  imports: [AvatarComponent],
  templateUrl: './admin-teams.component.html',
})
export class AdminTeamsComponent implements OnInit {
  private adminFacade = inject(AdminFacade);
  private modalService = inject(ModalService);
  private toastStore = inject(ToastStore);
  private router = inject(Router);
  vm = this.adminFacade.vm;

  ngOnInit(): void {
    this.adminFacade.loadDashboardData();
  }

  addTeam() {
    this.modalService.open(AddTeamModalComponent, {
      title: 'Add Team',
      size: 'md',
      data: {
        series: this.vm().series, // array de Series
        callback: (data: any) => {
          this.adminFacade
            .createTeam(data.seriesId, {
              name: data.name,
              equipmentColor: data.equipmentColor,
              logoUrl: data.logoUrl,
            })
            .subscribe({
              next: () =>
                this.toastStore.showToast(
                  'success',
                  'Team Added',
                  'Team created successfully',
                ),
              error: (err) =>
                this.toastStore.showToast('error', 'Error', err.message),
            });
        },
      },
    });
  }

  teamDetails(team: Team) {
    this.router.navigate(['/admin/teams', team.id], {
      queryParams: { seriesId: team.seriesId },
    });
  }
}
