import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { filter, Observable, take } from 'rxjs';
import { toObservable } from '@angular/core/rxjs-interop';
import { LeagueStore } from '../../../core/store/league.store';
import { MatchStore } from '../../../core/store/match.store';
import { TeamStore } from '../../../core/store/team.store';
import { AuthStore } from '../../../core/store/auth.store';
import {
  Match, League, Team, MatchCreateDto, MatchEventCreateDto,
  MovementPreview, SeasonTransitionDto, Series, Sponsor, Standing, TransferRequest, User
} from '../../../core/models/league-entities.model';

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private http = inject(HttpClient);
  private leagueStore = inject(LeagueStore);
  private matchStore = inject(MatchStore);
  private teamStore = inject(TeamStore);
  private authStore = inject(AuthStore);
  private apiUrl = 'http://localhost:3000';
  private authenticated$ = toObservable(this.authStore.isAuthenticated);

  constructor() { }

  loadDashboardData(): void {
    this.authenticated$.pipe(
      filter((authenticated: boolean) => authenticated),
      take(1)
    ).subscribe(() => {
      this.performDashboardDiscovery();
    });
  }

  private performDashboardDiscovery(): void {
    this.matchStore.setLoading();
    this.teamStore.setLoading();
    this.leagueStore.setLoading();

    this.getLeagues().subscribe({
      next: (leagues) => {
        this.leagueStore.setLeagues(leagues);

        let firstSeriesId: number | null = null;
        if (leagues.length > 0) {
          const firstLeague = leagues[0];
          const activeSeason = firstLeague.seasons?.find(s => s.isActive) || firstLeague.seasons?.[0];

          if (activeSeason?.series) {
            this.leagueStore.setSeries(activeSeason.series);
            firstSeriesId = activeSeason.series[0]?.id || null;
          }
        }

        if (firstSeriesId) {
          this.loadSeriesData(firstSeriesId);
        }
      },
      error: (err) => {
        this.leagueStore.setError(err.message);
      }
    });

    this.getActiveSuspensions().subscribe({
      next: (suspensions) => this.leagueStore.setActiveSuspensions(suspensions),
      error: (err) => console.error('Error fetching suspensions', err)
    });

    // Load static global data
    this.getSponsors().subscribe(sponsors => (this.leagueStore as any).setSponsors?.(sponsors));
    this.getPendingTransfers().subscribe(requests => (this.leagueStore as any).setTransferRequests?.(requests));
    this.getAdminNews().subscribe(news => (this.leagueStore as any).setNews?.(news));
  }

  loadSeriesData(seriesId: number): void {
    this.getTeams(seriesId).subscribe({
      next: (teams) => this.teamStore.setTeams(teams),
      error: (err) => this.teamStore.setError(err.message)
    });

    this.getMatches(undefined, seriesId).subscribe({
      next: (matches) => {
        this.matchStore.setMatches(matches);
        this.matchStore.setLiveMatches(matches.filter(m => m.status === 'LIVE'));
      },
      error: (err) => this.matchStore.setError(err.message)
    });

    this.getStandings(seriesId).subscribe({
      next: (standings) => this.leagueStore.updateSeriesStandings(seriesId, standings),
      error: (err) => console.error('Error fetching standings', err)
    });
  }

  // --- Competition Structure ---
  getLeagues(): Observable<League[]> {
    return this.http.get<League[]>(`${this.apiUrl}/leagues`);
  }

  createLeague(dto: any): Observable<League> {
    return this.http.post<League>(`${this.apiUrl}/leagues`, dto);
  }

  updateLeague(id: number, dto: any): Observable<League> {
    return this.http.patch<League>(`${this.apiUrl}/leagues/${id}`, dto);
  }

  deleteLeague(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/leagues/${id}`);
  }

  createSeason(leagueId: number, dto: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/leagues/${leagueId}/seasons`, dto);
  }

  updateSeason(leagueId: number, id: number, dto: any): Observable<any> {
    return this.http.patch(`${this.apiUrl}/leagues/${leagueId}/seasons/${id}`, dto);
  }

  deleteSeason(leagueId: number, id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/leagues/${leagueId}/seasons/${id}`);
  }

  createSeries(seasonId: number, dto: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/series/season/${seasonId}`, dto);
  }

  updateSeries(id: number, dto: any): Observable<any> {
    return this.http.patch(`${this.apiUrl}/series/${id}`, dto);
  }

  deleteSeries(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/series/${id}`);
  }

  // --- Teams ---

  getTeams(seriesId: number): Observable<Team[]> {
    return this.http.get<Team[]>(`${this.apiUrl}/series/${seriesId}/teams`);
  }

  getMatches(status?: string, seriesId?: number, teamId?: number): Observable<Match[]> {
    let params = new HttpParams();
    if (status) params = params.set('status', status);
    if (seriesId) params = params.set('seriesId', seriesId.toString());
    if (teamId) params = params.set('teamId', teamId.toString());

    return this.http.get<Match[]>(`${this.apiUrl}/matches`, { params });
  }

  getStandings(seriesId: number): Observable<Standing[]> {
    return this.http.get<Standing[]>(`${this.apiUrl}/standings/${seriesId}`);
  }

  recalculateStandings(seriesId: number): Observable<Standing[]> {
    return this.http.post<Standing[]>(`${this.apiUrl}/standings/${seriesId}/recalculate`, {});
  }

  createMatchEvent(dto: MatchEventCreateDto): Observable<any> {
    return this.http.post(`${this.apiUrl}/match-events`, dto);
  }

  updateMatchStatus(id: number, status: string): Observable<any> {
    return this.http.patch(`${this.apiUrl}/matches/${id}/status`, { status });
  }

  generateMatches(seriesId: number, startDate: string, blackoutDates: string[] = [], mode?: string, startHour?: number, alternateStartHour?: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/matches/generate`, { seriesId, startDate, blackoutDates, mode, startHour, alternateStartHour });
  }

  createMatch(dto: MatchCreateDto): Observable<Match> {
    return this.http.post<Match>(`${this.apiUrl}/matches`, dto);
  }

  updateMatch(id: number, dto: any): Observable<Match> {
    return this.http.patch<Match>(`${this.apiUrl}/matches/${id}`, dto);
  }

  deleteMatch(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/matches/${id}`);
  }

  getTransitionPreview(seasonId: number): Observable<MovementPreview[]> {
    return this.http.get<MovementPreview[]>(`${this.apiUrl}/leagues/season/${seasonId}/preview`);
  }

  executeTransition(seasonId: number, dto: SeasonTransitionDto): Observable<{ nextSeasonId: number }> {
    return this.http.post<{ nextSeasonId: number }>(`${this.apiUrl}/leagues/season/${seasonId}/transition`, dto);
  }




  getActiveSuspensions(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/disciplinary/active`);
  }

  getAllSuspensions(params?: any): Observable<any> {
    let httpParams = new HttpParams();
    if (params) {
        Object.keys(params).forEach(key => {
            if (params[key] !== undefined && params[key] !== null) {
                httpParams = httpParams.set(key, params[key]);
            }
        });
    }
    return this.http.get<any>(`${this.apiUrl}/disciplinary`, { params: httpParams });
  }

  createSuspension(dto: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/disciplinary`, dto);
  }

  updateSuspension(id: number, dto: any): Observable<any> {
    return this.http.patch<any>(`${this.apiUrl}/disciplinary/${id}`, dto);
  }

  deleteSuspension(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/disciplinary/${id}`);
  }

  // --- Sponsors ---
  getSponsors(): Observable<Sponsor[]> {
    return this.http.get<Sponsor[]>(`${this.apiUrl}/sponsors`);
  }

  createSponsor(dto: any): Observable<Sponsor> {
    return this.http.post<Sponsor>(`${this.apiUrl}/sponsors`, dto);
  }

  removeSponsor(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/sponsors/${id}`);
  }

  // --- Transfers ---
  getPendingTransfers(): Observable<TransferRequest[]> {
    return this.http.get<TransferRequest[]>(`${this.apiUrl}/transfers/admin-pending`);
  }

  approveTransfer(requestId: number): Observable<any> {
    return this.http.patch(`${this.apiUrl}/transfers/${requestId}/finalize`, {});
  }

  rejectTransfer(requestId: number): Observable<any> {
    return this.http.patch(`${this.apiUrl}/transfers/${requestId}/reject`, {});
  }

  // --- News ---
  getAdminNews(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/news/admin`);
  }

  createNews(dto: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/news`, dto);
  }

  updateNews(id: number, dto: any): Observable<any> {
    return this.http.patch(`${this.apiUrl}/news/${id}`, dto);
  }

  deleteNews(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/news/${id}`);
  }

  // --- Players (Global) ---
  searchPlayers(query: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/global/players/search`, {
      params: new HttpParams().set('q', query)
    });
  }

  // --- Users ---
  getUsers(): Observable<User[]> {
    return this.http.get<User[]>(`${this.apiUrl}/users`);
  }

  getUsersTeamsOptions(): Observable<{ id: number; name: string; managerId: number | null }[]> {
    return this.http.get<{ id: number; name: string; managerId: number | null }[]>(`${this.apiUrl}/users/teams`);
  }

  createUser(dto: any): Observable<User> {
    return this.http.post<User>(`${this.apiUrl}/users`, dto);
  }

  updateUser(id: number, dto: any): Observable<User> {
    return this.http.patch<User>(`${this.apiUrl}/users/${id}`, dto);
  }

  deleteUser(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/users/${id}`);
  }

  // --- Fields ---
  getFields(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/fields`);
  }

  createField(dto: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/fields`, dto);
  }

  updateField(id: number, dto: any): Observable<any> {
    return this.http.patch(`${this.apiUrl}/fields/${id}`, dto);
  }

  deleteField(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/fields/${id}`);
  }
}
