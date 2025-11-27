// File: resolver.ts.hbs
import { Injectable } from '@angular/core';
import { Resolve, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { Observable } from 'rxjs';
import { InstitutionService } from './institution.service';
import { ResponseContrat } from 'app/modules/admin/common/contrat/response.type';

@Injectable({
  providedIn: 'root'
})
export class InstitutionByIdResolver implements Resolve<any> {
  constructor(private _institutionService: InstitutionService) {}

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<ResponseContrat> {
    const id: string = route.params['id'];
    return this._institutionService.getInstitutionById(id);
  }
}

@Injectable({
  providedIn: 'root'
})
export class InstitutionResolver implements Resolve<any> {
  constructor(private _institutionService: InstitutionService) {}

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<ResponseContrat> {
    return this._institutionService.getInstitutions();
  }
}