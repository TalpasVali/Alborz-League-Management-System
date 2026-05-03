import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { TeamStore } from '../store/team.store';
import { Team, TeamCreateDto } from '../models/league-entities.model';

@Injectable({
    providedIn: 'root'
})
export class TeamService {
    private http = inject(HttpClient);
    private teamStore = inject(TeamStore);
    private apiUrl = 'http://localhost:3000/series';

    loadTeams(seriesId: number): void {
        this.teamStore.setLoading();
        this.http.get<Team[]>(`${this.apiUrl}/${seriesId}/teams`).subscribe({
            next: (teams) => this.teamStore.setTeams(teams),
            error: (err) => this.teamStore.setError(err.message)
        });
    }

    createTeam(seriesId: number, teamData: TeamCreateDto): Observable<Team> {
        return this.http.post<Team>(`${this.apiUrl}/${seriesId}/teams`, teamData);
    }
}
