import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { 
  LoanProposal,
  ProposalList,
  ProposalFilters,
  CreateProposalRequest,
  UpdateProposalRequest
} from '../models/proposal.models';
import { environment } from 'environments/environment';

/**
 * Service pour la gestion des propositions de financement
 */
@Injectable({
  providedIn: 'root'
})
export class ProposalService {
  private readonly apiUrl = `${environment.apiUrl}/salem/marketplace/proposals`;

  constructor(private http: HttpClient) {}

  /**
   * Créer une proposition de financement en brouillon
   * @param request Données de la proposition
   * @returns Observable de la réponse
   */
  createProposal(request: CreateProposalRequest): Observable<{ message: string; idProposal: string }> {
    return this.http.post<{ message: string; idProposal: string }>(this.apiUrl, request);
  }

  /**
   * Récupère la liste des propositions de l'institution
   * @param filters Filtres de recherche
   * @returns Observable de la liste paginée
   */
  getProposals(filters: ProposalFilters = {}): Observable<ProposalList> {
    let params = new HttpParams();

    if (filters.status) {
      params = params.set('status', filters.status);
    }
    if (filters.idLoan) {
      params = params.set('idLoan', filters.idLoan);
    }
    if (filters.montantMin !== undefined && filters.montantMin !== null) {
      params = params.set('montantMin', filters.montantMin.toString());
    }
    if (filters.montantMax !== undefined && filters.montantMax !== null) {
      params = params.set('montantMax', filters.montantMax.toString());
    }
    if (filters.limit) {
      params = params.set('limit', filters.limit.toString());
    }
    if (filters.exclusiveStartKey) {
      params = params.set('exclusiveStartKey', filters.exclusiveStartKey);
    }
    if (filters.orderBy) {
      params = params.set('orderBy', filters.orderBy);
    }
    if (filters.year) {
      params = params.set('year', filters.year);
    }

    return this.http.get<ProposalList>(this.apiUrl, { params });
  }

  /**
   * Récupère les détails d'une proposition
   * @param id Identifiant de la proposition
   * @returns Observable de la proposition
   */
  getProposalById(id: string): Observable<LoanProposal> {
    return this.http.get<LoanProposal>(`${this.apiUrl}/${id}`);
  }

  /**
   * Met à jour une proposition (uniquement si status = BROUILLON)
   * @param id Identifiant de la proposition
   * @param data Données à mettre à jour
   * @returns Observable de la réponse
   */
  updateProposal(id: string, data: UpdateProposalRequest): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(`${this.apiUrl}/${id}`, data);
  }

  /**
   * Supprime une proposition (uniquement si status = BROUILLON)
   * @param id Identifiant de la proposition
   * @returns Observable de la réponse
   */
  deleteProposal(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/${id}`);
  }

  /**
   * Valide une proposition et envoie une notification à l'IMF
   * @param id Identifiant de la proposition
   * @returns Observable de la réponse
   */
  validateProposal(id: string): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.apiUrl}/${id}/validate`, {});
  }

  /**
   * Calcule automatiquement la mensualité selon la formule d'amortissement
   * @param montant Montant du prêt
   * @param tauxAnnuel Taux d'intérêt annuel (en pourcentage)
   * @param dureeEnMois Durée du prêt en mois
   * @returns Montant de la mensualité
   */
  calculateMensualite(montant: number, tauxAnnuel: number, dureeEnMois: number): number {
    if (!montant || !dureeEnMois || montant <= 0 || dureeEnMois <= 0) {
      return 0;
    }

    // Si le taux est 0, pas d'intérêts
    if (tauxAnnuel === 0) {
      return montant / dureeEnMois;
    }
    
    // Formule d'amortissement avec intérêts
    const tauxMensuel = tauxAnnuel / 100 / 12;
    const mensualite = (montant * tauxMensuel) / (1 - Math.pow(1 + tauxMensuel, -dureeEnMois));
    
    return Math.round(mensualite * 100) / 100;
  }

  /**
   * Calcule le montant total à rembourser
   * @param mensualite Montant de la mensualité
   * @param dureeEnMois Durée du prêt en mois
   * @returns Montant total
   */
  calculateMontantTotal(mensualite: number, dureeEnMois: number): number {
    if (!mensualite || !dureeEnMois || mensualite <= 0 || dureeEnMois <= 0) {
      return 0;
    }
    return Math.round(mensualite * dureeEnMois * 100) / 100;
  }
}

