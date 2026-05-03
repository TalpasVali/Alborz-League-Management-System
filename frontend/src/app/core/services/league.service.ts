import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { LeagueStore } from '../store/league.store';

@Injectable({
  providedIn: 'root',
})
export class LeagueService {
  private http = inject(HttpClient);
  private leagueStore = inject(LeagueStore);
  private apiUrl = 'http://localhost:3000/leagues';

  loadLeagues(): void {
    this.leagueStore.setLoading();
    this.http.get<any[]>(this.apiUrl).subscribe({
      next: (leagues) => this.leagueStore.setLeagues(leagues),
      error: (err) => this.leagueStore.setError(err.message),
    });
  }

  createLeague(name: string): Observable<any> {
    return this.http.post(this.apiUrl, { name });
  }
}
