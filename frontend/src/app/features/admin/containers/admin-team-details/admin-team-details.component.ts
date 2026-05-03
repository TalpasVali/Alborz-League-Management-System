import { Component, inject, OnInit, signal } from '@angular/core';
import { AvatarComponent } from '../../../../shared/components/avatar/avatar.component';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { AdminFacade } from '../../facades/admin.facade';
import { ModalService } from '../../../../shared/services/modal.service';
import { ToastStore } from '../../../../core/store/toast.store';
import { AddPlayerModalComponent } from '../../../../shared/components/modals/add-player-modal/add-player-modal.component';
import { Team, Player, PlayerCreateDto } from '../../../../core/models/league-entities.model';

@Component({
  selector: 'app-admin-team-details',
  standalone: true,
  imports: [CommonModule, RouterLink, AvatarComponent],
  templateUrl: './admin-team-details.component.html',
})
export class AdminTeamDetailsComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private http = inject(HttpClient);
  private adminFacade = inject(AdminFacade);
  private modalService = inject(ModalService);
  private toastStore = inject(ToastStore);

  private apiUrl = 'http://localhost:3000';

  team = signal<Team | null>(null);
  isLoading = signal(true);
  error = signal<string | null>(null);
  activeTab = signal<'squad' | 'matches' | 'transfers'>('squad');

  ngOnInit(): void {
    this.route.params.subscribe((params) => {
      const teamId = Number(params['id']);
      const seriesId = Number(this.route.snapshot.queryParams['seriesId']);
      if (teamId && seriesId) {
        this.loadTeam(seriesId, teamId);
      } else {
        this.error.set('Missing team or series ID.');
        this.isLoading.set(false);
      }
    });
  }

  private loadTeam(seriesId: number, teamId: number): void {
    this.isLoading.set(true);
    this.error.set(null);
    this.http
      .get<Team>(`${this.apiUrl}/series/${seriesId}/teams/${teamId}`)
      .subscribe({
        next: (team) => {
          this.team.set(team);
          this.isLoading.set(false);
        },
        error: (err) => {
          this.error.set(err.message || 'Failed to load team.');
          this.isLoading.set(false);
        },
      });
  }

  goBack(): void {
    this.router.navigate(['/admin/teams']);
  }

  setTab(tab: 'squad' | 'matches' | 'transfers'): void {
    this.activeTab.set(tab);
  }

  addPlayer(): void {
    const team = this.team();
    if (!team) return;

    this.modalService.open(AddPlayerModalComponent, {
      title: `Add Player — ${team.name}`,
      size: 'md',
      data: {
        callback: (data: PlayerCreateDto) => {
          this.http
            .post<Player>(`${this.apiUrl}/teams/${team.id}/players`, data)
            .subscribe({
              next: (player) => {
                this.toastStore.showToast('success', 'Player Added', `${player.firstName} ${player.lastName} added to squad.`);
                this.modalService.close();
                const seriesId = Number(this.route.snapshot.queryParams['seriesId']);
                this.loadTeam(seriesId, team.id);
              },
              error: (err) => {
                this.toastStore.showToast('error', 'Error', err.error?.message || err.message);
              },
            });
        },
      },
    });
  }

  getGoalDiff(team: Team): number {
    return (team.standing?.goalsFor ?? 0) - (team.standing?.goalsAgainst ?? 0);
  }

  winRate(team: Team): number {
    const played = team.standing?.played ?? 0;
    if (!played) return 0;
    return Math.round(((team.standing?.won ?? 0) / played) * 100);
  }

  suspendedCount(team: Team): number {
    return team.players?.filter((p) => p.isSuspended).length ?? 0;
  }

  transferStatusClass(status: string): string {
    if (status === 'APPROVED') return 'bg-green-500/10 text-green-400 border-green-500/20';
    if (status === 'REJECTED') return 'bg-red-500/10 text-red-400 border-red-500/20';
    return 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20';
  }
}
