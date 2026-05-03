import { Injectable, inject, computed } from '@angular/core';
import { ManagerStore } from './store/manager.store';

@Injectable({ providedIn: 'root' })
export class ManagerFacade {
    private store = inject(ManagerStore);

    vm = computed(() => ({
        squad: this.store.squad(),
        squadStatus: this.store.squadStatus(),
        transfers: this.store.transfers(),
        transfersStatus: this.store.transfersStatus(),
        matches: this.store.matches(),
        matchesStatus: this.store.matchesStatus(),
        error: this.store.error(),
    }));

    loadSquad() {
        this.store.loadSquad();
    }

    loadMatches() {
        this.store.loadMatches();
    }

    loadOverview() {
        this.store.loadSquad();
        this.store.loadMatches();
    }

    addPlayer(playerDto: any) {
        return this.store.addPlayer(playerDto);
    }

    updatePlayer(id: number, playerDto: any) {
        return this.store.updatePlayer(id, playerDto);
    }

    deletePlayer(playerId: number) {
        return this.store.deletePlayer(playerId);
    }

    loadTransfers() {
        this.store.loadTransfers();
    }

    releaseTransfer(requestId: number) {
        return this.store.releaseTransfer(requestId);
    }

    rejectTransfer(requestId: number) {
        return this.store.rejectTransfer(requestId);
    }

    addPlayerTransfer(dto: any) {
        return this.store.addPlayerTransfer(dto);
    }
}
