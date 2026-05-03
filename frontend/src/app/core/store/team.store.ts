
import { signalStore, withState, withMethods, patchState } from '@ngrx/signals';
import { withDevtools } from '@angular-architects/ngrx-toolkit';
import { Team, Player, StoreStatus } from '../models/league-entities.model';

export interface TeamFeatureState {
    data: {
        teams: Team[];
        players: Player[];
    };
    status: StoreStatus;
    error: string | null;
}

const initialState: TeamFeatureState = {
    data: {
        teams: [],
        players: [],
    },
    status: 'idle',
    error: null,
};

export const TeamStore = signalStore(
    { providedIn: 'root' },
    withState(initialState),
    withDevtools('TeamStore'),
    withMethods((store) => ({
        setLoading() {
            patchState(store, { status: 'loading' });
        },
        setTeams(teams: Team[]) {
            patchState(store, (state) => ({
                data: { ...state.data, teams },
                status: 'success' as StoreStatus,
                error: null
            }));
        },
        setPlayers(players: Player[]) {
            patchState(store, (state) => ({
                data: { ...state.data, players },
                status: 'success' as StoreStatus,
                error: null
            }));
        },
        setError(error: string) {
            patchState(store, { error, status: 'error' });
        },
    }))
);
