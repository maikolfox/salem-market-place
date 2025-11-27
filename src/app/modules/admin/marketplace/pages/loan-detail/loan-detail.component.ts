import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MarketplaceService } from '../../services/marketplace.service';
import { LoanMarketplace } from '../../models/marketplace.models';

@Component({
  selector: 'app-loan-detail',
  templateUrl: './loan-detail.component.html',
  styleUrls: ['./loan-detail.component.scss']
})
export class LoanDetailComponent implements OnInit {
  loan: LoanMarketplace | null = null;
  loading = false;
  error: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private marketplaceService: MarketplaceService
  ) {}

  ngOnInit(): void {
    const loanId = this.route.snapshot.paramMap.get('id');
    if (loanId) {
      this.loadLoanDetails(loanId);
    }
  }

  loadLoanDetails(loanId: string): void {
    this.loading = true;
    this.error = null;

    this.marketplaceService.getMarketplaceLoanById(loanId).subscribe({
      next: (loan) => {
        this.loan = loan;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Erreur lors du chargement des détails de l\'opportunité';
        console.error(err);
        this.loading = false;
      }
    });
  }

  getScoringColor(scoring: number): string {
    if (scoring >= 80) return 'text-green-600';
    if (scoring >= 60) return 'text-yellow-600';
    return 'text-red-600';
  }

  onMakeProposal(): void {
    if (this.loan) {
      this.router.navigate(['/proposals/create', this.loan.id]);
    }
  }

  onBack(): void {
    this.router.navigate(['/marketplace/loans']);
  }
}

