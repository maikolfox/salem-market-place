import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnDestroy, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgForm, UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { OverlayRef } from '@angular/cdk/overlay';
import { MatDrawerToggleResult } from '@angular/material/sidenav';
import { Subject, takeUntil} from 'rxjs';
import { FuseAlertType } from '@fuse/components/alert';
import { fuseAnimations } from '@fuse/animations';
import { TableDataService } from 'app/modules/admin/common/table-data/table-data.services';
import { VirementsService } from '../virements.service';
import { ListVirementsComponent } from '../list/list.component';

import { MAT_DATE_FORMATS } from '@angular/material/core';

// Définir le format personnalisé
export const MY_DATE_FORMATS = {
  parse: {
    dateInput: 'DD/MM/YYYY',
  },
  display: {
    dateInput: 'DD/MM/YYYY',
    monthYearLabel: 'MMM YYYY',
    dateA11yLabel: 'LL',
    monthYearA11yLabel: 'MMMM YYYY',
  },
};

@Component({
    selector       : 'app-create',
    templateUrl    : './create.component.html',
    styleUrls: ['./create.component.scss'],
    encapsulation  : ViewEncapsulation.None,
    changeDetection: ChangeDetectionStrategy.OnPush,
    animations     : fuseAnimations,
    providers: [{ provide: MAT_DATE_FORMATS, useValue: MY_DATE_FORMATS }]

})
export class CreateVirementComponent implements OnInit, OnDestroy
{
    
    private _tagsPanelOverlayRef: OverlayRef;
    private _unsubscribeAll: Subject<any> = new Subject<any>();
    public dateEffetMin;
    public dateFinMin;

    @ViewChild('createUserNgForm') createUserNgForm: NgForm;
    private fileInputObject: { [key: string]: File } = {"bordereau":null}; //cle de tous les champs avec type=file

    alert: { type: FuseAlertType; message: string } = {
        type: 'success',
        message: ''
    };
    createVirementForm: UntypedFormGroup;
    showAlert: boolean = false;
    @ViewChild("fileInput", { static: false }) fileInput: any;

   
    /**
     * Constructor
     */
    constructor(
        private _changeDetectorRef: ChangeDetectorRef,
        private _virementsService: VirementsService,
        private _tableDataService: TableDataService,
        private _virementsListComponent: ListVirementsComponent,
        private _formBuilder: UntypedFormBuilder,
        private _activatedRoute: ActivatedRoute,
        private _router: Router,
    )
    {
        
    }

    // -----------------------------------------------------------------------------------------------------
    // @ Lifecycle hooks
    // -----------------------------------------------------------------------------------------------------

    /**
     * On init
     */
    ngOnInit(): void
    {
        // Open the drawer
        this._virementsListComponent.matDrawer.open();
        this.createVirementForm = this._formBuilder.group({
        /* typeVirement     : [null, [Validators.required]],
            dateEffet     : [null, [Validators.required]],
            dateVirement     : [null, [Validators.required]],
            dateFin  : [null, null],
            nombrePaiement  : [1, [Validators.maxLength(3),Validators.minLength(1)]],
            compteAdebiter : [null, [Validators.required,Validators.maxLength(12),Validators.minLength(11)]],
            compteACrediter  : [null, [Validators.required]],
            codeAgence  : [null, [Validators.required]],
            codeBanque  : [null, [Validators.required]],
            cleRib  : [null, [Validators.required]],
            montant : [null, [Validators.required]],
           // dateVirement:[null,[Validators.required]],
            nomClient:[null, [Validators.required]],
            natureVirement :[null,[Validators.required]],
            nomBeneficiaire :[null,[Validators.required]],
            motif :[null,[Validators.required]],
            bordereau  :['',[Validators.required]],
            */

            //with default value , to remove
            typeVirement     : [null, [Validators.required]],
            dateEffet     : [null, [Validators.required]],
            dateFin  : [null, null],
            nombrePaiement  : [1, [Validators.maxLength(3),Validators.minLength(1)]],
            compteAdebiter : ["039490123456", [Validators.required,Validators.maxLength(12),Validators.minLength(11)]],
            compteACrediter  : ["013950123456", [Validators.required]],
            codeAgence  : ["01010", [Validators.required]],
            codeBanque  : ["CI007", [Validators.required]],
            cleRib  : ["65", [Validators.required]],
            montant : [20000000, [Validators.required]],
           // dateVirement:[null,[Validators.required]],
            nomClient:["Gbodokoula", [Validators.required]],
            natureVirement :[null,[Validators.required]],
            nomBeneficiaire :["Tokolouka",[Validators.required]],
            motif :["Paiement loyer",[Validators.required]],
            bordereau  :['',[Validators.required]],
            dateVirement     : [null, [Validators.required]],


        });

        //Disable nombre paiement and set default value to 1
        this.createVirementForm.get('nombrePaiement').disable();
        this.createVirementForm.get('nombrePaiement').setValue("1");

        //
        this.createVirementForm.get('typeVirement').setValue('PONCTUEL');
        this.definirDateMinimun();


        this.createVirementForm.get('typeVirement').valueChanges.subscribe((selectedValue) => {

            //Permet de definir les date minimum en fonction du type de virement
            this.definirDateMinimun();


            if(selectedValue === 'PONCTUEL'){
                this.createVirementForm.get('dateFin').clearValidators();
                this.createVirementForm.get('dateFin').setValue(null);
                this.createVirementForm.get('dateFin').disable();
            }
            else{
                this.createVirementForm.get('dateFin').setValidators([Validators.required]);
                this.createVirementForm.get('dateFin').enable();
                this.createVirementForm.get('nombrePaiement').setValidators([Validators.required]);
                

            }
        });
        

        // Observer les changements de date
        this.createVirementForm.get('dateEffet').valueChanges.subscribe(() => {
            this.calculerNombrePaiements();
        });

        this.createVirementForm.get('dateFin').valueChanges.subscribe(() => {
            this.calculerNombrePaiements();
        });



    }

