import { Injectable, inject, computed, signal } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { LeagueStore } from '../../../core/store/league.store';
import { MatchStore } from '../../../core/store/match.store';
import { TeamStore } from '../../../core/store/team.store';
import { AdminService } from '../services/admin.service';
import { FieldService } from '../../../core/services/field.service';
import { TeamService } from '../../../core/services/team.service';
import {
  MatchCreateDto,
  MatchEventCreateDto,
  SeasonTransitionDto,
  Series,
  Match,
  TeamCreateDto,
} from '../../../core/models/league-entities.model';
import { tap } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AdminFacade {
  private leagueStore = inject(LeagueStore);
  private matchStore = inject(MatchStore);
  private teamStore = inject(TeamStore);
  private adminService = inject(AdminService);
  private fieldService = inject(FieldService);
  private teamService = inject(TeamService);

  // UI State for Filtering
  private _selectedSeriesId = signal<number | null>(null);
  private _selectedSeriesGroupId = signal<number | null>(null);
  private _selectedRound = signal<number | null>(null);

  // Derived counts/defaults to avoid signal writes in computed
  private readonly _activeGroupId = computed(() => {
    const selected = this._selectedSeriesGroupId();
    if (selected !== null) return selected;
    const series = this.leagueStore.data.series();
    if (series.length === 0) return null;
    return Math.min(...series.map((s) => s.level));
  });

  private readonly _activeSeriesId = computed(() => {
    const selected = this._selectedSeriesId();
    if (selected !== null) return selected;
    const groupId = this._activeGroupId();
    const seriesInGroup = this.leagueStore.data
      .series()
      .filter((s) => s.level === groupId);
    return seriesInGroup.length > 0 ? seriesInGroup[0].id : null;
  });

  readonly vm = computed(() => {
    const allMatches = this.matchStore.filteredMatches();
    const series = this.leagueStore.data.series();
    const groupId = this._activeGroupId();
    const seriesId = this._activeSeriesId();

    // Group series by level
    const levels = [...new Set(series.map((s) => s.level))].sort(
      (a, b) => a - b,
    );
    const seriesGroups = levels.map((level) => ({
      level,
      name: `Level ${level}`,
      series: series.filter((s) => s.level === level),
    }));

    const currentSeriesInGroup = series.filter((s) => s.level === groupId);

    const selectedRound = this._selectedRound();

    // Filter and Group Matches
    const filteredBySeries = allMatches.filter(
      (m) => !seriesId || m.seriesId === seriesId,
    );

    const groupedMatches: Record<number, Match[]> = {};
    const rounds: number[] = [];

    filteredBySeries.forEach((m) => {
      if (!groupedMatches[m.round]) {
        groupedMatches[m.round] = [];
        rounds.push(m.round);
      }
      groupedMatches[m.round].push(m);
    });

    rounds.sort((a, b) => a - b);

    // Further filter by selected round for display if needed
    // (Actually the UI shows ALL rounds with the grouping, BUT if we want a 'Filter' behavior we can do it)
    // Let's implement it so if selectedRound is set, rounds only contains that one.
    const activeRounds = selectedRound
      ? rounds.filter((r) => r === selectedRound)
      : rounds;

    return {
      leagues: this.leagueStore.data.leagues(),
      seasons: this.leagueStore.data.seasons(),
      series: currentSeriesInGroup,
      seriesGroups,
      selectedSeriesId: seriesId,
      selectedSeriesGroupId: groupId,
      selectedRound,
      groupedMatches,
      rounds: activeRounds,
      allRounds: rounds,
      activeSuspensions: this.leagueStore.data.activeSuspensions(),
      transferRequests: this.leagueStore.data.transferRequests(),
      news: this.leagueStore.data.news(),
      sponsors: this.leagueStore.data.sponsors(),
      matches: filteredBySeries,
      liveMatches: this.matchStore.data.liveMatches(),
      fields: this.matchStore.data.fields(),
      teams: this.teamStore.data.teams(),
      players: this.teamStore.data.players(),
      isLoading:
        this.leagueStore.status() === 'loading' ||
        this.matchStore.status() === 'loading' ||
        this.teamStore.status() === 'loading',
      error:
        this.leagueStore.error() ||
        this.matchStore.error() ||
        this.teamStore.error(),
      status: this.leagueStore.status(),
    };
  });

  readonly vm$ = toObservable(this.vm);

  // Methods
  selectSeriesGroup(level: number) {
    this._selectedSeriesGroupId.set(level);
    this._selectedSeriesId.set(null);

    // Find first series in new group and load its data
    const firstSeriesInGroup = this.leagueStore.data
      .series()
      .find((s) => s.level === level);
    if (firstSeriesInGroup) {
      this.selectSeries(firstSeriesInGroup.id);
    }
  }

  selectSeries(id: number) {
    this._selectedSeriesId.set(id);
    this._selectedRound.set(null); // Reset round filter when changing series
    this.adminService.loadSeriesData(id);
  }

  selectRound(round: number | null) {
    this._selectedRound.set(round);
  }

  updateSearch(term: string) {
    this.matchStore.updateSearchTerm(term);
  }

  loadDashboardData() {
    this.adminService.loadDashboardData();
    this.fieldService.loadFields();
    const currentId = this._activeSeriesId();
    if (currentId) {
      this.adminService.loadSeriesData(currentId);
    }
  }

  generateMatches(seriesId: number, startDate: string, blackoutDates: string[] = [], mode?: string, startHour?: number, alternateStartHour?: number) {
    return this.adminService.generateMatches(seriesId, startDate, blackoutDates, mode, startHour, alternateStartHour);
  }

  updateMatchStatus(id: number, status: string) {
    return this.adminService.updateMatchStatus(id, status);
  }

  createMatchEvent(dto: MatchEventCreateDto) {
    return this.adminService.createMatchEvent(dto);
  }

  recalculateStandings(seriesId: number) {
    return this.adminService.recalculateStandings(seriesId).pipe(
      tap((standings) => this.leagueStore.updateSeriesStandings(seriesId, standings))
    );
  }

  createMatch(dto: MatchCreateDto) {
    return this.adminService.createMatch(dto);
  }

  updateMatch(id: number, dto: any) {
    return this.adminService
      .updateMatch(id, dto)
      .pipe(tap(() => this.loadDashboardData()));
  }

  deleteMatch(id: number) {
    return this.adminService
      .deleteMatch(id)
      .pipe(tap(() => this.loadDashboardData()));
  }

  getTransitionPreview(seasonId: number) {
    return this.adminService.getTransitionPreview(seasonId);
  }

  executeTransition(seasonId: number, dto: SeasonTransitionDto) {
    return this.adminService.executeTransition(seasonId, dto);
  }

  updateSeriesConfiguration(seriesId: number, config: Partial<Series>) {
    return this.adminService
      .updateSeries(seriesId, config)
      .pipe(
        tap((updatedSeries) =>
          this.leagueStore.updateSeriesConfig(updatedSeries),
        ),
      );
  }

  createTeam(seriesId: number, dto: TeamCreateDto) {
    return this.teamService
      .createTeam(seriesId, dto)
      .pipe(tap(() => this.loadDashboardData()));
  }

  updateSeason(leagueId: number, id: number, config: any) {
    return this.adminService
      .updateSeason(leagueId, id, config)
      .pipe(tap(() => this.loadDashboardData()));
  }

  approveTransfer(id: number) {
    return this.adminService
      .approveTransfer(id)
      .pipe(tap(() => this.loadDashboardData()));
  }

  rejectTransfer(id: number) {
    return this.adminService
      .rejectTransfer(id)
      .pipe(tap(() => this.loadDashboardData()));
  }

  createSponsor(dto: any) {
    return this.adminService
      .createSponsor(dto)
      .pipe(tap(() => this.loadDashboardData()));
  }

  removeSponsor(id: number) {
    return this.adminService
      .removeSponsor(id)
      .pipe(tap(() => this.loadDashboardData()));
  }

  // --- News ---
  createNews(dto: any) {
    return this.adminService
      .createNews(dto)
      .pipe(tap(() => this.loadDashboardData()));
  }

  updateNews(id: number, dto: any) {
    return this.adminService
      .updateNews(id, dto)
      .pipe(tap(() => this.loadDashboardData()));
  }

  deleteNews(id: number) {
    return this.adminService
      .deleteNews(id)
      .pipe(tap(() => this.loadDashboardData()));
  }
}
