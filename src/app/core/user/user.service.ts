import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { User } from 'app/core/user/user.types';
import { Observable, ReplaySubject } from 'rxjs';
import { AuthUtils } from '../auth/auth.utils';

@Injectable({
    providedIn: 'root'
})
export class UserService
{
    private _user: ReplaySubject<User> = new ReplaySubject<User>(1);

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
     * getter for id token
     */
    get idToken(): string {
        return localStorage.getItem('accessToken') ?? '';
    }

    /**
     * Setter & getter for user
     *
     * @param value
     */
    set user(value: User)
    {
        // Store the value
        this._user.next(value);
    }

    get user$(): Observable<User>
    {
        return this._user.asObservable();
    }

    // -----------------------------------------------------------------------------------------------------
    // @ Public methods
    // -----------------------------------------------------------------------------------------------------

    /**
     * Get the current logged in user data
     */
    get(): Observable<User>
    {
        return new Observable<User>((subscriber) => {
            // Check if token exists and is valid format
            if (!this.idToken || this.idToken === '' || this.idToken.split('.').length !== 3) {
                // No token or invalid format - return error (will be caught by resolver)
                subscriber.error(new Error('No valid token available'));
                return;
            }

            try {
                const decodedToken = AuthUtils._decodeToken(this.idToken);
                
                // Check if decodedToken is null or invalid
                if (!decodedToken) {
                    subscriber.error(new Error('Invalid token'));
                    return;
                }

                let user = {
                    id:  decodedToken['id'] || '',
                    nom:  decodedToken['nom'] || '',
                    name: decodedToken['nom'] || '', // name is alias of nom
                    prenom:  decodedToken['prenom'] || '',
                    email:  decodedToken['email'] || '',
                    roles: decodedToken['cognito:groups'] ?? [],
                    fonction: decodedToken['fonction'] || '',
                    change_password: true //:decodedToken["change_password"]=="True",
                } as User;
                this._user.next(user);
                subscriber.next(user);
                subscriber.complete();
            } catch (error) {
                console.error('Error decoding token:', error);
                subscriber.error(error);
            }
        })
    }
    /**
     * Get the current logged in user data
     */
    //  get(): Observable<User>
    //  {
    //      return this._httpClient.get<User>('api/common/user').pipe(
    //          tap((user) => {
    //              this._user.next(user);
    //          })
    //      );
    //  }

    /**
     * Update the user
     *
     * @param user
     */
    // update(user: User): Observable<any>
    // {
    //     return this._httpClient.patch<User>('api/common/user', {user}).pipe(
    //         map((response) => {
    //             this._user.next(response);
    //         })
    //     );
    // }
}
