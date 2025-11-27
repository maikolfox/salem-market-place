// File: resolver.ts.hbs
import { Injectable } from '@angular/core';
import { Resolve, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { Observable } from 'rxjs';
import { FormBuilderService } from './form-builder.service';
import { ResponseContrat } from 'app/modules/admin/common/contrat/response.type';

@Injectable({
  providedIn: 'root'
})
export class FormBuilderByIdResolver implements Resolve<any> {
  constructor(private _formBuilderService: FormBuilderService) {}

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<ResponseContrat> {
    const id: string = route.params['id'];
    return this._formBuilderService.getFormBuilderById(id);
  }
}

@Injectable({
  providedIn: 'root'
})
export class FormBuilderResolver implements Resolve<any> {
  constructor(private _formBuilderService: FormBuilderService) {}

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<ResponseContrat> {
    return this._formBuilderService.getFormBuilders();
  }
}