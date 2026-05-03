import { signalStore, withState, withMethods, patchState } from '@ngrx/signals';
import { withDevtools } from '@angular-architects/ngrx-toolkit';
import { League, Season, Series, Standing, StoreStatus, Sponsor, TransferRequest } from '../models/league-entities.model';

export interface LeagueFeatureState {
    data: {
        leagues: League[];
        seasons: Season[];
        series: Series[];
        activeSuspensions: any[];
        sponsors: Sponsor[];
        transferRequests: TransferRequest[];
        news: any[];
    };
    status: StoreStatus;
    error: string | null;
}

const initialState: LeagueFeatureState = {
    data: {
        leagues: [],
        seasons: [],
        series: [],
        activeSuspensions: [],
        sponsors: [],
        transferRequests: [],
        news: [],
    },
    status: 'idle',
    error: null,
};

export const LeagueStore = signalStore(
    { providedIn: 'root' },
    withState(initialState),
    withDevtools('LeagueStore'),
    withMethods((store) => ({
        setLoading() {
            patchState(store, { status: 'loading' });
        },
        setLeagues(leagues: League[]) {
            patchState(store, (state) => ({
                data: { ...state.data, leagues },
                status: 'success' as StoreStatus,
                error: null
            }));
        },
        setSeasons(seasons: Season[]) {
            patchState(store, (state) => ({
                data: { ...state.data, seasons },
                status: 'success' as StoreStatus,
                error: null
            }));
        },
        setSeries(series: Series[]) {
            patchState(store, (state) => ({
                data: { ...state.data, series },
                status: 'success' as StoreStatus,
                error: null
            }));
        },
        setError(error: string) {
            patchState(store, { error, status: 'error' });
        },
        updateSeriesConfig(updatedSeries: Series) {
            patchState(store, (state) => ({
                data: {
                    ...state.data,
                    series: state.data.series.map(s => s.id === updatedSeries.id ? updatedSeries : s),
                    leagues: state.data.leagues.map(l => ({
                        ...l,
                        seasons: l.seasons?.map(sn => ({
                            ...sn,
                            series: sn.series?.map(sr => sr.id === updatedSeries.id ? updatedSeries : sr)
                        }))
                    }))
                }
            }));
        },
        setActiveSuspensions(activeSuspensions: any[]) {
            patchState(store, (state) => ({
                data: { ...state.data, activeSuspensions },
                status: 'success' as StoreStatus,
                error: null
            }));
        },
        setSponsors(sponsors: Sponsor[]) {
            patchState(store, (state) => ({
                data: { ...state.data, sponsors },
                status: 'success' as StoreStatus,
                error: null
            }));
        },
        setTransferRequests(transferRequests: TransferRequest[]) {
            patchState(store, (state) => ({
                data: { ...state.data, transferRequests },
                status: 'success' as StoreStatus,
                error: null
            }));
        },
        setNews(news: any[]) {
            patchState(store, (state) => ({
                data: { ...state.data, news },
                status: 'success' as StoreStatus,
                error: null
            }));
        },
        updateSeriesStandings(seriesId: number, standings: Standing[]) {
            patchState(store, (state) => ({
                data: {
                    ...state.data,
                    series: state.data.series.map(s =>
                        s.id === seriesId ? { ...s, standings } : s
                    ),
                }
            }));
        }
    }))
);
