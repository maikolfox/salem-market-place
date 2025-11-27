import { Route } from '@angular/router';
import { LoansListComponent } from './pages/loans-list/loans-list.component';
import { LoanDetailComponent } from './pages/loan-detail/loan-detail.component';

export const marketplaceRoutes: Route[] = [
  {
    path: '',
    redirectTo: 'loans',
    pathMatch: 'full'
  },
  {
    path: 'loans',
    component: LoansListComponent
  },
  {
    path: 'loans/:id',
    component: LoanDetailComponent
  }
];

