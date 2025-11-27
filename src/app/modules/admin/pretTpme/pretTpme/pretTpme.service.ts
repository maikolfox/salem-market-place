import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject,map,Observable, of, shareReplay, switchMap, tap} from 'rxjs';
import { environment } from 'environments/environment';
import { PretTpme } from './pretTpme.types';

@Injectable({
    providedIn: 'root'
})
export class PretTpmeService
{   
    private _pretTpme: BehaviorSubject<{data:PretTpme} | null> = new BehaviorSubject(null);
    private _pretTpmes: BehaviorSubject<any | null> = new BehaviorSubject(null);

    /**
     * Constructor
     */
    constructor(private _httpClient: HttpClient)
    {
    }

    get pretTpme$(): Observable<{data:PretTpme}> {
        return this._pretTpme.asObservable();
    }
    
    get():Observable<any>{
        return this._httpClient.get<any>(`${environment.apiUrl}/prets-tpmes`).pipe(
            shareReplay(1),
            tap((response) => {
              //  console.log(response);               
                this._pretTpmes.next(response);
                
            })
        );

    }

    getById(id: string): Observable<PretTpme> {
        console.log("id====>",id);
        return this._httpClient.get<any>(`${environment.apiUrl}/pret-tpme/${id}`).pipe(
            shareReplay(1),
            tap((response) => {
                console.log(response);               
                this._pretTpme.next(response);
                
            })
        );
    }

}


