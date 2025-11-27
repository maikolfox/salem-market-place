import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatMomentDateModule } from '@angular/material-moment-adapter';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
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
import { SharedModule } from 'app/shared/shared.module';
import { CreateModule } from '../common/create/create.module';
import { DetailsModule } from '../common/details/details.module';
import { TableDataModule } from '../common/table-data/table-data.module';
import { formBuilderRoutes } from './form-builder.routing';
import { CreateFormComponent } from './form-builder/create/create.component';
import { DetailsFormComponent } from './form-builder/details/details.component';
import { FormBuilderComponent } from './form-builder/form-builder.component';
import { ListComponent } from './form-builder/list/list.component';
import { TimelineComponent } from "app/modules/admin/common/timeline/timeline.component";
import { CommonFormBuilderComponent } from "app/modules/admin/common/form-builder/common-form-builder.component";


@NgModule({
  declarations: [
    FormBuilderComponent,
    ListComponent,
    CreateFormComponent,
    DetailsFormComponent
  ],
  imports: [
    RouterModule.forChild(formBuilderRoutes),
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
    DetailsModule,
    ReactiveFormsModule,
    MatExpansionModule,
    MatProgressSpinnerModule,
    TimelineComponent,
    CommonFormBuilderComponent
]
})
export class FormBuilderModule { }