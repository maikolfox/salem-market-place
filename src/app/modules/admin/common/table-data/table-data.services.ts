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
        // exclusiveStartKey is always either undefined or a string when defined
        const exclusiveStartKey = this._paginationObject?.exclusiveStartKey;
        if (exclusiveStartKey && exclusiveStartKey !== "") {
            // Pass as string to endpoint URL
            params = params.set('exclusiveStartKey', exclusiveStartKey);
        }
    
        // Add filter parameters
        if (this._filterObject) {
            for (const key in this._filterObject) {
                if (this._filterObject.hasOwnProperty(key) && this._filterObject[key]!="") {
                    const filterValue = this._filterObject[key];
                    // Serialize object/array values to JSON string if needed
                    const filterValueString = typeof filterValue === 'object' 
                        ? JSON.stringify(filterValue) 
                        : filterValue.toString();
                    params = params.set(key, filterValueString);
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
                // lastEvaluatedKey is either undefined or a string value (e.g., "25SLM11-CIP0006")
                // that will be used as exclusiveStartKey for the next page
                const transformedResponse = {
                    metadata: {
                        count: response.metadata?.count || 0,
                        lastEvaluatedKey: response.metadata?.lastEvaluatedKey || undefined
                    },
                    datas: response.datas || []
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


}