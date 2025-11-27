export type ProposalStatus = 'BROUILLON' | 'EN_ATTENTE' | 'ACCEPTE' | 'REFUSE';

export interface ProposalAction {
  auteur: string;
  commentaire: string;
  isValide?: boolean;
  date: string;
  status: string;
}

export interface LoanProposal {
  id?: string;
  processus?: string;
  idInstitution: string;
  idInstitutionMarketplace?: string;
  idLoan: string;
  idClient: string;
  emailDemandeur?: string;
  formType?: string;
  data?: Record<string, any>;
  status?: ProposalStatus;
  montantFinancable?: number;
  propositionFinancement: number;
  tauxInteret: number;
  duree: number;
  mensualite?: number;
  montantTotal?: number;
  secteurActivite?: string;
  scoring?: number;
  scoringData?: Record<string, any>;
  dateCreation?: string;
  updatedAt?: string;
  commentaire?: string;
  actions?: ProposalAction[];
}

export interface ProposalFilters {
  status?: ProposalStatus;
  idLoan?: string;
  montantMin?: number;
  montantMax?: number;
  limit?: number;
  exclusiveStartKey?: string;
  year?: string;
  orderBy?: 'ASC' | 'DESC';
}

export interface ProposalListResponse {
  datas: LoanProposal[];
  metadata: {
    lastEvaluatedKey: string | null;
    count: number;
    limit: number;
  };
}

export interface CreateProposalRequest {
  idLoan: string;
  idInstitution: string;
  idClient: string;
  propositionFinancement: number;
  tauxInteret: number;
  duree: number;
  mensualite: number;
  montantTotal: number;
  commentaire?: string;
  secteurActivite?: string;
  formType?: string;
  data?: Record<string, any>;
}

export interface UpdateProposalRequest {
  propositionFinancement?: number;
  tauxInteret?: number;
  duree?: number;
  mensualite?: number;
  montantTotal?: number;
  commentaire?: string;
  data?: Record<string, any>;
}

