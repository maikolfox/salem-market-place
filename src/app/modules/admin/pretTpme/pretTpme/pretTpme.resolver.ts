import { Injectable } from "@angular/core";
import { ActivatedRouteSnapshot, Resolve, Router, RouterStateSnapshot } from "@angular/router";
import { Observable } from "rxjs";
import { ResponseContrat } from "../../common/contrat/response.type";
import { PretTpme } from "./pretTpme.types";
import { PretTpmeService } from "./pretTpme.service";

@Injectable({
    providedIn: 'root'
  })
  export class PretTpmeByIdResolver implements Resolve<any>
  {
    /**
     * Constructor
     */
    constructor(private _pretTpmeService: PretTpmeService,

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
      return this._pretTpmeService.getById(route.params?.id);
    }
  }