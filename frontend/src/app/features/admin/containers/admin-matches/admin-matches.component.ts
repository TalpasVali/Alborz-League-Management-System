import { Component, inject, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { AdminFacade } from '../../facades/admin.facade';
import { ModalService } from '../../../../shared/services/modal.service';
import { AdminGenerateMatchesModalComponent } from '../../../../shared/components/modals/admin-generate-matches-modal/admin-generate-matches-modal.component';
import { DynamicFormModalComponent } from '../../../../shared/components/modals/dynamic-form-modal/dynamic-form-modal.component';
import { ConfirmModalComponent } from '../../../../shared/components/modals/confirm-modal/confirm-modal.component';
import { MatchReportModalComponent } from '../../../../shared/components/modals/match-report-modal/match-report-modal.component';
import { ToastStore } from '../../../../core/store/toast.store';

@Component({
  selector: 'app-admin-matches',
  standalone: true,
  imports: [CommonModule, DatePipe, MatchReportModalComponent],
  templateUrl: './admin-matches.component.html',
})
export class AdminMatchesComponent implements OnInit {
  private adminFacade = inject(AdminFacade);
  private modalService = inject(ModalService);
  private toastStore = inject(ToastStore);
  vm = this.adminFacade.vm;

  ngOnInit(): void {
    this.adminFacade.loadDashboardData();
  }

  openNewMatchDialog(): void {
    // For individual match creation, we keep the existing logic or placeholder
  }

  onGenerateFixtures(): void {
    this.modalService.open(AdminGenerateMatchesModalComponent, {
      title: 'Generate Calendar',
      subtitle: 'Competition Scheduling Engine',
      size: 'md',
      data: {
        callback: (data: { seriesId: number; startDate: string; blackoutDates: string[]; mode?: string; startHour?: number; alternateStartHour?: number }) => {
          this.adminFacade
            .generateMatches(data.seriesId, data.startDate, data.blackoutDates, data.mode, data.startHour, data.alternateStartHour)
            .subscribe({
              next: () => {
                this.toastStore.showToast(
                  'success',
                  'Success',
                  'Matches generated successfully!',
                );
                this.adminFacade.selectSeries(data.seriesId);
              },
              error: (err) =>
                this.toastStore.showToast('error', 'Error', err.message),
            });
        },
      },
    });
  }

  selectGroup(level: number): void {
    this.adminFacade.selectSeriesGroup(level);
  }

  selectSeries(id: number): void {
    this.adminFacade.selectSeries(id);
  }

  selectRound(round: number | null): void {
    this.adminFacade.selectRound(round);
  }

  editMatch(match: any): void {
    const defaultDate = match.matchDate
      ? new Date(match.matchDate).toISOString().split('T')[0]
      : '';
    const defaultTime = match.matchDate
      ? new Date(match.matchDate).toISOString().split('T')[1].substring(0, 5)
      : '';

    this.modalService.open(DynamicFormModalComponent, {
      title: 'Edit Match Schedule',
      subtitle: `${match.homeTeam.name} vs ${match.awayTeam.name}`,
      titleColor: 'white',
      size: 'md',
      data: {
        fields: [
          {
            key: 'matchDate',
            label: 'Date',
            type: 'date',
            value: defaultDate,
            required: true,
          },
          {
            key: 'matchTime',
            label: 'Time (HH:mm)',
            type: 'text',
            value: defaultTime,
            required: true,
          },
          {
            key: 'fieldId',
            label: 'Teren',
            type: 'select',
            value: match.fieldId,
            required: true,
            options: this.adminFacade.vm().fields.map((f) => ({
              label: f.name,
              value: f.id,
            })),
          },
        ],
        callback: (v: Record<string, any>) => {
          const [year, month, day] = v['matchDate'].split('-');
          const [hour, min] = v['matchTime'].split(':');
          const date = new Date(
            Number(year),
            Number(month) - 1,
            Number(day),
            Number(hour),
            Number(min),
          );

          this.adminFacade
            .updateMatch(match.id, {
              matchDate: date,
              fieldId: Number(v['fieldId']),
            })
            .subscribe({
              next: () =>
                this.toastStore.showToast(
                  'success',
                  'Match Updated',
                  'Schedule updated successfully',
                ),
              error: (err) =>
                this.toastStore.showToast('error', 'Error', err.message),
            });
        },
      },
    });
  }

  deleteMatch(matchId: number): void {
    this.modalService.open(ConfirmModalComponent, {
      title: 'Delete Match',
      size: 'sm',
      data: {
        message:
          'Are you sure you want to delete this match? This cannot be undone.',
        confirmText: 'Delete',
        danger: true,
        callback: () => {
          this.adminFacade.deleteMatch(matchId).subscribe({
            next: () =>
              this.toastStore.showToast(
                'success',
                'Match Deleted',
                'Match removed from schedule',
              ),
            error: (err) =>
              this.toastStore.showToast('error', 'Error', err.message),
          });
        },
      },
    });
  }

  reportMatch(match: any): void {
    this.modalService.open(MatchReportModalComponent, {
      title: 'Official Match Report',
      titleColor: 'white',
      subtitle: `${match.homeTeam.name} vs ${match.awayTeam.name}`,
      size: 'lg',
      data: {
        match,
        callback: (res: { success: boolean }) => {
          if (res.success) {
            this.adminFacade.loadDashboardData();
          }
        },
      },
    });
  }

  validateMatch(matchId: number): void {
    this.modalService.open(ConfirmModalComponent, {
      title: 'Validate Result',
      subtitle: 'This will lock the result and update standings.',
      size: 'sm',
      data: {
        message: 'Are you sure you want to validate this match result?',
        confirmText: 'Validate',
        callback: () => {
          this.adminFacade.updateMatchStatus(matchId, 'VALIDATED').subscribe({
            next: () => {
              this.toastStore.showToast(
                'success',
                'Validated',
                'Result locked and standings updated',
              );
              this.adminFacade.loadDashboardData();
            },
            error: (err) =>
              this.toastStore.showToast('error', 'Error', err.message),
          });
        },
      },
    });
  }
}
