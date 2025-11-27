import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { BehaviorSubject, catchError, Observable, of, switchMap, tap, throwError } from 'rxjs';
import { environment } from 'environments/environment';
import { PaginationResponseType } from './pagination.type';

@Injectable({
    providedIn: 'root'
})
export class  TableDataService {

    /**
     * Constructor
     */
    constructor(private _httpClient: HttpClient) { }


    public datas: BehaviorSubject<PaginationResponseType| null> = new BehaviorSubject(null);
    private data: BehaviorSubject<any | null> = new BehaviorSubject(null);
    public _endpoint: String; //endpoint
    public _paginationObject: any={};
    public _id:string|null="";  //Pour la recuperation du path parameter
    public _hasPagination:Boolean=true; //permet de savoir si on doit tenir compte de la pagination
    public _filterObject: any;
    public paginationObject: BehaviorSubject<any| null> = new BehaviorSubject(null);

           
    
    

    /**
     * Constructor
     */

    // -----------------------------------------------------------------------------------------------------
    // @ Accessors
    // -----------------------------------------------------------------------------------------------------

    /**
     * Getter for datas
     */
    get datas$(): Observable<PaginationResponseType> {
        return this.datas.asObservable();
    }
    set datas$(data){
        this.data.next(data);
    }


    /**
     * Getter for data
     */
    get data$(): Observable<any> {
        return this.data.asObservable();
    }

    public setData$(data): void{
        this.data.next(data);
    }
    
    public setDatas$(data): void{
        this.datas.next(data);
    }

    getDatas(): Observable<any> {
        let params = new HttpParams();
        const headers = new HttpHeaders({ 'Accept': 'application/json' });
    
        // Set default limit to 10 if not specified
        const limit = this._paginationObject?.limit || 10;
        params = params.set('limit', limit.toString());
    
        // Add exclusive start key (DynamoDB pagination)
        if (this._paginationObject?.exclusiveStartKey) {
            params = params.set('exclusiveStartKey', this._paginationObject.exclusiveStartKey);
        }
    
        // Add filter parameters
        if (this._filterObject) {
            for (const key in this._filterObject) {
                if (this._filterObject.hasOwnProperty(key) && this._filterObject[key]!="") {
                    params = params.set(key, this._filterObject[key]);
                }
            }
        }
    
        // Handle ID path parameter if needed
        let endpointUrl = `${environment.apiUrl}/${this._endpoint}`;
        if (this._id && this._id !== this._endpoint) {
            endpointUrl += `/${this._id}`;
        }
    
        return this._httpClient.get<any>(endpointUrl, { headers, params }).pipe(
            tap((response) => {
                // Transform response to component's expected format
                const transformedResponse = {
                    metadata: {
                        count: response.metadata.count || 0,
                        lastEvaluatedKey: response.metadata?.lastEvaluatedKey||""
                    },
                    datas: response.datas
                };
                this.datas.next(transformedResponse);
            }),
            catchError(error => {
                console.error('API Error:', error);
                return throwError(() => error);
            })
        );
    }
    getDatasByPath(): Observable<any> {


        return this._httpClient.get<any>(`${environment.apiUrl}/${this._endpoint}`).pipe(
            tap((response) => {
                //response.sort((a, b) => (a.creationDate < b.creationDate) ? 1 : -1);
               // console.log("=Service response========>", response)
                this.datas.next(response);
            })
        );

    }


    // getDatas(filerObject:any,paginationObject:any): Observable<any[]> {


    //     //Verifier que filter object exist
    //     if (!paginationObject) {
    //         paginationObject = {
    //             page: 0,
    //             size: 10
    //         };
    //     }

    //     // Definir une valeur par defaut
    //     paginationObject.page = paginationObject.page || 0;
    //     paginationObject.size = paginationObject.size || 10;



    //     let filterString ="";

    //     filterString=Object.entries(paginationObject)
    //         .filter(([key, value]) => value) // Exclude falsy values
    //         .map(([key, value]) => `${key}=${value}`)
    //         .join('&');

    //     // Creation de la chaine de recherche
    //     if(filerObject){

    //         filterString= Object.entries(filerObject)
    //         .filter(([key, value]) => value) // Exclude falsy values
    //         .map(([key, value]) => `${key}=${value}`)
    //         .join('&')+"&"+filterString;

    //     } 

    //     return this._httpClient.get<any>(`${environment.apiUrl}/${this._endpoint}?${filterString}`).pipe(
    //         catchError((error) => {
    //             throw error;
    //         }),
    //         switchMap((response: any) => {
    //             return of(response);
    //         })
    //     );
    // }

}