import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { MatMomentDateModule } from '@angular/material-moment-adapter';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatDialogModule } from '@angular/material/dialog';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatRadioModule } from '@angular/material/radio';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Route, RouterModule } from '@angular/router';
import { FuseAlertModule } from '@fuse/components/alert';
import { FuseFindByKeyPipeModule } from '@fuse/pipes/find-by-key';
import { ApexOptions } from 'apexcharts';
import { HomeComponent } from 'app/modules/admin/home/home.component';
import { SharedModule } from 'app/shared/shared.module';
import { Subject } from 'rxjs';
import { DashBoardRoutes } from './dashboard.routing';
import { MatNativeDateModule } from '@angular/material/core';
import { DashboardComponent } from './dashboard/dashboard.component';
import { QuickChatModule } from "../../../layout/common/quick-chat/quick-chat.module";
import { MessagesModule } from "../../../layout/common/messages/messages.module";
import { MatTabGroup } from '@angular/material/tabs';
import { NgApexchartsModule } from "ng-apexcharts";

const exampleRoutes: Route[] = [
    {
        path     : '',
        component: DashboardComponent
    }
];

@NgModule({
    declarations: [
        DashboardComponent
    ],
    imports: [
        CommonModule,
        SharedModule,
        CommonModule,
        MatButtonModule,
        MatCheckboxModule,
        MatDatepickerModule,
        MatDividerModule,
        MatDialogModule,
        MatFormFieldModule,
        MatIconModule,
        NgApexchartsModule,
        MatInputModule,
        MatMenuModule,
        MatPaginatorModule,
        MatMomentDateModule,
        MatProgressBarModule,
        MatRadioModule,
        MatTableModule,
        MatTooltipModule,
       // FuseFindByKeyPipeModule,
        MatAutocompleteModule,
       // FuseAlertModule,
        MatFormFieldModule,
        MatDatepickerModule,
        MatNativeDateModule,
        RouterModule.forChild(DashBoardRoutes),
       // QuickChatModule,
       // MessagesModule
    ]
})
export class DashboardModule
{

}
