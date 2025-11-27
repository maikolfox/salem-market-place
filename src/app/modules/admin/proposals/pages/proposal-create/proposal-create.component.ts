import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ProposalService } from '../../services/proposal.service';
import { MarketplaceService } from '../../../marketplace/services/marketplace.service';
import { CreateProposalRequest } from '../../models/proposal.models';
import { LoanMarketplace } from '../../../marketplace/models/marketplace.models';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-proposal-create',
  templateUrl: './proposal-create.component.html',
  styleUrls: ['./proposal-create.component.scss']
})
export class ProposalCreateComponent implements OnInit {
  loan: LoanMarketplace | null = null;
  loading = false;
  error: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private proposalService: ProposalService,
    private marketplaceService: MarketplaceService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    const loanId = this.route.snapshot.paramMap.get('loanId');
    if (loanId) {
      this.loadLoan(loanId);
    }
  }

  loadLoan(loanId: string): void {
    this.loading = true;
    this.marketplaceService.getMarketplaceLoanById(loanId).subscribe({
      next: (loan) => {
        this.loan = loan;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Erreur lors du chargement de l\'opportunité';
        console.error(err);
        this.loading = false;
      }
    });
  }

  onSave(proposal: CreateProposalRequest): void {
    this.loading = true;
    
    this.proposalService.createProposal(proposal).subscribe({
      next: (response) => {
        this.snackBar.open('Proposition créée avec succès en brouillon', 'Fermer', {
          duration: 3000,
          panelClass: ['success-snackbar']
        });
        this.router.navigate(['/proposals']);
      },
      error: (err) => {
        this.snackBar.open('Erreur lors de la création de la proposition', 'Fermer', {
          duration: 5000,
          panelClass: ['error-snackbar']
        });
        console.error(err);
        this.loading = false;
      }
    });
  }

  onCancel(): void {
    this.router.navigate(['/marketplace/loans', this.loan?.id]);
  }
}

