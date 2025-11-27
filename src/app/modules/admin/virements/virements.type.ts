enum TypeVirement {
    ponctuel = 'ponctuel',
    mensuel = 'mensuel',
    trimestriel = 'trimestriel',
    annuel = 'annuel'
}

enum NatureVirement {
    intraBank = 'intraBank',
    interBank = 'interBank'
}

export class Virement {


    dateEffet:string;
    dateFin:string
    typeVirement:TypeVirement; // ponctuel,permanent,mensuel,trimestriel,annuel 
    nombrePaiement:number;

    compteAdebiter:string;
    compteACrediter:string;
    
    codeAgence:string;
    codeBanque:string;
    cleRib:string;

    montant:string;
    dateVirement:string;
    nomClient:string;
    natureVirement:NatureVirement; // intraBank ; interBank
    /****info beneficiaire ****/
    nomBeneficiaire:string;
    bordereau:any; //fichier pdf
    motif:string;



    public static constructorVirement(data){

        let virement = new Virement();
        virement.dateEffet = data.dateEffet;
        virement.dateFin = data.dateFin;
        virement.typeVirement = data.typeVirement;
        virement.nombrePaiement = data.nombrePaiement;
        virement.compteAdebiter = data.compteAdebiter;
        virement.compteACrediter = data.compteACrediter;
        virement.montant = data.montant;
        virement.dateVirement = data?.dateVirement??null
        virement.nomClient = data.nomClient;
        virement.natureVirement = data.natureVirement;
        virement.nomBeneficiaire = data.nomBeneficiaire;
        virement.motif = data.motif;

        return virement;
    }
}