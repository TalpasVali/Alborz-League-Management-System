import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { LeagueStore } from '../store/league.store';

@Injectable({
    providedIn: 'root'
})
export class SeasonService {
    private http = inject(HttpClient);
    private leagueStore = inject(LeagueStore);
    private apiUrl = 'http://localhost:3000/leagues';

    loadSeasons(leagueId: number): void {
        this.leagueStore.setLoading();
        this.http.get<any[]>(`${this.apiUrl}/${leagueId}/seasons`).subscribe({
            next: (seasons) => this.leagueStore.setSeasons(seasons),
            error: (err) => this.leagueStore.setError(err.message)
        });
    }

    createSeason(leagueId: number, name: string): Observable<any> {
        return this.http.post(`${this.apiUrl}/${leagueId}/seasons`, { name });
    }
}