    /**
     * On destroy
     */
    ngOnDestroy(): void
    {
        // Unsubscribe from all subscriptions
        this._unsubscribeAll.next(null);
        this._unsubscribeAll.complete();
        // Dispose the overlays if they are still on the DOM
        if ( this._tagsPanelOverlayRef )
        {
            this._tagsPanelOverlayRef.dispose();
        }
    }

    // -----------------------------------------------------------------------------------------------------
    // @ Public methods
    // -----------------------------------------------------------------------------------------------------

    creer():void{

        if ( this.createVirementForm.invalid )
        {
            console.log('Formulaire invalide');
            console.log(this.createVirementForm);
          //  return;
        }
        
        // Hide the alert
        this.showAlert = false;

        const filesKeyArray=Object.keys(this.fileInputObject);
        var virement = new FormData();

        //add all files
        for(const key in this.fileInputObject) {
            virement.append(key, this.fileInputObject[key], this.fileInputObject[key].name);
        }
        const formValues = this.createVirementForm.getRawValue();
        
        //add all other values
        let otherFieldValues=Object.keys(formValues).filter(key => !filesKeyArray.includes(key));

        //Formattage date virement
        const rawDate = this.createVirementForm.get('dateVirement').value;
        let dateVirmentDt=new Date(rawDate);
        const formattedDate = dateVirmentDt.toISOString().split('T')[0]; // 2025-01-24

        formValues.dateVirement=formattedDate;

        otherFieldValues.forEach(key => {
        
            virement.append(key, formValues[key]); // Append primitive values
        });
  

        
        //virement.append("dateVirement", formattedDate);

        console.log('Virement : ', virement);

        this._virementsService.create(virement).subscribe({
            next: (response) => {
                this.alert = {
                    type: 'success',
                    message:  response.message 
                };
                // Re-enable the form
                this.createVirementForm.enable();
                // Reset the form
                this.createUserNgForm.resetForm();
                //update Client list
                // this._virementsService.getUtilisateurs().pipe().subscribe();
                this._tableDataService.getDatas().pipe().subscribe();
                //details 
                this._router.navigate(['../',response.id], {relativeTo: this._activatedRoute});
                this.showAlert = true;
                this._changeDetectorRef.detectChanges();
            }, error: (err) => {
                console.error('Error : ', JSON.stringify(err));
                // Re-enable the form
                this.createVirementForm.enable();
                // Reset the form
                this.createUserNgForm.resetForm();
                // Set the alert
                this.alert = { type: 'error', message: err.error.message??err.message };
                this.showAlert = true;

                // Show the alert
                this._changeDetectorRef.detectChanges();
            }
        });
    }

    annuler(): void {
        this.showAlert = false;
        // Re-enable the form
        this.createVirementForm.enable();
        // Reset the form
        this.createUserNgForm.resetForm();
        // SET DEFAULT TO PONCTUEL
        this.createVirementForm.get('typeVirement').setValue('PONCTUEL');
        this._changeDetectorRef.detectChanges();
    }

    closeForm():void{
        this._router.navigate(['../'], {relativeTo: this._activatedRoute});
        this._virementsListComponent.matDrawer.close();
    }
    /**
    * Close the drawer
    */
    closeDrawer(): Promise<MatDrawerToggleResult> {
        return this._virementsListComponent.matDrawer.close();
    }


    /**
     * Track by function for ngFor loops
     *
     * @param index
     * @param item
     */
    trackByFn(index: number, item: any): any
    {
        return item.id || index;
    }



    /**
     * Calcule le nombre de mois entre deux dates
     */
    private calculerNombreMois(dateDebut: Date, dateFin: Date): number {
        return (
            (dateFin.getFullYear() - dateDebut.getFullYear()) * 12 +
            (dateFin.getMonth() - dateDebut.getMonth()) +
            1
        );
    }

