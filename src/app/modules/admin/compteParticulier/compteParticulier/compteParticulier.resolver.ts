import { Injectable } from "@angular/core";
import { ActivatedRouteSnapshot, Resolve, Router, RouterStateSnapshot } from "@angular/router";
import { Observable } from "rxjs";
import { ResponseContrat } from "../../common/contrat/response.type";
import { CompteParticulierService } from "./compteParticulier.service";

@Injectable({
    providedIn: 'root'
  })
  export class CompteParticulierByIdResolver implements Resolve<any>
  {
    /**
     * Constructor
     */
    constructor(private _compteParticulierService: CompteParticulierService,

      private _router: Router
    ) {
    }
    // -----------------------------------------------------------------------------------------------------
    // @ Public methods
    // -----------------------------------------------------------------------------------------------------
    /**
     * Resolver
     *
     * @param route
     * @param state
     */
    resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<any> {
      return this._compteParticulierService.getById(route.params?.id);
    }
  }