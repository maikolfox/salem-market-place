import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject,Observable, of, shareReplay, switchMap, tap} from 'rxjs';
import { environment } from 'environments/environment';
import { SeuilValidationWkf } from './seuil-validationWkf.types';

@Injectable({
    providedIn: 'root'
})
export class SeuilValidationWkfService
{   
    private _seuilValidationWkf: BehaviorSubject<SeuilValidationWkf | null> = new BehaviorSubject(null);
    private _seuilValidationWkfs: BehaviorSubject<any | null> = new BehaviorSubject(null);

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
        return this._seuilValidationWkfs.asObservable();
    }

    /**
     * Getter for client
     */
    get banque$(): Observable<SeuilValidationWkf> {
        return this._seuilValidationWkf.asObservable();
    }


    getBanques():Observable<any>{
        return this._httpClient.get<any>(`${environment.apiUrl}/banques/all`).pipe(
            shareReplay(1),
            tap((response) => {
              //  console.log(response);               
                this._seuilValidationWkfs.next(response);
                
            })
        );

    }


}
