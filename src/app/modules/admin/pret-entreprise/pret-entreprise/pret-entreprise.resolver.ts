// File: resolver.ts.hbs
import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Resolve, RouterStateSnapshot } from '@angular/router';
import { ResponseContrat } from 'app/modules/admin/common/contrat/response.type';
import { Observable } from 'rxjs';
import { PretEntrepriseService } from './pret-entreprise.service';

@Injectable({
  providedIn: 'root'
})
export class PretByIdResolver implements Resolve<any> {
  constructor(private _pretService: PretEntrepriseService) {}

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<ResponseContrat> {
    const id: string = route.params['id'];
    return this._pretService.getPretEntrepriseById(id);
  }
}

@Injectable({
  providedIn: 'root'
})
export class PretEntrepriseResolver implements Resolve<any> {
  constructor(private _pretService: PretEntrepriseService) {}

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<ResponseContrat> {
    return this._pretService.getPretEntreprises();
  }
}

