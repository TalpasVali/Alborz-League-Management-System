import { signalStore, withState, withMethods, patchState, withComputed } from '@ngrx/signals';
import { withDevtools } from '@angular-architects/ngrx-toolkit';
import { inject, computed } from '@angular/core';
import { Match, Standing, Suspension, StoreStatus, Player, Team } from '../../../core/models/league-entities.model';
import { FanService } from '../services/fan.service';

export interface SeriesGroup {
    level: number;
    name: string;
    series: any[];
}

export interface FanState {
    liveMatches: Match[];
    upcomingMatches: Match[];
    recentMatches: Match[];
    standings: Standing[];
    suspensions: Suspension[];
    seriesGroups: SeriesGroup[];
    selectedSeriesGroupId: number | null;
    series: any[];
    selectedSeriesId: number | null;
    selectedPlayer: Player | null;
    news: any[];
    selectedNews: any | null;
    selectedTeam: Team | null;
    status: StoreStatus;
    suspensionsStatus: StoreStatus;
    playerStatus: StoreStatus;
    teamStatus: StoreStatus;
    newsStatus: StoreStatus;
    newsDetailStatus: StoreStatus;
    error: string | null;
}

const initialState: FanState = {
    liveMatches: [],
    upcomingMatches: [],
    recentMatches: [],
    standings: [],
    suspensions: [],
    seriesGroups: [],
    selectedSeriesGroupId: null,
    series: [],
    selectedSeriesId: null,
    selectedPlayer: null,
    selectedTeam: null,
    news: [],
    selectedNews: null,
    status: 'idle',
    suspensionsStatus: 'idle',
    playerStatus: 'idle',
    teamStatus: 'idle',
    newsStatus: 'idle',
    newsDetailStatus: 'idle',
    error: null,
};

export const FanStore = signalStore(
    { providedIn: 'root' },
    withState(initialState),
    withDevtools('FanStore'),
    withComputed((store) => ({
        hasLiveMatches: computed(() => store.liveMatches().length > 0),
        topStandings: computed(() => store.standings().slice(0, 5)),
        filteredSuspensions: computed(() => {
            const seriesId = store.selectedSeriesId();
            const allSuspensions = store.suspensions();
            if (!seriesId) return allSuspensions;
            return allSuspensions.filter(s => s.player?.team?.seriesId === seriesId);
        })
    })),
    withMethods((store, fanService = inject(FanService)) => ({
        loadSeries() {
            fanService.getLeagues().subscribe({
                next: (leagues) => {
                    const firstLeague = leagues[0];
                    if (firstLeague && firstLeague.seasons && firstLeague.seasons.length > 0) {
                        const currentSeason = firstLeague.seasons[0];
                        if (currentSeason.series) {
                            const allSeries = currentSeason.series;

                            // Group series by level
                            const groupMap = new Map<number, any[]>();
                            allSeries.forEach((s: any) => {
                                const lvl = s.level || 1;
                                if (!groupMap.has(lvl)) {
                                    groupMap.set(lvl, []);
                                }
                                groupMap.get(lvl)!.push(s);
                            });

                            const groups: SeriesGroup[] = Array.from(groupMap.entries())
                                .map(([level, seriesList]) => ({
                                    level,
                                    name: `Liga ${level}`,
                                    series: seriesList
                                }))
                                .sort((a, b) => a.level - b.level);

                            const selectedGroup = groups.length > 0 ? groups[0] : null;
                            const defaultSeriesList = selectedGroup ? selectedGroup.series : [];
                            const defaultSeriesId = defaultSeriesList.length > 0 ? defaultSeriesList[0].id : null;

                            patchState(store, {
                                seriesGroups: groups,
                                selectedSeriesGroupId: selectedGroup?.level || null,
                                series: defaultSeriesList,
                                selectedSeriesId: defaultSeriesId
                            });

                            if (defaultSeriesId) {
                                this.loadStandings(defaultSeriesId);
                            }
                        }
                    }
                }
            });
        },
        selectSeriesGroup(level: number) {
            const group = store.seriesGroups().find(g => g.level === level);
            if (group && group.series.length > 0) {
                const defaultSeriesId = group.series[0].id;
                patchState(store, {
                    selectedSeriesGroupId: level,
                    series: group.series,
                    selectedSeriesId: defaultSeriesId
                });
                this.loadStandings(defaultSeriesId);
            }
        },
        selectSeries(seriesId: number) {
            patchState(store, { selectedSeriesId: seriesId });
            this.loadStandings(seriesId);
        },
        loadMatches() {
            patchState(store, { status: 'loading' });
            fanService.getMatches().subscribe({
                next: (matches) => {
                    const live = matches.filter(m => m.status === 'LIVE');
                    const upcoming = matches.filter(m => m.status === 'SCHEDULED');
                    const recent = matches.filter(m => m.status === 'PLAYED' || m.status === 'VALIDATED').slice(0, 6);
                    patchState(store, { liveMatches: live, upcomingMatches: upcoming, recentMatches: recent, status: 'success' });
                },
                error: (err: unknown) => patchState(store, { status: 'error', error: (err as Error).message ?? 'Unknown error' }),
            });
        },
        loadStandings(seriesId: number) {
            fanService.getStandings(seriesId).subscribe({
                next: (standings) => patchState(store, { standings }),
                error: () => { },
            });
        },
        loadSuspensions() {
            patchState(store, { suspensionsStatus: 'loading' });
            fanService.getPublicSuspensions().subscribe({
                next: (suspensions) => patchState(store, { suspensions, suspensionsStatus: 'success' }),
                error: (err: unknown) => patchState(store, { suspensionsStatus: 'error', error: (err as Error).message ?? 'Unknown error' }),
            });
        },
        loadPlayerProfile(teamId: number, playerId: number) {
            patchState(store, { playerStatus: 'loading', error: null });
            fanService.getPlayer(teamId, playerId).subscribe({
                next: (player) => patchState(store, { selectedPlayer: player, playerStatus: 'success' }),
                error: (err: unknown) => patchState(store, { error: (err as Error).message ?? 'Unknown error', playerStatus: 'error' }),
            });
        },
        loadNews() {
            patchState(store, { newsStatus: 'loading' });
            fanService.getNews().subscribe({
                next: (news) => patchState(store, { news, newsStatus: 'success' }),
                error: (err: unknown) => patchState(store, { error: (err as Error).message ?? 'Unknown error', newsStatus: 'error' }),
            });
        },
        loadNewsById(id: number) {
            patchState(store, { newsDetailStatus: 'loading', selectedNews: null });
            fanService.getNewsById(id).subscribe({
                next: (article) => patchState(store, { selectedNews: article, newsDetailStatus: 'success' }),
                error: (err: unknown) => patchState(store, { error: (err as Error).message ?? 'Unknown error', newsDetailStatus: 'error' }),
            });
        },
        loadTeamDetails(id: number) {
            patchState(store, { teamStatus: 'loading', selectedTeam: null });
            fanService.getTeamDetails(id).subscribe({
                next: (team) => patchState(store, { selectedTeam: team, teamStatus: 'success' }),
                error: (err: unknown) => patchState(store, { error: (err as Error).message ?? 'Unknown error', teamStatus: 'error' }),
            });
        }
    }))
);
