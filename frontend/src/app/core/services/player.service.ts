import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { TeamStore } from '../store/team.store';
import { Player, PlayerCreateDto } from '../models/league-entities.model';

@Injectable({
    providedIn: 'root'
})
export class PlayerService {
    private http = inject(HttpClient);
    private teamStore = inject(TeamStore);
    private apiUrl = 'http://localhost:3000/teams';

    loadPlayers(teamId: number): void {
        this.teamStore.setLoading();
        this.http.get<Player[]>(`${this.apiUrl}/${teamId}/players`).subscribe({
            next: (players) => this.teamStore.setPlayers(players),
            error: (err) => this.teamStore.setError(err.message)
        });
    }

    createPlayer(teamId: number, playerData: PlayerCreateDto): Observable<Player> {
        return this.http.post<Player>(`${this.apiUrl}/${teamId}/players`, playerData);
    }

    getPlayersByTeam(teamId: number): Observable<Player[]> {
        return this.http.get<Player[]>(`${this.apiUrl}/${teamId}/players`);
    }
}
