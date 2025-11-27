export class CompteTpme {
  // Informations générales
  raisonSociale: string;
  formeJuridique: string;
  identificationFiscale: string;
  numeroIdFisc: string;
  secteurActivite: string; // Liste déroulante : Agriculture, Autre, etc.
  autreSecteur?: string; // Obligatoire si secteurActivite = "Autre"
  dateCreation: string;

  // Informations de contact
  adresseSiegeSocial: string;
  emailEntreprise: string;
  numeroTelephone: string;

  // Informations sur le représentant légal
  nom: string;
  numeroPiece: string;
  fonction: string;
  caAnnuel: string;
  nbrEmploye: string;
  mainSrcRev: string;

  // Variables pour les photos
  idPhoto?: string;
  userPhoto?: string;

 public static constructorCompteTpme(data: any){
  return {
    raisonSociale: data?.raisonSociale,
    formeJuridique: data?.formeJuridique,
    identificationFiscale: data?.identificationFiscale,
    numeroIdFisc: data?.numeroIdFisc,
    secteurActivite: data?.secteurActivite,
    autreSecteur: data?.autreSecteur,
    dateCreation: data?.dateCreation,
    adresseSiegeSocial: data?.adresseSiegeSocial,
    emailEntreprise: data?.emailEntreprise,
    numeroTelephone: data?.numeroTelephone,
    nom: data?.nom,
    numeroPiece: data?.numeroPiece,
    fonction: data?.fonction,
    caAnnuel: data?.caAnnuel,
    nbrEmploye: data?.nbrEmploye,
    mainSrcRev: data?.mainSrcRev,
    idPhoto: data?.idPhoto,
    userPhoto: data?.userPhoto,
  };
 }
}
