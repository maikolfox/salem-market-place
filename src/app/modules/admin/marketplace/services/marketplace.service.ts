import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { 
  LoanMarketplace, 
  MarketplaceLoanList,
  MarketplaceFilters 
} from '../models/marketplace.models';
import { environment } from 'environments/environment';

/**
 * Service pour la gestion du marketplace de demandes de financement
 */
@Injectable({
  providedIn: 'root'
})
export class MarketplaceService {
  private readonly apiUrl = `${environment.apiUrl}/loans`;

  constructor(private http: HttpClient) {}

  /**
   * Récupère la liste des demandes de financement disponibles sur le marketplace
   * @param filters Filtres de recherche
   * @returns Observable de la liste paginée
   */
  getMarketplaceLoans(filters: MarketplaceFilters = {}): Observable<MarketplaceLoanList> {
    let params = new HttpParams();

    // Ajouter les filtres comme query parameters
    if (filters.secteurActivite) {
      params = params.set('secteurActivite', filters.secteurActivite);
    }
    if (filters.scoringMin !== undefined && filters.scoringMin !== null) {
      params = params.set('scoringMin', filters.scoringMin.toString());
    }
    if (filters.scoringMax !== undefined && filters.scoringMax !== null) {
      params = params.set('scoringMax', filters.scoringMax.toString());
    }
    if (filters.montantMin !== undefined && filters.montantMin !== null) {
      params = params.set('montantMin', filters.montantMin.toString());
    }
    if (filters.montantMax !== undefined && filters.montantMax !== null) {
      params = params.set('montantMax', filters.montantMax.toString());
    }
    if (filters.marketplaceStatus) {
      params = params.set('marketplaceStatus', filters.marketplaceStatus);
    }
    if (filters.formType) {
      params = params.set('formType', filters.formType);
    }
    if (filters.excludeOwnInstitution !== undefined) {
      params = params.set('excludeOwnInstitution', filters.excludeOwnInstitution.toString());
    }
    if (filters.limit) {
      params = params.set('limit', filters.limit.toString());
    }
    if (filters.exclusiveStartKey) {
      // Convertir l'objet en string JSON pour l'envoi via query params
      const keyString = typeof filters.exclusiveStartKey === 'string' 
        ? filters.exclusiveStartKey 
        : JSON.stringify(filters.exclusiveStartKey);
      params = params.set('exclusiveStartKey', keyString);
    }
    if (filters.orderBy) {
      params = params.set('orderBy', filters.orderBy);
    }
    if (filters.year) {
      params = params.set('year', filters.year);
    }

    return this.http.get<MarketplaceLoanList>(this.apiUrl, { params });
  }

  /**
   * Récupère les détails d'une demande de financement sur le marketplace
   * @param id Identifiant de la demande
   * @returns Observable de la demande
   */
  getMarketplaceLoanById(id: string): Observable<LoanMarketplace> {
    return this.http.get<LoanMarketplace>(`${this.apiUrl}/${id}`);
  }
}

