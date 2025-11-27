import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject,map,Observable, of, shareReplay, switchMap, tap} from 'rxjs';
import { environment } from 'environments/environment';
import { CompteTpme } from './compteTpme.types';

@Injectable({
    providedIn: 'root'
})
export class CompteTpmeService
{   
    private _compteTpme: BehaviorSubject<{data:CompteTpme} | null> = new BehaviorSubject(null);
    private _compteParticuliers: BehaviorSubject<any | null> = new BehaviorSubject(null);

    /**
     * Constructor
     */
    constructor(private _httpClient: HttpClient)
    {
    }

    get compteTpme$(): Observable<{data:CompteTpme}> {
        return this._compteTpme.asObservable();
    }
    
    get():Observable<any>{
        return this._httpClient.get<any>(`${environment.apiUrl}/comptes-tpmes`).pipe(
            shareReplay(1),
            tap((response) => {
              //  console.log(response);               
                this._compteParticuliers.next(response);
                
            })
        );

    }

    getById(id: string): Observable<CompteTpme> {
        console.log("id====>",id);
        return this._httpClient.get<any>(`${environment.apiUrl}/compte-tpme/${id}`).pipe(
            shareReplay(1),
            tap((response) => {
                console.log(response);               
                this._compteTpme.next(response);
                
            })
        );
    }

}
function take(arg0: number): import("rxjs").OperatorFunction<CompteTpme, unknown> {
    throw new Error('Function not implemented.');
}

