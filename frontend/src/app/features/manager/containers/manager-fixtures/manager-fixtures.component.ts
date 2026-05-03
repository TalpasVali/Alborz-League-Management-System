import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { AuthStore } from '../../../../core/store/auth.store';
import { AdminService } from '../../../admin/services/admin.service';
import { ModalService } from '../../../../shared/services/modal.service';
import { MatchReportModalComponent } from '../../../../shared/components/modals/match-report-modal/match-report-modal.component';
import { Match, MatchStatus } from '../../../../core/models/league-entities.model';
import { ToastStore } from '../../../../core/store/toast.store';

@Component({
    selector: 'app-manager-fixtures',
    standalone: true,
    imports: [CommonModule, DatePipe],
    templateUrl: './manager-fixtures.component.html'
})
export class ManagerFixturesComponent implements OnInit {
    private authStore = inject(AuthStore);
    private adminService = inject(AdminService);
    private modalService = inject(ModalService);
    private toastStore = inject(ToastStore);

    fixtures = signal<Match[]>([]);
    isLoading = signal(true);
    managedTeam = computed(() => this.authStore.currentUser()?.managedTeam);

    ngOnInit(): void {
        this.loadFixtures();
    }

    loadFixtures(): void {
        const teamId = this.managedTeam()?.id;
        if (!teamId) return;

        this.isLoading.set(true);
        this.adminService.getMatches(undefined, undefined, teamId).subscribe({
            next: (data: Match[]) => {
                this.fixtures.set(data);
                this.isLoading.set(false);
            },
            error: (err: { message: string }) => {
                this.toastStore.showToast('error', 'Error', err.message || 'Failed to load fixtures');
                this.isLoading.set(false);
            }
        });
    }

    openReportModal(match: Match): void {
        this.modalService.open(MatchReportModalComponent, {
            title: 'Match Report',
            subtitle: `${match.homeTeam.name} vs ${match.awayTeam.name}`,
            size: 'md',
            data: {
                match,
                callback: (res: { success: boolean }) => {
                    if (res.success) {
                        this.loadFixtures();
                    }
                }
            }
        });
    }

    getStatusClass(status: MatchStatus): string {
        switch (status) {
            case MatchStatus.VALIDATED: return 'bg-green-500/20 text-green-500';
            case MatchStatus.PLAYED: return 'bg-yellow-500/20 text-yellow-500';
            case MatchStatus.LIVE: return 'bg-red-500/20 text-red-500 animate-pulse';
            default: return 'bg-slate-500/20 text-slate-400';
        }
    }
}
