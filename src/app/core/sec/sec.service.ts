import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable()
export class SecService
{
    static permissions = {
        ROLE_CONSULT_PRET_PARTICULIER:"ConsulterDemandePretParticulier",
        ROLE_CONSULT_PRET_ENTREPRISE:"ConsulterDemandePretEntreprise",
        ROLE_PARAMETRE_FORMULAIRE:"ConsulterDemandePretEntreprise"
    };
    
    /**
     * Constructor
     */
    constructor(
        private _httpClient: HttpClient
    )
    {
    }

}
