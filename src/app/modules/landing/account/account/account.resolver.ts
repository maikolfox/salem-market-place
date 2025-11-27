// File: resolver.ts.hbs
import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Resolve, RouterStateSnapshot } from '@angular/router';
import { ResponseContrat } from 'app/modules/admin/common/contrat/response.type';
import { Observable } from 'rxjs';
import { AccountService } from './account.service';

@Injectable({
  providedIn: 'root'
})
export class AccountByIdResolver implements Resolve<any> {
  constructor(private _accountService: AccountService) {}

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<ResponseContrat> {
    const id: string = route.params['id'];
    return this._accountService.getAccountById(id);
  }
}

// @Injectable({
//   providedIn: 'root'
// })
// export class AccountResolver implements Resolve<any> {
//   constructor(private _accountService: AccountService) {}

//   resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<ResponseContrat> {
//     return this._accountService.getAccounts();
//   }
// }