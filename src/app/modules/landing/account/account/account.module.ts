import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatMomentDateModule } from '@angular/material-moment-adapter';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDialogModule } from '@angular/material/dialog';
import { MatRippleModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatDividerModule } from '@angular/material/divider';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatRadioModule } from '@angular/material/radio';
import { MatSelectModule } from '@angular/material/select';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterModule } from '@angular/router';
import { FuseAlertModule } from '@fuse/components/alert';
import { FuseFindByKeyPipeModule } from '@fuse/pipes/find-by-key';
import { CommonFormBuilderComponent } from 'app/modules/admin/common/form-builder/common-form-builder.component';
import { TimelineComponent } from 'app/modules/admin/common/timeline/timeline.component';
import { SharedModule } from 'app/shared/shared.module';
import { CreateModule } from '../common/create/create.module';
import { DetailsModule } from '../common/details/details.module';
import { TableDataModule } from '../common/table-data/table-data.module';
import { SafePipe } from '../common/pipe/safe.pipe';
import { AccountComponent } from './account/account.component';
import { accountRoutes } from './account.routing';
import { DetailsAccountComponent } from './account/details/details.component';
import { ListComponent } from './account/list/list.component';
import { SalemCardComponent } from './account/salem-card/salem-card.component';
import { AttachmentViewerComponent } from 'app/modules/admin/common/attachment-viewer/attachment-viewer.component';

@NgModule({
  declarations: [
    AccountComponent,
    ListComponent,
    DetailsAccountComponent
  ],
  imports: [
    RouterModule.forChild(accountRoutes),
    CommonModule,
    MatButtonModule,
    MatCheckboxModule,
    MatDatepickerModule,
    MatDialogModule,
    MatDividerModule,
    MatExpansionModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatMenuModule,
    MatMomentDateModule,
    MatProgressBarModule,
    MatProgressSpinnerModule,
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
    DetailsModule,
    ReactiveFormsModule,
    SalemCardComponent,
    CommonFormBuilderComponent,
    TimelineComponent,
    SafePipe
  ]
})
export class AccountModule {}
