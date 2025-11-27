import { Component, Input } from '@angular/core';
import { ProposalStatus } from '../../models/proposal.models';

@Component({
  selector: 'app-proposal-status-badge',
  templateUrl: './proposal-status-badge.component.html',
  styleUrls: ['./proposal-status-badge.component.scss']
})
export class ProposalStatusBadgeComponent {
  @Input() status: ProposalStatus;

  getStatusColor(): string {
    switch (this.status) {
      case 'BROUILLON':
        return 'bg-gray-500';
      case 'EN_ATTENTE':
        return 'bg-orange-500';
      case 'ACCEPTE':
        return 'bg-green-500';
      case 'REFUSE':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  }

  getStatusLabel(): string {
    return this.status?.replace('_', ' ') || '';
  }
}

