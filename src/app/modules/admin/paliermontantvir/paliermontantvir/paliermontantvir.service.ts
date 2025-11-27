import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject,Observable, of, shareReplay, switchMap, tap} from 'rxjs';
import { PalierMontantVir } from './paliermontantvir.types';
import { environment } from 'environments/environment';

@Injectable({
    providedIn: 'root'
})
export class PalierMontantVirService
{   
    private _paliermontantvir: BehaviorSubject<PalierMontantVir | null> = new BehaviorSubject(null);
    private _paliermontantvirs: BehaviorSubject<any | null> = new BehaviorSubject(null);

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
    get paliermontantvirs$(): Observable<any> {
        return this._paliermontantvirs.asObservable();
    }

    /**
     * Getter for client
     */
    get paliermontantvir$(): Observable<PalierMontantVir> {
        return this._paliermontantvir.asObservable();
    }


    getPalierMontantVirs():Observable<any>{
        return this._httpClient.get<any>(`${environment.apiUrl}/paliermontantvirements/all`).pipe(
            shareReplay(1),
            tap((response) => {
              //  console.log(response);               
                this._paliermontantvirs.next(response);
                
            })
        );

    }


}