    /**
     * Calcule le nombre de trimestres entre deux dates
     */
    private calculerNombreTrimestres(dateDebut: Date, dateFin: Date): number {
        const nombreMois = this.calculerNombreMois(dateDebut, dateFin) - 1; // -1 car on ne compte pas le mois de début
        return Math.floor(nombreMois / 3) + 1;
    }



    /**
     * Calcule le nombre d'années entre deux dates
     */
    private calculerNombreAnnees(dateDebut: Date, dateFin: Date): number {
        return (
            dateFin.getFullYear() - dateDebut.getFullYear() +
            (dateFin.getMonth() >= dateDebut.getMonth() ? 1 : 0)
        );
    }

    /**
     * Calcule le nombre de paiements en fonction des dates et de la périodicité
     */
    private calculerNombrePaiements(): void {
        const typeVirement = this.createVirementForm.get('typeVirement').value;
        const dateEffet = this.createVirementForm.get('dateEffet').value;
        const dateFin = this.createVirementForm.get('dateFin').value;
        const nombrePaiementControl = this.createVirementForm.get('nombrePaiement');

        if (typeVirement !== 'PONCTUEL' && dateEffet && dateFin) {
            const dateDebut = new Date(dateEffet);
            const dateFinal = new Date(dateFin);

            // Vérifier que la date de fin est postérieure à la date d'effet
            if (dateFinal <= dateDebut) {
                this.showAlert = true;
                this.alert = {
                    type: 'error',
                    message: 'La date de fin doit être postérieure à la date d\'effet'
                };
                nombrePaiementControl.setValue(null);
                this.createVirementForm.get('dateFin').setErrors({ 'invalid': true });
                return;
            }

            let nombrePaiements = 0;

            switch (typeVirement) {
                case 'MENSUEL':
                    nombrePaiements = this.calculerNombreMois(dateDebut, dateFinal);
                    break;
                case 'TRIMESTRIEL':
                    nombrePaiements = this.calculerNombreTrimestres(dateDebut, dateFinal);
                    break;
                case 'Annuel':
                    nombrePaiements = this.calculerNombreAnnees(dateDebut, dateFinal);
                    break;
            }

            // Vérifier si le nombre de paiements est dans les limites
            if (nombrePaiements < 1 || isNaN(nombrePaiements)) {
                nombrePaiementControl.setValue(1);
            }
            else{

          
                if (nombrePaiements >= 999) {

                    this.showAlert = true;
                    this.alert = {
                        type: 'error',
                        message: 'La période sélectionnée est trop longue. Maximum 999 paiements autorisés.'
                    };
                    nombrePaiementControl.setValue(null);
                    this.createVirementForm.get('dateFin').setErrors({ 'invalid': true });


                } else {
                    nombrePaiementControl.setValue(nombrePaiements);
                    this.showAlert = false;
                }  
            }
        }
    }


    onFileSelected(event: Event,key): void {
        const fileInput = event.target as HTMLInputElement;
        console.log(event)
        if (fileInput.files && fileInput.files.length > 0) {
            const file = fileInput.files[0];
            console.log('Selected file:', file);
            const fileNameWithExtension = file.name;
            console.log(fileNameWithExtension);
            console.log(key);
            this.createVirementForm.get(key)?.setValue(fileNameWithExtension);
            this.fileInputObject[key] = file;
        }
    }


    clearFile(key) {
        this.createVirementForm.get(key)?.setValue("");
        if (this.fileInput) {
            this.fileInput.nativeElement.value = null;
        }
        this._changeDetectorRef.detectChanges();
    }


    private definirDateMinimun(): void {
        const typeVirement = this.createVirementForm.get('typeVirement').value;
        const dateEffetControl = this.createVirementForm.get('dateEffet');
    
        if (typeVirement === 'PONCTUEL') {
            // Date du jour pour un virement ponctuel
            const today = new Date();
            dateEffetControl.setValue(today.toISOString().split('T')[0]); // Format YYYY-MM-DD
            this.dateEffetMin = today.toISOString().split('T')[0];
        
        
        } else {
            // Date J+1 pour les autres types de virements
            let tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 1);
            // dateEffetControl.setValue(tomorrow.toISOString().split('T')[0]); // Format YYYY-MM-DD
            this.dateEffetMin = tomorrow.toISOString().split('T')[0];

            // Convert to a Date object if it's a string
            const dateFinMin = new Date(dateEffetControl.value);

            // Increment the day
            dateFinMin.setDate(dateFinMin.getDate() + 1);

            // Update the form control with the incremented dateFinMin
            this.dateFinMin=dateFinMin.toISOString().split('T')[0];

            console.log(dateFinMin); // Outputs the new incremented date

        }
    }
}