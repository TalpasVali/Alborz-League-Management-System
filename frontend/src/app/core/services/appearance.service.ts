import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Appearance } from '../models/league-entities.model';

@Injectable({
    providedIn: 'root'
})
export class AppearanceService {
    private http = inject(HttpClient);
    private apiUrl = 'http://localhost:3000/appearances';

    saveAppearances(matchId: number, playerIds: number[]): Observable<Appearance[]> {
        return this.http.post<Appearance[]>(`${this.apiUrl}/${matchId}`, { playerIds });
    }

    getAppearancesByMatch(matchId: number): Observable<Appearance[]> {
        return this.http.get<Appearance[]>(`${this.apiUrl}/${matchId}`);
    }
}
