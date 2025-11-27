import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject,Observable, of, shareReplay, switchMap, tap} from 'rxjs';
import { Banque } from './banque.types';
import { environment } from 'environments/environment';

@Injectable({
    providedIn: 'root'
})
export class BanqueService
{   
    private _banque: BehaviorSubject<Banque | null> = new BehaviorSubject(null);
    private _banques: BehaviorSubject<any | null> = new BehaviorSubject(null);

    /**
     * Constructor
     */
    constructor(private _httpClient: HttpClient)
    {
    }

    // -----------------------------------------------------------------------------------------------------
    // @ Accessors
    // -----------------------------------------------------------------------------------------------------

    /**
     * Getter for entreprises
     */
    get banques$(): Observable<any> {
        return this._banques.asObservable();
    }

    /**
     * Getter for client
     */
    get banque$(): Observable<Banque> {
        return this._banque.asObservable();
    }


    getBanques():Observable<any>{
        return this._httpClient.get<any>(`${environment.apiUrl}/banques/all`).pipe(
            shareReplay(1),
            tap((response) => {
              //  console.log(response);               
                this._banques.next(response);
                
            })
        );

    }


}
