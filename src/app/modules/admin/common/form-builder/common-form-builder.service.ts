import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'environments/environment';
import { BehaviorSubject, catchError, Observable, of, switchMap, tap } from 'rxjs';
import { FormBuilder } from './form-builder.types';
@Injectable({
    providedIn: 'root'
})
export class CommonFormBuilderService {
    private _formBuilders: BehaviorSubject<FormBuilder[] | null> = new BehaviorSubject(null);
    private _formBuilder: BehaviorSubject<FormBuilder | null> = new BehaviorSubject(null);
    endpoint: string = 'form'; // Default endpoint, can be changed based on context
    constructor(private _httpClient: HttpClient) {

        console.log("CommonFormBuilderService initialized with endpoint:", this.endpoint);
    }

    get formBuilders$(): Observable<FormBuilder[]> {
        return this._formBuilders.asObservable();
    }

    get formBuilder$(): Observable<FormBuilder> {
        return this._formBuilder.asObservable();
    }

    createFormBuilder=(data: any): Observable<any>=> {
        return this._httpClient.post(`${environment.apiUrl}/${this.endpoint}`, data)
            .pipe(
                catchError((error) => { throw error; }),
                switchMap((response: any) => of(response))
            );
    }

    updateFormBuilder=(id: string, payload: any): Observable<any> =>{
        return this._httpClient.put(`${environment.apiUrl}/${this.endpoint}/update/${id}`, payload)
            .pipe(
                catchError((error) => { throw error; }),
                switchMap((response: any) => of(response))
            );
    }


    getFormBuilderById(id: string): Observable<any> {
        return this._httpClient.get<any>(`${environment.apiUrl}/form/update/${id}`)
            .pipe(
                tap((response) => this._formBuilder.next(response))
            );
    }

    toggleFormBuilder=(id: string,payload: any): Observable<any> =>{
        return this._httpClient.put<any>(`${environment.apiUrl}/${this.endpoint}/activation-desactivation/${id}`, payload)
            .pipe(
                catchError((error) => { throw error; }),
                switchMap((response: any) => of(response))
            );
    }







    
}
