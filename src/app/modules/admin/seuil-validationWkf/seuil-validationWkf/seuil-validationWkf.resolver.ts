import { Injectable } from "@angular/core";
import { Resolve } from "@angular/router";
import { Observable } from "rxjs";
import { ResponseContrat } from "../../common/contrat/response.type";
import { SeuilValidationWkfService } from "./seuil-validationWkf.service";

@Injectable({
    providedIn: 'root'
  })
  export class SeuilValidationWkfResolver implements Resolve<any>
  {
    /**
     * Constructor
     */
    constructor(private _seuilValidationWkfService: SeuilValidationWkfService) {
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
    resolve(): Observable<ResponseContrat> {
      return this._seuilValidationWkfService.getBanques();
    }
  }