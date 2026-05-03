import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class UploadService {
    private http = inject(HttpClient);
    private apiUrl = 'http://localhost:3000/upload';

    uploadImage(file: File): Observable<string> {
        const formData = new FormData();
        formData.append('file', file);
        return this.http
            .post<{ url: string }>(`${this.apiUrl}/image`, formData)
            .pipe(map((res) => res.url));
    }
}
