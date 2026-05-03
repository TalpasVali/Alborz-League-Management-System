import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminService } from '../../services/admin.service';
import { League, Season, Series } from '../../../../core/models/league-entities.model';
import { ModalService } from '../../../../shared/services/modal.service';
import { DynamicFormModalComponent, DynamicFormField } from '../../../../shared/components/modals/dynamic-form-modal/dynamic-form-modal.component';

@Component({
  selector: 'app-admin-competition',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-competition.component.html'
})
export class AdminCompetitionComponent implements OnInit {
  private adminService = inject(AdminService);
  private modalService = inject(ModalService);

  leagues = signal<League[]>([]);
  isLoading = signal(true);

  selectedLeagueId = signal<number | null>(null);
  selectedSeasonId = signal<number | null>(null);

  selectedLeague = computed(() => {
    const id = this.selectedLeagueId();
    return this.leagues().find(l => l.id === id) || null;
  });

  selectedSeason = computed(() => {
    const league = this.selectedLeague();
    const seasonId = this.selectedSeasonId();
    if (!league || !seasonId) return null;
    return league.seasons?.find(s => s.id === seasonId) || null;
  });

  seasons = computed(() => {
    const league = this.selectedLeague();
    return league?.seasons || [];
  });

  seriesList = computed(() => {
    const season = this.selectedSeason();
    return season?.series || [];
  });

  ngOnInit() {
    this.loadLeagues();
  }

  loadLeagues() {
    this.isLoading.set(true);
    this.adminService.getLeagues().subscribe({
      next: (leagues) => {
        this.leagues.set(leagues);
        this.isLoading.set(false);

        // Auto-select first league
        if (leagues.length > 0 && !this.selectedLeagueId()) {
          this.selectLeague(leagues[0].id);
        }
      },
      error: () => this.isLoading.set(false)
    });
  }

  selectLeague(id: number) {
    this.selectedLeagueId.set(id);
    this.selectedSeasonId.set(null);

    // Auto-select active season or first
    const league = this.leagues().find(l => l.id === id);
    if (league?.seasons?.length) {
      const active = league.seasons.find(s => s.isActive);
      this.selectedSeasonId.set(active?.id || league.seasons[0].id);
    }
  }

  selectSeason(id: number) {
    this.selectedSeasonId.set(id);
  }

  // --- League CRUD ---
  openCreateLeagueModal() {
    const fields: DynamicFormField[] = [
      { key: 'name', label: 'League Name', type: 'text', required: true },
      { key: 'description', label: 'Description', type: 'text', required: false }
    ];

    this.modalService.open(DynamicFormModalComponent, {
      title: 'Create League',
      data: {
        fields,
        confirmText: 'Create',
        callback: (values: any) => {
          this.adminService.createLeague(values).subscribe({
            next: () => this.loadLeagues(),
            error: (err: any) => console.error(err)
          });
        }
      }
    });
  }

  openEditLeagueModal(league: League) {
    const fields: DynamicFormField[] = [
      { key: 'name', label: 'League Name', type: 'text', value: league.name, required: true },
      { key: 'description', label: 'Description', type: 'text', value: league.description || '', required: false }
    ];

    this.modalService.open(DynamicFormModalComponent, {
      title: 'Edit League',
      data: {
        fields,
        confirmText: 'Save Changes',
        callback: (values: any) => {
          this.adminService.updateLeague(league.id, values).subscribe({
            next: () => this.loadLeagues(),
            error: (err: any) => console.error(err)
          });
        }
      }
    });
  }

  deleteLeague(league: League) {
    if (confirm(`Are you sure you want to delete "${league.name}"? This will delete all its seasons and series.`)) {
      this.adminService.deleteLeague(league.id).subscribe({
        next: () => {
          this.selectedLeagueId.set(null);
          this.selectedSeasonId.set(null);
          this.loadLeagues();
        },
        error: (err: any) => console.error(err)
      });
    }
  }

