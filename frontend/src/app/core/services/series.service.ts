import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { LeagueStore } from '../store/league.store';

@Injectable({
    providedIn: 'root'
})
export class SeriesService {
    private http = inject(HttpClient);
    private leagueStore = inject(LeagueStore);
    private apiUrl = 'http://localhost:3000/seasons';

    loadSeries(seasonId: number): void {
        this.leagueStore.setLoading();
        this.http.get<any[]>(`${this.apiUrl}/${seasonId}/series`).subscribe({
            next: (series) => this.leagueStore.setSeries(series),
            error: (err) => this.leagueStore.setError(err.message)
        });
    }

    createSeries(seasonId: number, name: string): Observable<any> {
        return this.http.post(`${this.apiUrl}/${seasonId}/series`, { name });
    }
}
