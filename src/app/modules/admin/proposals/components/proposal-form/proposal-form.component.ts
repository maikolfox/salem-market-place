import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ProposalService } from '../../services/proposal.service';
import { CreateProposalRequest, LoanProposal } from '../../models/proposal.models';

@Component({
  selector: 'app-proposal-form',
  templateUrl: './proposal-form.component.html',
  styleUrls: ['./proposal-form.component.scss']
})
export class ProposalFormComponent implements OnInit {
  @Input() loan: any; // LoanMarketplace data
  @Input() proposal: LoanProposal | null = null; // For edit mode
  @Output() save = new EventEmitter<CreateProposalRequest>();
  @Output() cancel = new EventEmitter<void>();

  proposalForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private proposalService: ProposalService
  ) {}

  ngOnInit(): void {
    this.initializeForm();
    this.setupAutoCalculations();
  }

  private initializeForm(): void {
    this.proposalForm = this.fb.group({
      propositionFinancement: [
        this.proposal?.propositionFinancement || this.loan?.montantFinancable || 0,
        [Validators.required, Validators.min(1)]
      ],
      tauxInteret: [
        this.proposal?.tauxInteret || 0,
        [Validators.required, Validators.min(0)]
      ],
      duree: [
        this.proposal?.duree || 12,
        [Validators.required, Validators.min(1)]
      ],
      mensualite: [
        { value: this.proposal?.mensualite || 0, disabled: true }
      ],
      montantTotal: [
        { value: this.proposal?.montantTotal || 0, disabled: true }
      ],
      commentaire: [this.proposal?.commentaire || '']
    });
  }

  private setupAutoCalculations(): void {
    // Auto-calculate mensualite and montantTotal on value changes
    this.proposalForm.get('propositionFinancement').valueChanges.subscribe(() => this.calculate());
    this.proposalForm.get('tauxInteret').valueChanges.subscribe(() => this.calculate());
    this.proposalForm.get('duree').valueChanges.subscribe(() => this.calculate());

    // Initial calculation
    if (this.proposal) {
      this.calculate();
    }
  }

  private calculate(): void {
    const montant = this.proposalForm.get('propositionFinancement').value;
    const taux = this.proposalForm.get('tauxInteret').value;
    const duree = this.proposalForm.get('duree').value;

    if (montant && duree) {
      const mensualite = this.proposalService.calculateMensualite(montant, taux, duree);
      const montantTotal = this.proposalService.calculateMontantTotal(mensualite, duree);

      this.proposalForm.patchValue({
        mensualite,
        montantTotal
      }, { emitEvent: false });
    }
  }

  onSave(draft: boolean = true): void {
    if (this.proposalForm.valid) {
      const formValue = this.proposalForm.getRawValue();
      
      const request: CreateProposalRequest = {
        idLoan: this.loan.id,
        idInstitution: this.loan.idInstitution,
        idClient: this.loan.idClient,
        propositionFinancement: formValue.propositionFinancement,
        tauxInteret: formValue.tauxInteret,
        duree: formValue.duree,
        mensualite: formValue.mensualite,
        montantTotal: formValue.montantTotal,
        commentaire: formValue.commentaire,
        secteurActivite: this.loan.secteurActivite,
        formType: this.loan.formType
      };

      this.save.emit(request);
    }
  }

  onCancel(): void {
    this.cancel.emit();
  }

  get maxFinancable(): number {
    return this.loan?.montantFinancable || 0;
  }
}

