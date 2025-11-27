import { AfterViewInit, ChangeDetectionStrategy, ChangeDetectorRef, Component, HostListener, Input, OnDestroy, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators, FormGroup, FormControl } from '@angular/forms';
import { takeUntil, debounceTime, switchMap, map, Subject, merge, Observable, distinctUntilChanged, filter } from 'rxjs';
// import { Virement,CompteClient } from '../../cheque.type';
import { Virement} from '../../virements.type';
import { fuseAnimations } from '@fuse/animations';
import { VirementsService } from '../virements.service';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDrawer } from '@angular/material/sidenav';
import { MatTableDataSource } from '@angular/material/table';
// import { DetailsChequeComponent } from '../details-cheque/details-cheque.component';
import { FuseAlertType } from '@fuse/components/alert';
import { FuseMediaWatcherService } from '@fuse/services/media-watcher';
@Component({
  selector: 'app-list-virements',
  templateUrl: './list.component.html',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: fuseAnimations
})


export class ListVirementsComponent implements OnInit, OnDestroy {
  @ViewChild('matDrawer', { static: true }) matDrawer: MatDrawer;
  @Input() formFields!: any;
  drawerMode: 'side' | 'over';
  noData: any;



 
  filteredOptionCompteEnt: Observable<string[]>;
  dataSource: MatTableDataSource<Virement> = new MatTableDataSource<Virement>([]);


  alert: { type: FuseAlertType; message: string } = {
    type: 'success',
    message: ''
  };
  showAlert: boolean = false;
  
  //Permet d'acceder plus facilement aux données sans utiliser les fonctions
  //(les fonction causes des soucis de performances du aux appels multiples a chaque rendue)
  restructuredData: any = {};

/**
 * 
 * Id = x.Id,
                    Montant = x.Montant,
                    NomBeneficiaire = x.NomBeneficiaire,
                    CompteADebiter = x.CompteADebiter,
                    CompteACrediter = x.CompteACrediter,
                    DateEffet = x.DateEffet.ToString("dd/MM/yyyy hh:mm:ss"),
                    DateFin = x.DateFin.ToString("dd/MM/yyyy hh:mm:ss"),
                    DateVirement = x.DateVirement.ToString("dd/MM/yyyy hh:mm:ss"),
                    NomClient = x.NomClient,
                    TypeVirement = (Helpers.Contrat.TypeVirement)x.TypeVirement,
                    NatureVirement = (Helpers.Contrat.NatureVirement) x.NatureVirement,
                    NomBordereau = x.Bordereau,
 */
  public dataStructure = [

    
    {
      "key": "dateVirement",
      "label": "Date"
    },
    {
      "key": "dateEffet",
      "label": "Date Effet"
    },
    {
      "key": "typeVirement",
      "label": "Date Effet"
    },
    {
      "key": "natureVirement",
      "label": "Nature Virement"
    },
    {
      "key": "nomBeneficiaire",
      "label": "Nom Beneficiaire"
    },

    {
      "key": "codeBanque",
      "label": "Code Banque"
    },
    {
      "key": "codeAgence",
      "label": "Code Agence"
    },
    {
      "key": "compteACrediter",
      "label": "Cpt beneficiaire"
    },
    {
      "key": "montant",
      "label": "Montant"
    },

    

  ];

  public _displayedColumns: string[] =this.dataStructure.map((element) => element.key);
  isLoading = false;

  private _unsubscribeAll: Subject<any> = new Subject<any>();
  private _searchTerms = new Subject<string>();


  // compteClientForm = new FormGroup({
  //   idCompteClient: new FormControl<any>('', Validators.required)

  // })

  constructor(
    private _changeDetectorRef: ChangeDetectorRef,
    private _virementsService: VirementsService,
    private _activatedRoute: ActivatedRoute,
    private _router: Router,
    private _fuseMediaWatcherService: FuseMediaWatcherService,) 
    
    {
      
  }

  form: FormGroup;

  _filterObject={};

  //CYCLE DE VIE
  ngOnInit() {
    this._virementsService.setVirements$([]);
    this.dataStructure.forEach((element) => {
      this.restructuredData[element.key] = element;
    });



    //getCompteByEntreprise();



    this._virementsService.virements$.pipe(takeUntil(this._unsubscribeAll))
      .subscribe({
        next: (table) => {
          console.log("-------table------", table);
          if(table!=null){
            
            //Verifier si le cheque est valide
            
            this._changeDetectorRef.markForCheck();
          }else{
            
          }
          this.dataSource = new MatTableDataSource(table);
          this._changeDetectorRef.markForCheck();
      }
    });

    this._fuseMediaWatcherService.onMediaChange$
      .pipe(takeUntil(this._unsubscribeAll))
      .subscribe(({matchingAliases}) => {
          if ( matchingAliases.includes('lg') )
          {
              this.drawerMode = 'side';
          }
          else
          {
              this.drawerMode = 'over';
          }
          this._changeDetectorRef.markForCheck();
      });

    // this._searchTerms
    //   .pipe(
    //     debounceTime(300), 
    //     distinctUntilChanged(),
    //     switchMap((term: string) => {
    //       return this._virementsService.getClientCompteInfoByCompte(term);
    //     })
    //   )
    //   .subscribe(() => {
    //     // Perform any additional actions after the data is retrieved.
    //     this._changeDetectorRef.detectChanges();
    //   });     
            
  }

  applyFilter(event: Event): void {
    const query = (event.target as HTMLInputElement).value;
    this._searchTerms.next(query);
    this._changeDetectorRef.detectChanges();
  }


