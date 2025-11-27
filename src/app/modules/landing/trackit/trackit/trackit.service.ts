import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'environments/environment';
import { BehaviorSubject, catchError, map, Observable, of, switchMap } from 'rxjs';
import { Trackit } from './trackit.types';

@Injectable({
    providedIn: 'root'
})
export class TrackitService {


    private _trackits: BehaviorSubject<Trackit[] | null> = new BehaviorSubject(null);
    private _trackit: BehaviorSubject<Trackit | null> = new BehaviorSubject(null);

    constructor(private _httpClient: HttpClient) {}

    get trackits$(): Observable<Trackit[]> {
        return this._trackits.asObservable();
    }

    get trackit$(): Observable<Trackit> {
        return this._trackit.asObservable();
    }



    getLoans(idClient: string, sig: string | null): Observable<any> {
            return this._httpClient.get<any>(`${environment.apiUrl}/trackit/${idClient}?sig=${sig}`).pipe(
                catchError((error) => { throw error; }),
                switchMap((response: any) => of(response))
            );
    }



    getTrackitAuth(idClient: string): Observable<any> {
        console.log('getTrackitAuth', `LoanRequestResolver`);
        return this._httpClient.get<any>(`${environment.apiUrl}/trackit/auth/${idClient}`).pipe(
            catchError((error) => { throw error; }),
            switchMap((response: any) => of(response))
        );
    }


    getAccountSalem(idClient: string): Observable<any> {
        
        return this._httpClient.get<any>(`${environment.apiUrl}/accounts/${idClient}`).pipe(
            catchError((error) => { throw error; }),
            switchMap((response: any) => of(response))
        );
    }

    /**
     * Télécharge une image et la retourne sous forme de string (data URL base64).
     * Si ce n'est pas une image, retourne une chaîne vide.
     */
    downloadAttachment(path: string): Observable<string> {
        const encodedPath = encodeURIComponent(path ?? '');
        return this._httpClient.get(`${environment.apiUrl}/downloadFile/${encodedPath}`, {
            responseType: 'text'
        }).pipe(
            // La réponse backend EST DÉJÀ du string base64, ne pas décoder comme un blob
            switchMap((data: string) => {
                if (!data || typeof data !== 'string') {
                    return of('');
                }
                // Ici, le composant utilisera ce string avec "data:image/jpg;base64," devant
                return of(data);
            }),
            catchError((error) => {
                console.error('Erreur téléchargement pièce jointe:', error);
                return of('');
            })
        );
    }






    
}
