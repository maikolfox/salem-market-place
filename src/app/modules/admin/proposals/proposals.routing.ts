import { Route } from '@angular/router';
import { ProposalsListComponent } from './pages/proposals-list/proposals-list.component';
import { ProposalDetailComponent } from './pages/proposal-detail/proposal-detail.component';
import { ProposalCreateComponent } from './pages/proposal-create/proposal-create.component';

export const proposalsRoutes: Route[] = [
  {
    path: '',
    component: ProposalsListComponent
  },
  {
    path: 'create/:loanId',
    component: ProposalCreateComponent
  },
  {
    path: ':id',
    component: ProposalDetailComponent
  },
  {
    path: ':id/edit',
    component: ProposalCreateComponent // Réutiliser le même composant pour edit
  }
];

