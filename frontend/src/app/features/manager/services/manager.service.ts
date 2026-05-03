import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { TransferRequest, Player } from '../../../core/models/league-entities.model';

@Injectable({
    providedIn: 'root'
})
export class ManagerService {
    private http = inject(HttpClient);
    private apiUrl = 'http://localhost:3000';

    getIncomingTransfers(): Observable<TransferRequest[]> {
        return this.http.get<TransferRequest[]>(`${this.apiUrl}/transfers/incoming`);
    }

    getSentTransfers(): Observable<TransferRequest[]> {
        return this.http.get<TransferRequest[]>(`${this.apiUrl}/transfers/sent`);
    }

    initiateTransfer(playerId: number, toTeamId: number): Observable<TransferRequest> {
        return this.http.post<TransferRequest>(`${this.apiUrl}/transfers/request`, { playerId, toTeamId });
    }

    releasePlayer(requestId: number): Observable<TransferRequest> {
        return this.http.patch<TransferRequest>(`${this.apiUrl}/transfers/${requestId}/release`, {});
    }

    rejectTransfer(requestId: number): Observable<TransferRequest> {
        return this.http.patch<TransferRequest>(`${this.apiUrl}/transfers/${requestId}/reject`, {});
    }
}
