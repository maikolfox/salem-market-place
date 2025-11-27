import { Injectable } from "@angular/core";
import { Resolve } from "@angular/router";
import { Observable } from "rxjs";
import { ResponseContrat } from "../../common/contrat/response.type";
import { PalierMontantVirService } from "./paliermontantvir.service";

@Injectable({
    providedIn: 'root'
  })
  export class PalierMontantVirsResolver implements Resolve<any>
  {
    /**
     * Constructor
     */
    constructor(private _paliermontantvirService: PalierMontantVirService) {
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
      return this._paliermontantvirService.getPalierMontantVirs();
    }
  }