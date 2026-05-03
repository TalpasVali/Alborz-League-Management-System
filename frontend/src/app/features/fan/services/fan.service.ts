import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Match, Standing, Suspension, Player, Team } from '../../../core/models/league-entities.model';

@Injectable({ providedIn: 'root' })
export class FanService {
    private http = inject(HttpClient);
    private apiUrl = 'http://localhost:3000';

    getMatches(status?: string) {
        const params = status ? `?status=${status}` : '';
        return this.http.get<Match[]>(`${this.apiUrl}/matches${params}`);
    }

    getStandings(seriesId: number) {
        return this.http.get<Standing[]>(`${this.apiUrl}/standings/${seriesId}`);
    }

    getPublicSuspensions() {
        return this.http.get<Suspension[]>(`${this.apiUrl}/disciplinary/public`);
    }

    getPlayer(teamId: number, playerId: number) {
        return this.http.get<Player>(`${this.apiUrl}/teams/${teamId}/players/${playerId}`);
    }

    getNews() {
        return this.http.get<any[]>(`${this.apiUrl}/news`);
    }

    getNewsById(id: number) {
        return this.http.get<any>(`${this.apiUrl}/news/${id}`);
    }

    getLeagues() {
        return this.http.get<any[]>(`${this.apiUrl}/leagues`);
    }

    getTeamDetails(id: number) {
        return this.http.get<Team>(`${this.apiUrl}/series/0/teams/${id}`);
    }
}
