import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'environments/environment';
import { BehaviorSubject, catchError, Observable, of, switchMap, tap } from 'rxjs';
import { FormBuilder } from './form-builder.types';

@Injectable({
    providedIn: 'root'
})
export class FormBuilderService {
    private _formBuilders: BehaviorSubject<FormBuilder[] | null> = new BehaviorSubject(null);
    private _formBuilder: BehaviorSubject<FormBuilder | null> = new BehaviorSubject(null);

    constructor(private _httpClient: HttpClient) {}

    get formBuilders$(): Observable<FormBuilder[]> {
        return this._formBuilders.asObservable();
    }

    get formBuilder$(): Observable<FormBuilder> {
        return this._formBuilder.asObservable();
    }

    createFormBuilder=(endpoint: 'form' | 'form/activityLogs',data: any): Observable<any>=> {
        return this._httpClient.post(`${environment.apiUrl}/${endpoint}`, data)
            .pipe(
                catchError((error) => { throw error; }),
                switchMap((response: any) => of(response))
            );
    }

    updateFormBuilder=(endpoint: 'form' | 'form/activityLogs',id: string, payload: any): Observable<any> =>{
        return this._httpClient.put(`${environment.apiUrl}/${endpoint}/update/${id}`, payload)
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

    activationDesactivationFormBuilder=(
        endpoint: 'form' | 'form/activityLogs',
        id: string,
        payload: any): Observable<any> =>{
        return this._httpClient.put<any>(`${environment.apiUrl}/${endpoint}/activation-desactivation/${id}`, payload)
            .pipe(
                catchError((error) => { throw error; }),
                switchMap((response: any) => of(response))
            );
    }







    
}
