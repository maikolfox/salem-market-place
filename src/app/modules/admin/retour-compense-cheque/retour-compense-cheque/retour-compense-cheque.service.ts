import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject,Observable, of, shareReplay, switchMap, tap} from 'rxjs';
import { RetourCompenseCheque } from './retour-compense-cheque.types';
import { environment } from 'environments/environment';

@Injectable({
    providedIn: 'root'
})
export class RetourCompenseChequeService
{   
    private _retourCompenseCheque: BehaviorSubject<RetourCompenseCheque | null> = new BehaviorSubject(null);
    private _retourCompenseCheques: BehaviorSubject<any | null> = new BehaviorSubject(null);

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
    get agences$(): Observable<any> {
        return this._retourCompenseCheques.asObservable();
    }

    /**
     * Getter for client
     */
    get agence$(): Observable<RetourCompenseCheque> {
        return this._retourCompenseCheque.asObservable();
    }


    getRetourCompenseCheques():Observable<any>{
        return this._httpClient.get<any>(`${environment.apiUrl}/IntegrationRetourCompense/imageReturnByBank/compense`).pipe(
            shareReplay(1),
            tap((response) => {
              //  console.log(response);               
                this._retourCompenseCheques.next(response);
                
            })
        );

    }


}
