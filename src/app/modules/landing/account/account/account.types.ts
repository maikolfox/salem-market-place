import { BaseEntity } from 'app/shared/admin-base';

/**
 * Account entity interface extending BaseEntity
 */
export interface Account extends BaseEntity {
  id: string | number;
  idClient: number;
  nom: string;
  prenom: string;
  localite: string;
  isCooperative: boolean;
  statut: string;
  emailDemandeur: string;
  processus: string;
  accountReference: string;
  dateCreation: Date | string;
  formType: string;
  idInstitution: string;
  accountType?: string;
}

/**
 * Account class for backward compatibility
 * @deprecated Use Account interface instead
 */
export class AccountClass {
  idClient: number;
  nom: string;
  prenom: string;
  localite: string;
  isCooperative: boolean;
  statut: string;
  emailDemandeur: string;
  processus: string;
  accountReference: string;
  dateCreation: Date;
  formType: string;
  idInstitution: string;

  public static constructorFormBuilder(data: any) {
    let response = {
      idClient: data.idClient || null,
      nom: data.nom || '',
      prenom: data.prenom || '',
      statut: data.statut || '',
      emailDemandeur: data.emailDemandeur || '',
      processus: data.processus || '',
      accountReference: data.accountReference || '',
      dateCreation: data.dateCreation ? new Date(data.dateCreation) : null,
      formType: data.formType || '',
      idInstitution: data.idInstitution || '',
      isCooperative: data?.isCooperative ?? false
    };
    return response;
  }
}