  onSelectOpened(isOpened: boolean): void {
    if (isOpened) {
      // Focus the input field when the select dropdown opens
      setTimeout(() => {
        const inputElement = document.querySelector('input[placeholder="Saisir le compte"]') as HTMLInputElement;
        inputElement?.focus();
      });
    }
  }


  DeclarerVirement() {
    
  }


  openDetailComponent(component: any) {
      component.matDrawer = this?.matDrawer;
   }

  // onAccountSelected(selectedCompte: string): void {
  //   if (selectedCompte) {
  //     // Find the selected account from the list and populate the JSON object
  //     const selectedClient = this.listeCompteClient.find(client => client.compte === selectedCompte);
  //     this.selectedAccountInfo = selectedClient || new CompteClient();
  //     console.log("selectedAccountInfo", this.selectedAccountInfo);
  //     // // Optionally, if you need to fetch more detailed info
  //     // this._virementsService.getClientCompteInfoByCompte(selectedCompte).subscribe(data => {
  //     //   this.selectedAccountInfo = data || {};
  //     // });
  //   } else {
  //     // Clear the JSON object if no account is selected
  //     this.selectedAccountInfo = new CompteClient();
  //     this.compteClientForm.get('idCompteClient')?.reset();    
  //   }
  // }



  closeAlert() {
    this.showAlert = false; // Définir showAlert à false pour masquer l'alerte lorsque l'utilisateur clique sur la croix
  }







  onBackdropClicked(): void {
    // Go back to the list
    this._router.navigate(['./'], { relativeTo: this._activatedRoute });

    // Mark for check
    this._changeDetectorRef.markForCheck();
  }

  

  // loadCompte(){
  //   this._virementsService.compteClients$.pipe(takeUntil(this._unsubscribeAll)
  //   ).subscribe({
  //       next: (response:any) => {
  //         console.log("Response compteEntreprises ===>", response);
  //         if(response==null){response=[];}
  //         this.listeCompteClient = response.data;
  //         this._changeDetectorRef.markForCheck();
  //         if(response.data.length==0){
  //           this.selectedAccountInfo =new CompteClient();  
  //           this.compteClientForm.get('idCompteClient')?.reset();    
  //         }
  //       }, 
  //       error: (error) => {

  //         this.listeCompteClient =[];
  //         this.selectedAccountInfo =new CompteClient();
  //         console.error('Error : ',JSON.stringify(error));
  //         // Set the alert
  //         this.alert = { type: 'error', message: error.error.message??error.error };
  //         // Show the alert
  //         this.showAlert = true;
  //         this.compteClientForm.get('idCompteClient')?.reset();    

  //         this._changeDetectorRef.markForCheck();
  //       }
  //   });

  // }





  // onSubmit() {
    
  //   if(this.compteClientForm.valid && ! this.remiseIsInCorrect){
  //   let idCompteClient=this.compteClientForm.value.idCompteClient;
  //   let listCheques:any[] = [];

  //   this.dataSource.data.forEach(chq=> {
  //       console.log("enregistrer chq======>",chq);
  //       listCheques.push({
  //         imageVerso :chq.imageVerso ,
  //         imageRecto : chq.imageRecto ,
  //         numChq:chq.numChq,
  //         codeBanque:chq.codeBanque,
  //         titulaire:chq.tire,
  //         cleRib:chq.cleRib,
  //         chequeIsCorrect:true,
  //         agence:chq.codeAgence,
  //         compte:chq.compte,
  //         montant:chq.montant
  //       });
  //     })
  //     console.log("chqObjectVERIF-------------",listCheques);

  //     // this._virementsService.create({clientCompte:this.selectedAccountInfo, cheques:listCheques}).pipe(takeUntil(this._unsubscribeAll)).subscribe({
  //     //   next: (response) => {
  //     //     this.alert = {
  //     //       type: 'success',
  //     //       message: response.message
  //     //     };
  //     //     //Vide le tableau
  //     //     this._virementsService.updateDataTable([]);
  //     //     this.dataSource =new MatTableDataSource<Virement>([]);// Réinitialise le tableau
  //     //     this.showAlert = true;
  //     //   },
  //     //   error: (error) => {
  //     //     console.error('Error : ', JSON.stringify(error));
  //     //     this.alert = { type: 'error', message: error.error.message ?? error.message };
  //     //     this.showAlert = true;
  //     //     this._changeDetectorRef.detectChanges();
  //     //   }
  //     // });
  //   }
  // }

  ngOnDestroy(): void {
    // Unsubscribe from all subscriptions
    console.log("unsubscribe");
    this._unsubscribeAll.next(null);
    this._unsubscribeAll.complete();
  }

  //PRIVATE METHODE

  // closeDetails(): void {
  //   this.selectedCheque = null;
  // }


  // toggleDetails(numChq: string): void {
  //   // If the product is already selected...
  //   if (this.selectedCheque && this.selectedCheque.numChq === numChq) {
  //     // Close the details
  //     this.closeDetails();
  //     return;
  //   }

  //   // // Get the product by id
  //   // this._virementsService.getChequeById(numChq).pipe(takeUntil(this._unsubscribeAll))
  //   //   .subscribe((cheque) => {

  //   //     // Set the selected product
  //   //     this.selectedCheque = cheque;

  //   //     // Fill the form
  //   //     this.selectedChequeForm.patchValue(cheque);

  //   //     // Mark for check
  //   //     this._changeDetectorRef.markForCheck();
  //   //   });
  // }

}
