import { Injectable, inject, computed } from '@angular/core';
import { FanStore } from './store/fan.store';

@Injectable({ providedIn: 'root' })
export class FanFacade {
    private store = inject(FanStore);

    vm = computed(() => ({
        isLoading: this.store.status() === 'loading',
        suspensionsLoading: this.store.suspensionsStatus() === 'loading',
        playerLoading: this.store.playerStatus() === 'loading',
        newsLoading: this.store.newsStatus() === 'loading',
        newsDetailLoading: this.store.newsDetailStatus() === 'loading',
        teamLoading: this.store.teamStatus() === 'loading',
        error: this.store.error(),
        news: this.store.news(),
        selectedNews: this.store.selectedNews(),
        liveMatches: this.store.liveMatches(),
        upcomingMatches: this.store.upcomingMatches(),
        recentMatches: this.store.recentMatches(),
        standings: this.store.standings(),
        suspensions: this.store.suspensions(),
        filteredSuspensions: this.store.filteredSuspensions(),
        hasLiveMatches: this.store.hasLiveMatches(),
        topStandings: this.store.topStandings(),
        seriesGroups: this.store.seriesGroups(),
        selectedSeriesGroupId: this.store.selectedSeriesGroupId(),
        series: this.store.series(),
        selectedSeriesId: this.store.selectedSeriesId(),
        selectedPlayer: this.store.selectedPlayer(),
        selectedTeam: this.store.selectedTeam(),
    }));

    loadHome() {
        this.store.loadMatches();
        this.store.loadSeries();
        this.store.loadNews();
    }

    selectSeriesGroup(level: number) {
        this.store.selectSeriesGroup(level);
    }

    selectSeries(seriesId: number) {
        this.store.selectSeries(seriesId);
    }

    loadSuspensions() {
        this.store.loadSuspensions();
    }

    loadPlayerProfile(teamId: number, playerId: number) {
        this.store.loadPlayerProfile(teamId, playerId);
    }

    loadNewsById(id: number) {
        this.store.loadNewsById(id);
    }

    loadTeamDetails(id: number) {
        this.store.loadTeamDetails(id);
    }
}
