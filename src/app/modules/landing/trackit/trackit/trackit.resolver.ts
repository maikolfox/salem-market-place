// File: resolver.ts.hbs
import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Resolve, RouterStateSnapshot } from '@angular/router';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { TrackitService } from './trackit.service';
import { AuthService } from 'app/core/auth/auth.service';
import { AuthUtils } from 'app/core/auth/auth.utils';





// @Injectable({
//   providedIn: 'root'
// })
// export class FormBuilderByIdResolver implements Resolve<any> {
//   constructor(private _trackitService: TrackitService) {}

//   resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<ResponseContrat> {
//     const id: string = route.params['id'];
//     return this._trackitService.getFormBuilderById(id);
//   }
// }

// @Injectable({
//   providedIn: 'root'
// })
// export class FormBuilderResolver implements Resolve<any> {
//   constructor(private _trackitService: TrackitService) {}

//   resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<ResponseContrat> {
//     return this._trackitService.getFormBuilders();
//   }
// }



@Injectable({
  providedIn: 'root'
})
export class LoanRequestResolver implements Resolve<any> {
  constructor(private _trackitService: TrackitService) {}
  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<any> {
    const idClient = route.paramMap.get('idClient') || '';
    //const sig = route.queryParamMap.get('sig');
    //console.log('Resolver fetched idClient:', idClient, 'and sig:', sig);

    return this._trackitService.getTrackitAuth(idClient);
    
  }
}


@Injectable({
  providedIn: 'root'
})
export class AccountSalemResolver implements Resolve<any> {
  constructor(
    private _trackitService: TrackitService,
    private _authService: AuthService
  ) {}
  
  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<any> {
    // Get idClient from parent route params
    const idClient = route.parent?.paramMap.get('id') || '';
    
    if (!idClient) {
      return of(null);
    }
    
    // Call getAccountSalem with idClient
    return this._trackitService.getAccountSalem(idClient).pipe(
      catchError((error) => {
        // Return null for 404 (account not found) or any other error
        if (error?.status === 404) {
          console.warn('Account not found:', idClient);
        } else {
          console.error('Error fetching account profile:', error);
        }
        return of(null);
      })
    );
  }
}