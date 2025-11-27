import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ProposalService } from '../../services/proposal.service';
import { LoanProposal } from '../../models/proposal.models';

@Component({
  selector: 'app-proposal-detail',
  templateUrl: './proposal-detail.component.html',
  styleUrls: ['./proposal-detail.component.scss']
})
export class ProposalDetailComponent implements OnInit {
  proposal: LoanProposal | null = null;
  loading = false;
  error: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private proposalService: ProposalService
  ) {}

  ngOnInit(): void {
    const proposalId = this.route.snapshot.paramMap.get('id');
    if (proposalId) {
      this.loadProposal(proposalId);
    }
  }

  loadProposal(proposalId: string): void {
    this.loading = true;
    this.error = null;

    this.proposalService.getProposalById(proposalId).subscribe({
      next: (proposal) => {
        this.proposal = proposal;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Erreur lors du chargement de la proposition';
        console.error(err);
        this.loading = false;
      }
    });
  }

  onBack(): void {
    this.router.navigate(['/proposals']);
  }

  canEdit(): boolean {
    return this.proposal?.status === 'BROUILLON';
  }
}

