import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { MatchStore } from '../store/match.store';
import { Field, FieldCreateDto } from '../models/league-entities.model';

@Injectable({
    providedIn: 'root'
})
export class FieldService {
    private http = inject(HttpClient);
    private matchStore = inject(MatchStore);
    private apiUrl = 'http://localhost:3000/fields';

    loadFields(): void {
        this.matchStore.setLoading();
        this.http.get<Field[]>(this.apiUrl).subscribe({
            next: (fields) => this.matchStore.setFields(fields),
            error: (err) => this.matchStore.setError(err.message)
        });
    }

    createField(fieldData: FieldCreateDto): Observable<Field> {
        return this.http.post<Field>(this.apiUrl, fieldData);
    }
}
