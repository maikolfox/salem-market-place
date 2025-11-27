import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSliderModule } from '@angular/material/slider';
import { MatChipsModule } from '@angular/material/chips';
import { MatCardModule } from '@angular/material/card';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatBadgeModule } from '@angular/material/badge';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatCheckboxModule } from '@angular/material/checkbox';

import { marketplaceRoutes } from './marketplace.routing';
import { LoansListComponent } from './pages/loans-list/loans-list.component';
import { LoanDetailComponent } from './pages/loan-detail/loan-detail.component';
import { LoanCardComponent } from './components/loan-card/loan-card.component';
import { LoanFiltersComponent } from './components/loan-filters/loan-filters.component';

@NgModule({
  declarations: [
    LoansListComponent,
    LoanDetailComponent,
    LoanCardComponent,
    LoanFiltersComponent
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(marketplaceRoutes),
    ReactiveFormsModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatSliderModule,
    MatChipsModule,
    MatCardModule,
    MatProgressBarModule,
    MatBadgeModule,
    MatTooltipModule,
    MatProgressSpinnerModule,
    MatCheckboxModule
  ]
})
export class MarketplaceModule { }

