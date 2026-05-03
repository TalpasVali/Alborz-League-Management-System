import { signalStore, withState, withMethods, patchState } from '@ngrx/signals';
import { inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { StoreStatus, Player, TransferRequest, Match } from '../../../core/models/league-entities.model';
import { AuthStore } from '../../../core/store/auth.store';

export interface ManagerState {
    squad: Player[];
    squadStatus: StoreStatus;
    transfers: TransferRequest[];
    transfersStatus: StoreStatus;
    matches: Match[];
    matchesStatus: StoreStatus;
    error: string | null;
}

const initialState: ManagerState = {
    squad: [],
    squadStatus: 'idle',
    transfers: [],
    transfersStatus: 'idle',
    matches: [],
    matchesStatus: 'idle',
    error: null,
};

export const ManagerStore = signalStore(
    { providedIn: 'root' },
    withState(initialState),
    withMethods((store, http = inject(HttpClient), authStore = inject(AuthStore)) => {
        const apiUrl = 'http://localhost:3000';

        return {
            loadSquad() {
                const teamId = authStore.currentUser()?.managedTeam?.id;
                if (!teamId) return;

                patchState(store, { squadStatus: 'loading' });
                http.get<Player[]>(`${apiUrl}/teams/${teamId}/players`).subscribe({
                    next: (squad) => patchState(store, { squad, squadStatus: 'success' }),
                    error: (err) => patchState(store, { squadStatus: 'error', error: err.message })
                });
            },

            loadMatches() {
                const teamId = authStore.currentUser()?.managedTeam?.id;
                if (!teamId) return;

                patchState(store, { matchesStatus: 'loading' });
                // We use the public matches endpoint filtered by teamId
                http.get<Match[]>(`${apiUrl}/matches?teamId=${teamId}`).subscribe({
                    next: (matches) => patchState(store, { matches, matchesStatus: 'success' }),
                    error: (err) => patchState(store, { matchesStatus: 'error', error: err.message })
                });
            },

            addPlayer(playerDto: any) {
                const teamId = authStore.currentUser()?.managedTeam?.id;
                if (!teamId) return null;

                return http.post(`${apiUrl}/teams/${teamId}/players`, playerDto);
            },

            updatePlayer(playerId: number, playerDto: any) {
                const teamId = authStore.currentUser()?.managedTeam?.id;
                if (!teamId) return null;
                return http.patch(`${apiUrl}/teams/${teamId}/players/${playerId}`, playerDto);
            },

            deletePlayer(playerId: number) {
                const teamId = authStore.currentUser()?.managedTeam?.id;
                if (!teamId) return null;
                return http.delete(`${apiUrl}/teams/${teamId}/players/${playerId}`);
            },

            loadTransfers() {
                patchState(store, { transfersStatus: 'loading' });
                http.get<TransferRequest[]>(`${apiUrl}/transfers/incoming`).subscribe({
                    next: (transfers) => patchState(store, { transfers, transfersStatus: 'success' }),
                    error: (err) => patchState(store, { transfersStatus: 'error', error: err.message })
                });
            },

            releaseTransfer(requestId: number) {
                return http.patch(`${apiUrl}/transfers/${requestId}/release`, {});
            },

            addPlayerTransfer(dto: { playerId: number, toTeamId: number }) {
                return http.post(`${apiUrl}/transfers/request`, dto);
            },

            rejectTransfer(requestId: number) {
                return http.patch(`${apiUrl}/transfers/${requestId}/reject`, {});
            },
        };
    })
);
