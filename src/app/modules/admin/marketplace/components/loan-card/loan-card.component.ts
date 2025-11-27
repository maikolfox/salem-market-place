import { Component, Input, Output, EventEmitter } from '@angular/core';
import { LoanMarketplace } from '../../models/marketplace.models';

@Component({
  selector: 'app-loan-card',
  templateUrl: './loan-card.component.html',
  styleUrls: ['./loan-card.component.scss']
})
export class LoanCardComponent {
  @Input() loan: LoanMarketplace;
  @Output() viewDetails = new EventEmitter<string>();
  @Output() makeProposal = new EventEmitter<string>();

  getScoringColor(scoring: number): string {
    if (scoring >= 80) return 'text-green-600';
    if (scoring >= 60) return 'text-yellow-600';
    return 'text-red-600';
  }

  getScoringProgressColor(scoring: number): 'primary' | 'accent' | 'warn' {
    if (scoring >= 60) return 'primary';
    return 'warn';
  }

  /**
   * Normalise formType si c'est un objet DynamoDB
   */
  getFormType(): string {
    if (!this.loan?.formType) return '';
    if (typeof this.loan.formType === 'string') return this.loan.formType;
    if (this.loan.formType && typeof this.loan.formType === 'object') {
      // Si c'est un objet DynamoDB avec .S
      if ((this.loan.formType as any).S) {
        return (this.loan.formType as any).S;
      }
      // Sinon convertir en string
      return String(this.loan.formType);
    }
    return String(this.loan.formType);
  }

  /**
   * Normalise idClient si c'est un objet
   */
  getIdClient(): string {
    if (!this.loan?.idClient) return '';
    if (typeof this.loan.idClient === 'string') return this.loan.idClient;
    if (this.loan.idClient && typeof this.loan.idClient === 'object') {
      // Si c'est un objet DynamoDB avec .S
      if ((this.loan.idClient as any).S) {
        return (this.loan.idClient as any).S;
      }
      // Sinon convertir en string
      return String(this.loan.idClient);
    }
    return String(this.loan.idClient);
  }

  onViewDetails(): void {
    this.viewDetails.emit(this.loan.id);
  }

  onMakeProposal(): void {
    this.makeProposal.emit(this.loan.id);
  }

  onViewClient(event: Event): void {
    event.stopPropagation();
    const idClient = this.getIdClient();
    if (idClient) {
     // window.open(`/trackit/${idClient}`, '_blank');
     //window.location.href = `/trackit/?id=${idClient}`;
     window.location.href = `trackit/auth/${idClient}`;

    }
  }
}