  // --- Season CRUD ---
  openCreateSeasonModal() {
    const leagueId = this.selectedLeagueId();
    if (!leagueId) return;

    const fields: DynamicFormField[] = [
      { key: 'name', label: 'Season Name (e.g. Season 2025-2026)', type: 'text', required: true },
      { key: 'maxSquadSize', label: 'Max Squad Size', type: 'number', value: 25, required: true }
    ];

    this.modalService.open(DynamicFormModalComponent, {
      title: 'Create Season',
      data: {
        fields,
        confirmText: 'Create',
        callback: (values: any) => {
          this.adminService.createSeason(leagueId, values).subscribe({
            next: () => this.loadLeagues(),
            error: (err: any) => console.error(err)
          });
        }
      }
    });
  }

  openEditSeasonModal(season: Season) {
    const leagueId = this.selectedLeagueId();
    if (!leagueId) return;

    const fields: DynamicFormField[] = [
      { key: 'name', label: 'Season Name', type: 'text', value: season.name, required: true },
      { key: 'maxSquadSize', label: 'Max Squad Size', type: 'number', value: season.maxSquadSize, required: true }
    ];

    this.modalService.open(DynamicFormModalComponent, {
      title: 'Edit Season',
      data: {
        fields,
        confirmText: 'Save Changes',
        callback: (values: any) => {
          this.adminService.updateSeason(leagueId, season.id, values).subscribe({
            next: () => this.loadLeagues(),
            error: (err: any) => console.error(err)
          });
        }
      }
    });
  }

  toggleSeasonActive(season: Season) {
    const leagueId = this.selectedLeagueId();
    if (!leagueId) return;

    this.adminService.updateSeason(leagueId, season.id, { isActive: !season.isActive }).subscribe({
      next: () => this.loadLeagues(),
      error: (err: any) => console.error(err)
    });
  }

  deleteSeason(season: Season) {
    const leagueId = this.selectedLeagueId();
    if (!leagueId) return;

    if (confirm(`Are you sure you want to delete season "${season.name}"?`)) {
      this.adminService.deleteSeason(leagueId, season.id).subscribe({
        next: () => {
          this.selectedSeasonId.set(null);
          this.loadLeagues();
        },
        error: (err: any) => console.error(err)
      });
    }
  }

  // --- Series CRUD ---
  openCreateSeriesModal() {
    const seasonId = this.selectedSeasonId();
    if (!seasonId) return;

    const fields: DynamicFormField[] = [
      { key: 'name', label: 'Series Name (e.g. Liga 1, Liga 2A)', type: 'text', required: true },
      { key: 'level', label: 'Tier Level (1 = top)', type: 'number', value: 1, required: true },
      { key: 'promotionCount', label: 'Promotion Slots', type: 'number', value: 0, required: false },
      { key: 'relegationCount', label: 'Relegation Slots', type: 'number', value: 0, required: false },
      { key: 'playoffCount', label: 'Playoff Slots', type: 'number', value: 0, required: false }
    ];

    this.modalService.open(DynamicFormModalComponent, {
      title: 'Create Series',
      data: {
        fields,
        confirmText: 'Create',
        callback: (values: any) => {
          this.adminService.createSeries(seasonId, values).subscribe({
            next: () => this.loadLeagues(),
            error: (err: any) => console.error(err)
          });
        }
      }
    });
  }

  openEditSeriesModal(series: Series) {
    const fields: DynamicFormField[] = [
      { key: 'name', label: 'Series Name', type: 'text', value: series.name, required: true },
      { key: 'level', label: 'Tier Level', type: 'number', value: series.level, required: true },
      { key: 'promotionCount', label: 'Promotion Slots', type: 'number', value: series.promotionCount, required: false },
      { key: 'relegationCount', label: 'Relegation Slots', type: 'number', value: series.relegationCount, required: false },
      { key: 'playoffCount', label: 'Playoff Slots', type: 'number', value: series.playoffCount, required: false }
    ];

    this.modalService.open(DynamicFormModalComponent, {
      title: 'Edit Series',
      data: {
        fields,
        confirmText: 'Save Changes',
        callback: (values: any) => {
          this.adminService.updateSeries(series.id, values).subscribe({
            next: () => this.loadLeagues(),
            error: (err: any) => console.error(err)
          });
        }
      }
    });
  }

  deleteSeries(series: Series) {
    if (confirm(`Are you sure you want to delete series "${series.name}"?`)) {
      this.adminService.deleteSeries(series.id).subscribe({
        next: () => this.loadLeagues(),
        error: (err: any) => console.error(err)
      });
    }
  }
}
