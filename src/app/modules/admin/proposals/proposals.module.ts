import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatTableModule } from '@angular/material/table';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialogModule } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatMenuModule } from '@angular/material/menu';

import { proposalsRoutes } from './proposals.routing';
import { ProposalsListComponent } from './pages/proposals-list/proposals-list.component';
import { ProposalDetailComponent } from './pages/proposal-detail/proposal-detail.component';
import { ProposalCreateComponent } from './pages/proposal-create/proposal-create.component';
import { ProposalFormComponent } from './components/proposal-form/proposal-form.component';
import { ProposalStatusBadgeComponent } from './components/proposal-status-badge/proposal-status-badge.component';

@NgModule({
  declarations: [
    ProposalsListComponent,
    ProposalDetailComponent,
    ProposalCreateComponent,
    ProposalFormComponent,
    ProposalStatusBadgeComponent
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(proposalsRoutes),
    ReactiveFormsModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatTableModule,
    MatChipsModule,
    MatDialogModule,
    MatTooltipModule,
    MatCardModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatMenuModule
  ]
})
export class ProposalsModule { }

