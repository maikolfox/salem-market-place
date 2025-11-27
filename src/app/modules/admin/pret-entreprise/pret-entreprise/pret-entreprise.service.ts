import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'environments/environment';
import { BehaviorSubject, catchError, Observable, of, switchMap, tap } from 'rxjs';
import { PretEntreprise } from './pret.entreprise.types';
import { PretValidationTypes } from './pret.validation.types';

@Injectable({
    providedIn: 'root'
})
export class PretEntrepriseService {
    private _prets: BehaviorSubject<PretEntreprise[] | null> = new BehaviorSubject(null);
    private _pret: BehaviorSubject<PretEntreprise | null> = new BehaviorSubject(null);

    constructor(private _httpClient: HttpClient) {}

    get prets$(): Observable<PretEntreprise[]> {
        return this._prets.asObservable();
    }

    get pret$(): Observable<PretEntreprise> {
        return this._pret.asObservable();
    }


    updatePretEntreprise(id: string, data: PretEntreprise): Observable<any> {
        return this._httpClient.put(`${environment.apiUrl}/loans/${id}`, data)
            .pipe(
                catchError((error) => { throw error; }),
                switchMap((response: any) => of(response))
            );
    }

    getPretEntreprises(): Observable<any> {
        return this._httpClient.get<any>(`${environment.apiUrl}/prets`)
            .pipe(
                tap((response) => this._prets.next(response))
            );
    }

    getPretEntrepriseById(id: string): Observable<any> {
        return this._httpClient.get<any>(`${environment.apiUrl}/loans/${id}`)
            .pipe(
                tap((response) => this._pret.next(response))
            );
    }

    deletePretEntreprise(id: string): Observable<any> {
        return this._httpClient.delete<any>(`${environment.apiUrl}/prets/${id}`)
            .pipe(
                catchError((error) => { throw error; }),
                switchMap((response: any) => of(response))
            );
    }

    validatePret = (id: string, validate: PretValidationTypes): Observable<any> => {
        const payload = JSON.stringify(validate); 
        console.log(payload);
        return this._httpClient.put<any>(`${environment.apiUrl}/loans-validation/${id}`, payload)
            .pipe(
                catchError((error) => {
                    console.error('Error occurred:', error);
                    throw error; // Return a default value or handle the error as needed
                }),
                switchMap((response: any) => of(response))
            );
    };
}
