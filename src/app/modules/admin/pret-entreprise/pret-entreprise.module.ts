import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { MatMomentDateModule } from '@angular/material-moment-adapter';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatRippleModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatRadioModule } from '@angular/material/radio';
import { MatSelectModule } from '@angular/material/select';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterModule } from '@angular/router';
import { FuseAlertModule } from '@fuse/components/alert';
import { FuseFindByKeyPipeModule } from '@fuse/pipes/find-by-key';
import { SharedModule } from 'app/shared/shared.module';
import { BasicActionConfirmationModule } from '../common/basic-action-confirmation/basic-action-confirmation.module';
import { CreateModule } from '../common/create/create.module';
import { TableDataModule } from '../common/table-data/table-data.module';
import { institutionRoutes } from './pret-entreprise.routing';
import { DetailsComponent } from './pret-entreprise/details/details.component';
import { ListComponent } from './pret-entreprise/list/list.component';
import { PretEntrepriseComponent } from './pret-entreprise/pret-entreprise.component';
import { TimelineComponent } from "app/modules/admin/common/timeline/timeline.component";
import { StatusPillDirective } from '../common/table-data/directive/status-pill.directive';


@NgModule({
  declarations: [
    PretEntrepriseComponent,
    ListComponent,
    DetailsComponent
    
  ],
  imports: [
    RouterModule.forChild(institutionRoutes),
    CommonModule,
    MatButtonModule,
    MatCheckboxModule,
    MatDatepickerModule,
    MatDividerModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatMenuModule,
    MatMomentDateModule,
    MatProgressBarModule,
    MatRadioModule,
    MatRippleModule,
    MatSelectModule,
    MatSidenavModule,
    MatTableModule,
    MatTooltipModule,
    FuseFindByKeyPipeModule,
    SharedModule,
    FuseAlertModule,
    TableDataModule,
    CreateModule,
    BasicActionConfirmationModule,
    TimelineComponent
]
})
export class PretEntrepriseModule { }