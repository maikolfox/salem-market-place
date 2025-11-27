import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, catchError, Observable, of, switchMap, tap } from 'rxjs';
import { Institution } from './institution.types';
import { environment } from 'environments/environment';

@Injectable({
    providedIn: 'root'
})
export class InstitutionService {
    private _institutions: BehaviorSubject<Institution[] | null> = new BehaviorSubject(null);
    private _institution: BehaviorSubject<Institution | null> = new BehaviorSubject(null);

    constructor(private _httpClient: HttpClient) {}

    get institutions$(): Observable<Institution[]> {
        return this._institutions.asObservable();
    }

    get institution$(): Observable<Institution> {
        return this._institution.asObservable();
    }

    createInstitution(data: Institution): Observable<any> {
        return this._httpClient.post(`${environment.apiUrl}/institutions`, data)
            .pipe(
                catchError((error) => { throw error; }),
                switchMap((response: any) => of(response))
            );
    }

    updateInstitution(id: string, data: Institution): Observable<any> {
        return this._httpClient.put(`${environment.apiUrl}/institutions/${id}`, data)
            .pipe(
                catchError((error) => { throw error; }),
                switchMap((response: any) => of(response))
            );
    }

    getInstitutions(): Observable<any> {
        return this._httpClient.get<any>(`${environment.apiUrl}/institutions`)
            .pipe(
                tap((response) => this._institutions.next(response))
            );
    }

    getInstitutionById(id: string): Observable<any> {
        return this._httpClient.get<any>(`${environment.apiUrl}/institutions/${id}`)
            .pipe(
                tap((response) => this._institution.next(response))
            );
    }

    deleteInstitution(id: string): Observable<any> {
        return this._httpClient.delete<any>(`${environment.apiUrl}/institutions/${id}`)
            .pipe(
                catchError((error) => { throw error; }),
                switchMap((response: any) => of(response))
            );
    }
}
