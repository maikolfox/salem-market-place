import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject,map,Observable, of, shareReplay, switchMap, tap} from 'rxjs';
import { environment } from 'environments/environment';
import { CompteParticulier } from './compteParticulier.types';

@Injectable({
    providedIn: 'root'
})
export class CompteParticulierService
{   
    private _compteParticulier: BehaviorSubject<{data:CompteParticulier} | null> = new BehaviorSubject(null);
    private _compteParticuliers: BehaviorSubject<any | null> = new BehaviorSubject(null);

    /**
     * Constructor
     */
    constructor(private _httpClient: HttpClient)
    {
    }

    get compteParticulier$(): Observable<{data:CompteParticulier}> {
        return this._compteParticulier.asObservable();
    }
    
    get():Observable<any>{
        return this._httpClient.get<any>(`${environment.apiUrl}/comptes-particuliers`).pipe(
            shareReplay(1),
            tap((response) => {
              //  console.log(response);               
                this._compteParticuliers.next(response);
                
            })
        );

    }

    getById(id: string): Observable<CompteParticulier> {
        console.log("id====>",id);
        return this._httpClient.get<any>(`${environment.apiUrl}/compte-particulier/${id}`).pipe(
            shareReplay(1),
            tap((response) => {
                console.log(response);               
                this._compteParticulier.next(response);
                
            })
        );
    }

}
function take(arg0: number): import("rxjs").OperatorFunction<CompteParticulier, unknown> {
    throw new Error('Function not implemented.');
}

