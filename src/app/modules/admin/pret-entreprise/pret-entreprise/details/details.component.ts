import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatDrawer } from '@angular/material/sidenav';
import { ActivatedRoute, Router } from '@angular/router';
import { BasicActionConfirmationComponent } from 'app/modules/admin/common/basic-action-confirmation/basic-action-confirmation.component';
import { BasicActionConfirmation } from 'app/modules/admin/common/basic-action-confirmation/types/basic-actions-confirmation.type';
import { DetailsService } from 'app/modules/admin/common/details/details.service';
import { TableDataService } from 'app/modules/admin/common/table-data/table-data.services';
import { Subscription } from 'rxjs';
import { PretEntrepriseService } from '../pret-entreprise.service';
import { STATUS_FORMAT_MAP } from '../status';

@Component({
  selector: 'app-form-detail',
  templateUrl: './details.component.html',
  styleUrls: ['./details.component.scss']
})
export class DetailsComponent implements OnInit {
  

  response: any;
  private routeSub!: Subscription;
  @Input() matDrawer!:MatDrawer;
  openIndex: number | null = null;
  error = false;
  errorStatus: number | null = null;
  staticDatas: { label: string; value: any }[] = [];
  statusFormatMap = STATUS_FORMAT_MAP
  statusClass="";


  validateActionConfirmation: BasicActionConfirmation = {
    title: 'Valider',
    label: 'Voulez-vous valider cette demande ?',
    color: 'warn',
    icon: 'heroicons_outline:check-circle',
    actionType: 'update',
    serviceMethod: this._pretService.validatePret,
    payload: {
      isValide: true,
      commentaire:""
    }
  }

  editActionConfirmation: BasicActionConfirmation = {
    title: 'Editer',
    label: 'Voulez-vous editer cette demande ?',
    color: 'warn',
    serviceMethod: this._pretService.validatePret,
    icon: 'heroicons_solid:x',
    actionType: 'update',
    
  }

  rejectActionConfirmation: BasicActionConfirmation = {
    title: 'Rejeter',
    label: 'Voulez-vous rejeter cette demande ?',
    color: 'warn',
    icon: 'heroicons_solid:x',
    actionType: 'delete',
    serviceMethod: this._pretService.validatePret,
    payload: {
      isValide: false,
      commentaire:""
    }
  }



  constructor(
        private _detaisService: DetailsService,
        private _pretService: PretEntrepriseService, // Assuming this service is defined elsewhere
        private _router: Router,
        private _activatedRoute: ActivatedRoute,
        public _dialog:MatDialog,
        public _tableDataService:TableDataService,
        private _changeDetectorRef: ChangeDetectorRef
  ) {}


  ngOnInit(): void {
    this.matDrawer.open();
    this.routeSub = this._activatedRoute.data.subscribe(data => {
      
      const resolved = data['pret'];
      console.log('Route data:', data);
      console.log('Resolved data:', resolved);
      if (resolved?.error) {
        this.error = true;
        this.errorStatus = resolved.status;
        this.response = null;
        return;
      }

      this.error = false;
      this.response = resolved;
      this.openIndex = this.response?.data?.length ? 0 : null;
      this.staticDatas = [
        { label: 'ID Client', value: this.response.idClient },
        { label: 'Institution', value: this.response.idInstitution },
        { label: 'Secteur', value: this.response.secteurActivite },
        { label: 'Email', value: this.response.emailDemandeur },
        { label: 'Score', value: this.response.scoring }
      ];
      this.statusClass=`text-[${this.statusFormatMap[this.response.status].color}]`;
      this._changeDetectorRef.markForCheck();
    });
        

  }

  toggle(index: number): void {
    this.openIndex = this.openIndex === index ? null : index;
  }

  ngOnDestroy(): void {
    this.routeSub?.unsubscribe();
  }


  getFieldValue(progression: string, key: string): any {
    const progressionData = this.response.data.find(
      (d: any) => d.progression === progression
    )?.progressionData;
    return progressionData?.find(
      (f: any) => f.keyJson === key
    )?.value || '-';
  }


  close(){
    this._detaisService.setId(null);
    this.matDrawer.close();
    this._router.navigate(['../../'], {relativeTo: this._activatedRoute});
  }



  handleButtonClick(confAction: BasicActionConfirmation) {
    //ajouter l'id de la demande dans l'action confirmation
    confAction.id = this.response.id;
    const confirmationObjectDialog = this._dialog.open(BasicActionConfirmationComponent,{data:  confAction, });
    confirmationObjectDialog.afterClosed().subscribe({
        next:(response)=>{
          if(response?.actionExecuted){
              this._tableDataService.getDatas().pipe().subscribe();
              this._router.navigate(['../../'], { relativeTo: this._activatedRoute });
              this.matDrawer.close();
          }
          this._changeDetectorRef.markForCheck();
        },
        error: (error) => {console.error('Error : ', JSON.stringify(error));}
      });
    
  }




}
