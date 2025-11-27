/**
 * Modèles TypeScript pour le Marketplace
 */

export interface LoanMarketplace {
  id: string;
  processus: string;
  idInstitution: string;
  idClient: string;
  formType: string;
  secteurActivite: string;
  marketplaceStatus: MarketplaceLoanStatus;
  originalStatus: string;
  scoring: number;
  scoringStatus: ScoringStatus;
  montantFinancable: number;
  montantDemande: number;
  dataPublique: DataPublique;
  dateCreation: string;
  dateDisponibilite: string;
  proposalNumber: number;
}

export type MarketplaceLoanStatus = 'DISPONIBLE' | 'EN_NEGOCIATION' | 'FINANCE';
export type ScoringStatus = 'NON_CALCULE' | 'EN_COURS' | 'TERMINE' | 'ECHOUE';

export interface DataPublique {
  montantDemande?: number;
  dureeCredit?: number;
  objectifPret?: string;
  typeActivite?: string;
  ancienneteActivite?: number;
  effectif?: number;
  chiffreAffaires?: number;
  [key: string]: any; // Pour les champs dynamiques
}

export interface MarketplaceFilters {
  secteurActivite?: string;
  scoringMin?: number;
  scoringMax?: number;
  montantMin?: number;
  montantMax?: number;
  marketplaceStatus?: MarketplaceLoanStatus;
  formType?: string;
  excludeOwnInstitution?: boolean;
  limit?: number;
  exclusiveStartKey?: any;
  orderBy?: 'ASC' | 'DESC';
  year?: string;
}

export interface MarketplaceLoanList {
  datas: LoanMarketplace[];
  metadata: Metadata;
}

export interface Metadata {
  lastEvaluatedKey: any;
  count: number;
  limit: number;
}

