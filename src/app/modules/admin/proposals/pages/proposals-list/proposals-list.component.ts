import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ProposalService } from '../../services/proposal.service';
import { LoanProposal, ProposalStatus } from '../../models/proposal.models';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';

@Component({
  selector: 'app-proposals-list',
  templateUrl: './proposals-list.component.html',
  styleUrls: ['./proposals-list.component.scss']
})
export class ProposalsListComponent implements OnInit {
  proposals: LoanProposal[] = [];
  loading = false;
  error: string | null = null;
  selectedStatus: ProposalStatus | null = null;
  
  displayedColumns: string[] = ['id', 'secteurActivite', 'propositionFinancement', 'tauxInteret', 'duree', 'status', 'dateCreation', 'actions'];

  statusOptions: ProposalStatus[] = ['BROUILLON', 'EN_ATTENTE', 'ACCEPTE', 'REFUSE'];

  constructor(
    private proposalService: ProposalService,
    private router: Router,
    private snackBar: MatSnackBar,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.loadProposals();
  }

  loadProposals(status?: ProposalStatus): void {
    this.loading = true;
    this.error = null;

    const filters = status ? { status, limit: 50 } : { limit: 50 };

    this.proposalService.getProposals(filters).subscribe({
      next: (response) => {
        this.proposals = response.datas;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Erreur lors du chargement des propositions';
        console.error(err);
        this.loading = false;
      }
    });
  }

  onStatusFilter(status: ProposalStatus | null): void {
    this.selectedStatus = status;
    if (status) {
      this.loadProposals(status);
    } else {
      this.loadProposals();
    }
  }

  onView(proposal: LoanProposal): void {
    this.router.navigate(['/proposals', proposal.id]);
  }

  onEdit(proposal: LoanProposal): void {
    if (proposal.status === 'BROUILLON') {
      this.router.navigate(['/proposals', proposal.id, 'edit']);
    }
  }

  onDelete(proposal: LoanProposal): void {
    if (proposal.status !== 'BROUILLON') {
      this.snackBar.open('Seules les propositions en brouillon peuvent être supprimées', 'Fermer', {
        duration: 3000
      });
      return;
    }

    if (confirm('Êtes-vous sûr de vouloir supprimer cette proposition ?')) {
      this.proposalService.deleteProposal(proposal.id).subscribe({
        next: () => {
          this.snackBar.open('Proposition supprimée avec succès', 'Fermer', {
            duration: 3000
          });
          this.loadProposals(this.selectedStatus);
        },
        error: (err) => {
          this.snackBar.open('Erreur lors de la suppression', 'Fermer', {
            duration: 3000
          });
          console.error(err);
        }
      });
    }
  }

  onValidate(proposal: LoanProposal): void {
    if (proposal.status !== 'BROUILLON') {
      this.snackBar.open('Seules les propositions en brouillon peuvent être validées', 'Fermer', {
        duration: 3000
      });
      return;
    }

    if (confirm('Êtes-vous sûr de vouloir valider et envoyer cette proposition à l\'IMF ?')) {
      this.proposalService.validateProposal(proposal.id).subscribe({
        next: () => {
          this.snackBar.open('Proposition validée et envoyée à l\'IMF', 'Fermer', {
            duration: 3000,
            panelClass: ['success-snackbar']
          });
          this.loadProposals(this.selectedStatus);
        },
        error: (err) => {
          this.snackBar.open('Erreur lors de la validation', 'Fermer', {
            duration: 3000,
            panelClass: ['error-snackbar']
          });
          console.error(err);
        }
      });
    }
  }

  canEdit(proposal: LoanProposal): boolean {
    return proposal.status === 'BROUILLON';
  }

  canDelete(proposal: LoanProposal): boolean {
    return proposal.status === 'BROUILLON';
  }

  canValidate(proposal: LoanProposal): boolean {
    return proposal.status === 'BROUILLON';
  }
}

