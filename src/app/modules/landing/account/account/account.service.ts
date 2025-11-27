import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { BaseCrudService } from 'app/shared/admin-base';
import { Account } from './account.types';
import { AccountValidationType } from './account.validation.type';
import { environment } from 'environments/environment';

@Injectable({
    providedIn: 'root'
})
export class AccountService extends BaseCrudService<Account> {
    protected baseEndpoint = 'accounts';

    constructor(protected override _httpClient: HttpClient) {
        super(_httpClient);
    }

    // Override getters to maintain backward compatibility
    get accounts$(): Observable<Account[]> {
        return this.entities$;
    }

    get account$(): Observable<Account> {
        return this.entity$;
    }

    // Implement abstract methods
    override getEntities(): Observable<Account[]> {
        // Account doesn't have a standard get all endpoint
        // This is a placeholder - implement if needed
        throw new Error('Get all entities operation not supported for Account');
    }

    override getEntityById(id: string | number): Observable<Account> {
        return this.getAccountById(id.toString());
    }

    override createEntity(data: Partial<Account>): Observable<Account> {
        // Maintain backward compatibility with endpoint parameter
        return this.createAccount('form', data);
    }

    override updateEntity(id: string | number, data: Partial<Account>): Observable<Account> {
        return this.updateAccount(id.toString(), data);
    }

    override deleteEntity(id: string | number): Observable<void> {
        // Account doesn't have a standard delete endpoint
        // This is a placeholder - implement if needed
        throw new Error('Delete operation not supported for Account');
    }

    // Maintain existing public methods for backward compatibility
    createAccount = (endpoint: 'form' | 'form/activityLogs', data: any): Observable<any> => {
        return this.post(`${endpoint}`, data);
    }

    getFormById = (formId: any): Observable<any> => {
        return this.get(`formsList/${formId}`);
    }

    updateAccount = (id: string, payload: any): Observable<any> => {
        return this.put(`accounts/${id}`, payload);
    }

    getAccountById(id: string): Observable<any> {
        return this.get<Account>(`accounts/${id}`).pipe(
            tap((response) => this.updateEntityState(response))
        );
    }

    activationDesactivationAccount = (
        endpoint: 'form' | 'form/activityLogs',
        id: string,
        payload: any
    ): Observable<any> => {
        return this.put(`${endpoint}/activation-desactivation/${id}`, payload);
    }

    validateAccount = (id: string, validate: AccountValidationType): Observable<any> => {
        const payload = JSON.stringify(validate);
        return this.put(`account-validation/${id}`, payload);
    }

    validateUpdate = (id: string, validate: AccountValidationType): Observable<any> => {
        const payload = JSON.stringify(validate);
        return this.put(`account/${id}`, payload);
    }

    validateDisabled = (id: string, validate: AccountValidationType): Observable<any> => {
        const payload = JSON.stringify(validate);
        return this.put(`account-disabled/${id}`, payload);
    }

    validateBanned = (id: string, validate: AccountValidationType): Observable<any> => {
        const payload = JSON.stringify(validate);
        return this.put(`account-banned/${id}`, payload);
    }

    downloadAttachment(path: string): Observable<Blob> {
        const encodedPath = encodeURIComponent(path ?? '');
        return this._httpClient.get(`${environment.apiUrl}/form/downloadFile/${encodedPath}`, {
            responseType: 'blob'
        });
    }
}
