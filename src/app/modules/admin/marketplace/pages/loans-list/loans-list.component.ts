import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MarketplaceService } from '../../services/marketplace.service';
import { LoanMarketplace, MarketplaceFilters } from '../../models/marketplace.models';

@Component({
  selector: 'app-loans-list',
  templateUrl: './loans-list.component.html',
  styleUrls: ['./loans-list.component.scss']
})
export class LoansListComponent implements OnInit {
  loans: LoanMarketplace[] = [];
  loading = false;
  error: string | null = null;
  currentFilters: MarketplaceFilters = {};
  lastEvaluatedKey: any = null;
  hasMore = true;
  totalLoaded = 0;

  constructor(
    private marketplaceService: MarketplaceService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Initialiser les filtres avec l'année courante par défaut
    const currentYear = new Date().getFullYear().toString();
    this.currentFilters = {
      year: currentYear
    };
    this.loadLoans(this.currentFilters);
  }

  loadLoans(filters?: MarketplaceFilters): void {
    this.loading = true;
    this.error = null;
    this.totalLoaded = 0;

    const queryFilters = {
      ...filters,
      limit: 20
    };

    this.marketplaceService.getMarketplaceLoans(queryFilters).subscribe({
      next: (response) => {
        this.loans = response.datas;
        this.lastEvaluatedKey = response.metadata?.lastEvaluatedKey || null;
        this.hasMore = !!this.lastEvaluatedKey;
        this.totalLoaded = this.loans.length;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Erreur lors du chargement des opportunités';
        console.error(err);
        this.loading = false;
      }
    });
  }

  loadMore(): void {
    if (!this.hasMore || this.loading) return;

    this.loading = true;

    const queryFilters = {
      ...this.currentFilters,
      limit: 20,
      exclusiveStartKey: this.lastEvaluatedKey
    };

    this.marketplaceService.getMarketplaceLoans(queryFilters).subscribe({
      next: (response) => {
        this.loans = [...this.loans, ...response.datas];
        this.lastEvaluatedKey = response.metadata?.lastEvaluatedKey || null;
        this.hasMore = !!this.lastEvaluatedKey;
        this.totalLoaded = this.loans.length;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Erreur lors du chargement de plus d\'opportunités';
        console.error(err);
        this.loading = false;
      }
    });
  }

  onFiltersApplied(filters: MarketplaceFilters): void {
    this.currentFilters = filters;
    this.lastEvaluatedKey = null;
    this.loadLoans(filters);
  }

  onFiltersReset(): void {
    // Réinitialiser avec l'année courante par défaut
    const currentYear = new Date().getFullYear().toString();
    this.currentFilters = {
      year: currentYear
    };
    this.lastEvaluatedKey = null;
    this.loadLoans(this.currentFilters);
  }

  onViewLoanDetails(loanId: string): void {
    this.router.navigate(['/marketplace/loans', loanId]);
  }
}

