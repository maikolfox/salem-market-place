import { Component, Inject, ViewEncapsulation } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { fuseAnimations } from '@fuse/animations';
import { FuseAlertType } from '@fuse/components/alert';
import { FuseConfirmationService } from '@fuse/services/confirmation';
import { Utils } from 'app/modules/admin/common/utils/utils';
import { DetailsService } from '../details/details.service';
import { BasicActionConfirmation } from './types/basic-actions-confirmation.type';
// import { DetailsService } from '../details.service';


@Component({
  selector: 'basic-confirmation-confirmation',
  templateUrl: './basic-action-confirmation.component.html',
  encapsulation: ViewEncapsulation.None,
  animations   : fuseAnimations
})
export class BasicActionConfirmationComponent {

  /** Alert */
  alert: { type: FuseAlertType; message: string } = {
    type: 'success',
    message: ''
  };
  showAlert: boolean = false;
  isLoading: boolean = false;
  confirmationFormGroup:FormGroup
  constructor(
    private _dialog: MatDialogRef<BasicActionConfirmationComponent>,
    private _detailsService: DetailsService,
    private _fuseConfirmationService: FuseConfirmationService,
    private _formBuilder: FormBuilder,
    @Inject(MAT_DIALOG_DATA) public data: BasicActionConfirmation) { 

      this.confirmationFormGroup = this._formBuilder.group({
        commentaire: [""], //
      });

    }



  closeModal(): void {
    this._dialog.close();
  }

  handleResponse(response: any): void {
    this._dialog.close({ actionExecuted: true });
    this.alert = {
      type: 'success',
      message: response?.message || "Opération effectuée."
    };
    this.showAlert = true;
    this.isLoading = false;
    
    this.openNotifyDialog();
  }
  
  handleError(error: any): void {
    console.error('Error : ', JSON.stringify(error));
    this.alert = { type: 'error', message: error.error?.message || error.error };
    this.showAlert = true;
    this.isLoading = false;
  }


  runAction(): void {
      // Hide the alert
      this.showAlert = false;
      this.isLoading = true;
      this.data.payload.commentaire=this.confirmationFormGroup.get('commentaire')?.value

    if (this.data.serviceMethod) {
      
      // Call the service method if it exists
      this.data.serviceMethod(this.data.id, this.data.payload).subscribe({
        next: (response: any) => {
          this.handleResponse(response);
        },
        error: (error: any) => {
          this.handleError(error);
        },
        complete: () => {
          this.isLoading = false;
          this.closeModal();
        }
      });
    }
    
    //Appeler le service de création
    if(this.data.actionType === 'create' && this.data.serviceMethodCreate) {

      this.data.serviceMethodCreate(this.data.payload).subscribe({
        next: (response: any) => {
          this.handleResponse(response);
        },
        error: (error: any) => {
          this.handleError(error);
        },
        complete: () => {
          this.isLoading = false;
          this.closeModal();
        }
      });
    }
    //Appeler le service de mise à jour
    if (this.data.actionType === 'update' && this.data.serviceMethod ) {
      
      // Call the service method if it exists
      this.data.serviceMethod(this.data.id, this.data.payload).subscribe({
        next: (response: any) => {
          this.handleResponse(response);
        },
        error: (error: any) => {
          this.handleError(error);
        },
        complete: () => {
          this.isLoading = false;
          this.closeModal();
        }
      });
    } 
    
    if(!this.data.serviceMethod && !this.data.serviceMethodCreate) {
      // Handle case where serviceMethod is not provided
      console.log('No service method provided, closing dialog.');
      this.closeModal();
    }
    
  }

  async openNotifyDialog(): Promise<void> {
    // Open the dialog and save the reference of it
    const notifyDialog = this._fuseConfirmationService.open(
      {
        "title": `<h1 class="mb-4 text-xl text-center font-extrabold tracking-tight leading-none text-gray-900 md:text-2xl lg:text-3xl dark:text-white"> Succès </h1>`,
        "message": `<span>Operation effectuée avec succès.</span>
                    <br>
                    <mat-icon class="icon-size-25" [color]="'primary'" [svgIcon]="'heroicons_outline:badge-check'"></mat-icon>`,
        "icon": {
          "show": true,
          "name": "heroicons_outline:exclamation",
          "color": "primary"
        },
        "actions": {
          "confirm": {
            "show": false,
            "label": "Executer",
            "color": "warn"
          },
          "cancel": {
            "show": false,
            "label": "Fermer"
          }
        },
        "dismissible": true
      }
    );

    await Utils.delay(1500);

    notifyDialog.close();
    
  }

}
