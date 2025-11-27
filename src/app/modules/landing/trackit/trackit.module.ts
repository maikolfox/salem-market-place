import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatMomentDateModule } from '@angular/material-moment-adapter';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatChipsModule } from '@angular/material/chips';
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
import { TimelineComponent } from "app/modules/admin/common/timeline/timeline.component";
import { SharedModule } from 'app/shared/shared.module';
import { CreateModule } from '../../admin/common/create/create.module';
import { DetailsModule } from '../../admin/common/details/details.module';
import { TableDataModule } from '../../admin/common/table-data/table-data.module';
import { trackitRoutes } from './trackit.routing';
import { DetailsTrackitComponent } from './trackit/details/details.component';
import { ListComponent } from './trackit/list/list.component';
import { TrackitProfileCardComponent } from './trackit/profile-card/profile-card.component';
import { TrackitComponent } from './trackit/trackit.component';


@NgModule({
  declarations: [
    TrackitComponent,
    ListComponent,
    DetailsTrackitComponent,
    TrackitProfileCardComponent,
  ],
  imports: [
    RouterModule.forChild(trackitRoutes),
    CommonModule,
    MatButtonModule,
    MatCardModule,
    MatCheckboxModule,
    MatChipsModule,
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
]
})
export class TrackitModule { }