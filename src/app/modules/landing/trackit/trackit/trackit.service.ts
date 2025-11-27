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

    downloadAttachment(path: string): Observable<Blob> {
        const encodedPath = encodeURIComponent(path ?? '');
        return this._httpClient.get(`${environment.apiUrl}/downloadFile/${encodedPath}`, {
            responseType: 'blob',
            observe: 'response'
        }).pipe(
            map((response) => {
                // Check if response is actually an image
                const contentType = response.headers.get('content-type') || '';
                const blob = response.body;
                
                // If it's HTML or JSON, it's probably an error
                if (contentType.includes('text/html') || contentType.includes('application/json')) {
                    console.warn('Server returned HTML/JSON instead of image, content-type:', contentType);
                    return new Blob();
                }
                
                // Return the blob (even if content-type is missing, let the component handle it)
                return blob || new Blob();
            }),
            catchError((error) => {
                console.error('Error downloading attachment:', error);
                return of(new Blob());
            })
        );
    }






    
}
