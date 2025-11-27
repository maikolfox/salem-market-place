import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatMomentDateModule } from '@angular/material-moment-adapter';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
import { FuseAlertModule } from '@fuse/components/alert';
import { BasicActionConfirmationComponent } from './basic-action-confirmation.component';



@NgModule({
  declarations: [
    BasicActionConfirmationComponent,
  ],
  imports: [
    CommonModule,
    MatTooltipModule,
    MatIconModule,
    FormsModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    FuseAlertModule, //NON REUTILISABLE DANS UN AUTRE PROJET
    MatDialogModule,
    MatMenuModule,
    MatMomentDateModule
  
  ],

  entryComponents: [
    BasicActionConfirmationComponent,
  ],

  exports:[
    BasicActionConfirmationComponent
  ]
  
})
export class BasicActionConfirmationModule { }

