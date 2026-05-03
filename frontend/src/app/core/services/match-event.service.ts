import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { MatchEvent, MatchEventCreateDto } from '../models/league-entities.model';

@Injectable({
    providedIn: 'root'
})
export class MatchEventService {
    private http = inject(HttpClient);
    private apiUrl = 'http://localhost:3000/match-events';

    createEvent(eventData: MatchEventCreateDto): Observable<MatchEvent> {
        return this.http.post<MatchEvent>(this.apiUrl, eventData);
    }

    removeEvent(id: number): Observable<any> {
        return this.http.delete(`${this.apiUrl}/${id}`);
    }

    getEventsByMatch(matchId: number): Observable<MatchEvent[]> {
        return this.http.get<MatchEvent[]>(`${this.apiUrl}/${matchId}`);
    }
}
