import { signalStore, withState, withMethods, patchState, withComputed } from '@ngrx/signals';
import { computed } from '@angular/core';
import { withDevtools } from '@angular-architects/ngrx-toolkit';
import { Match, Field, StoreStatus } from '../models/league-entities.model';

export interface MatchFeatureState {
    data: {
        matches: Match[];
        liveMatches: Match[];
        fields: Field[];
    };
    status: StoreStatus;
    error: string | null;
    searchTerm: string;
}

const initialState: MatchFeatureState = {
    data: {
        matches: [],
        liveMatches: [],
        fields: [],
    },
    status: 'idle',
    error: null,
    searchTerm: ''
};

export const MatchStore = signalStore(
    { providedIn: 'root' },
    withState(initialState),
    withDevtools('MatchStore'),
    withComputed(({ data, searchTerm }) => ({
        filteredMatches: computed(() => {
            const term = searchTerm().toLowerCase();
            const matches = data.matches();
            if (!term) return matches;
            return matches.filter(m =>
                m.homeTeam.name.toLowerCase().includes(term) ||
                m.awayTeam.name.toLowerCase().includes(term) ||
                m.field?.name?.toLowerCase().includes(term)
            );
        })
    })),
    withMethods((store) => ({
        setLoading() {
            patchState(store, { status: 'loading' });
        },
        setMatches(matches: Match[]) {
            patchState(store, (state) => ({
                data: { ...state.data, matches },
                status: 'success' as StoreStatus,
                error: null
            }));
        },
        setLiveMatches(liveMatches: Match[]) {
            patchState(store, (state) => ({
                data: { ...state.data, liveMatches },
                status: 'success' as StoreStatus,
                error: null
            }));
        },
        setFields(fields: Field[]) {
            patchState(store, (state) => ({
                data: { ...state.data, fields },
                status: 'success' as StoreStatus,
                error: null
            }));
        },
        setError(error: string) {
            patchState(store, { error, status: 'error' });
        },
        updateSearchTerm(searchTerm: string) {
            patchState(store, { searchTerm });
        }
    }))
);
