import { Injectable } from "@angular/core";
import { Resolve } from "@angular/router";
import { Observable } from "rxjs";
import { ResponseContrat } from "../../common/contrat/response.type";
import { BanqueService } from "./banque.service";

@Injectable({
    providedIn: 'root'
  })
  export class BanqueResolver implements Resolve<any>
  {
    /**
     * Constructor
     */
    constructor(private _banqueService: BanqueService) {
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
      return this._banqueService.getBanques();
    }
  }