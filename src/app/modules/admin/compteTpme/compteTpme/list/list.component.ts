import { ChangeDetectorRef, Component, OnInit, ViewChild } from "@angular/core";
import {Subject,debounceTime,distinctUntilChanged,filter,switchMap,takeUntil} from "rxjs";
import { MatDrawer } from "@angular/material/sidenav";
import { ActivatedRoute, Router } from "@angular/router";
import { FuseMediaWatcherService } from "@fuse/services/media-watcher";
//import { DetailsComponent } from 'app/modules/admin/common/details/details/details.component';
import { TableDataService } from "app/modules/admin/common/table-data/table-data.services";
import { CompteTpme } from "../compteTpme.types";

@Component({
  selector: "app-list",
  templateUrl: "./list.component.html",
  styleUrls: ["./list.component.scss"],
})
export class ListComponent implements OnInit {
  @ViewChild("matDrawer", { static: true }) matDrawer: MatDrawer;
  drawerMode: "side" | "over";
  _filterObject: any = { criteria: "" };
  private _searchTerms = new Subject<string>();


  dataStructure = [
    {
      key: "raisonSociale",
      label: "Raison Sociale",
    },
    {
      key: "formeJuridique",
      label: "Forme Juridique",
    },
    {
      key: "identificationFiscale",
      label: "Identification Fiscale",
    },
    {
      key: "numeroIdFisc",
      label: "Numéro d'Id. Fiscale",
    },
    {
      key: "secteurActivite",
      label: "Secteur d'Activité",
    },
    {
      key: "autreSecteur",
      label: "Autre Secteur",
    },
    {
      key: "dateCreation",
      label: "Date de Création",
    },
    {
      key: "adresseSiegeSocial",
      label: "Adresse du Siège Social",
    },
    {
      key: "emailEntreprise",
      label: "Email de l'Entreprise",
    },
    {
      key: "numeroTelephone",
      label: "Numéro de Téléphone",
    },
    {
      key: "nom",
      label: "Nom du Rept. Légal",
    },
    {
      key: "numeroPiece",
      label: "Numéro de Pièce",
    },
    {
      key: "fonction",
      label: "Fonction",
    },
    {
      key: "caAnnuel",
      label: "C.A Annuel",
    },
    {
      key: "nbrEmploye",
      label: "Nombre d'Employés",
    },
    {
      key: "mainSrcRev",
      label: "Source Principale de Revenu",
    },
  ];

  _displayedColumns: string[] =this.dataStructure.map((column) => column.key); //['address', 'dateOfBirth', 'email', 'employerName', 'employmentStatus', 'fullName', 'gender', 'idExpirationDate', 'idPhoto', 'idNumber', 'idType', 'incomeSource', 'monthlyIncome', 'nationality', 'phoneNumber', 'surName', 'userPhoto'];




  flashMessage: "success" | "error" | null = null;
  isLoading: boolean = false;
  private _unsubscribeAll: Subject<any> = new Subject<any>();

  /**
   * Constructor
   */
  constructor(
    private _changeDetectorRef: ChangeDetectorRef,
    private _activatedRoute: ActivatedRoute,
    private _router: Router,
    private _tableDataService: TableDataService,
    private _fuseMediaWatcherService: FuseMediaWatcherService
  ) {}

  // -----------------------------------------------------------------------------------------------------
  // @ Lifecycle hooks
  // -----------------------------------------------------------------------------------------------------

  /**
   * On init
   */
  ngOnInit(): void {
    // Subscribe to MatDrawer opened change
    this.matDrawer.openedChange.subscribe((opened) => {
      if (!opened) {
        // Mark for check
        this._changeDetectorRef.markForCheck();
      }
    });

    // Subscribe to media changes
    this._fuseMediaWatcherService.onMediaChange$
      .pipe(takeUntil(this._unsubscribeAll))
      .subscribe(({ matchingAliases }) => {
        // Set the drawerMode if the given breakpoint is active
        if (matchingAliases.includes("lg")) {
          this.drawerMode = "side";
        } else {
          this.drawerMode = "over";
        }
        // Mark for check
        this._changeDetectorRef.markForCheck();
      });

    this._searchTerms
      .pipe(
        debounceTime(300), // Adjust the debounce time (in milliseconds) as needed
        distinctUntilChanged(),
        // Ignore if the new term is the same as the previous term
        filter(
          (term: string) => !(term.startsWith("[") && !term.endsWith("]"))
        ), // Filter out undesired terms
        switchMap((term: string) => {
          this._filterObject = { criteria: term };
          this._tableDataService._filterObject = { criteria: term };
          this._tableDataService._hasPagination = true;
          this._tableDataService._paginationObject = {
            page: 0,
            size: 10,
          };
          return this._tableDataService.getDatas();
        })
      )
      .subscribe(() => {
        // Perform any additional actions after the data is retrieved.
        this._changeDetectorRef.detectChanges();
      });
  }

  /**
   * On destroy
   */
  ngOnDestroy(): void {
    // Unsubscribe from all subscriptions
    this._unsubscribeAll.next(null);
    this._unsubscribeAll.complete();
  }

  // -----------------------------------------------------------------------------------------------------
  // @ Public methods
  // -----------------------------------------------------------------------------------------------------
  /**
   *
   * @param event
   */
  applyFilter(event: Event): void {
    const query = (event.target as HTMLInputElement).value;
    this._searchTerms.next(query);

    this._changeDetectorRef.detectChanges();
  }

  /**
   * On backdrop clicked
   */
  onBackdropClicked(): void {
    // Go back to the list
    this._router.navigate(["./"], { relativeTo: this._activatedRoute });

    // Mark for check
    this._changeDetectorRef.markForCheck();
  }

  /**
   * Track by function for ngFor loops
   *
   * @param index
   * @param item
   */
  trackByFn(index: number, item: any): any {
    return item.id || index;
  }

  //This is run for common DetailsComponent and common CreateComponent
  openDetailComponent(component: any) {
    console.log("===component==>", component);
    component.matDrawer = this?.matDrawer;
    component.formTitle = "Compte TPME";
    component.loadDataOnInit = false;
    component.endpoint = "compte-tpme";
    component.loadDataOnInit = false;
    component.constructorPayload = CompteTpme.constructorCompteTpme;
    component.formFields = [
      {
        key: "raisonSociale",
        libelle: "Raison Sociale",
        placeholder: "Raison Sociale",
        disabled: false,
        validators: {
          max: 100,
          required: true,
        },
      },
      {
        key: "formeJuridique",
        libelle: "Forme Juridique",
        placeholder: "Forme Juridique",
        disabled: false,
        validators: {
          max: 100,
          required: true,
        },
      },
      {
        key: "identificationFiscale",
        libelle: "Identification Fiscale",
        placeholder: "Identification Fiscale",
        disabled: false,
        validators: {
          max: 100,
          required: true,
        },
      },
      {
        key: "numeroIdFisc",
        libelle: "Numéro d'Identification Fiscale",
        placeholder: "Numéro d'Identification Fiscale",
        disabled: false,
        validators: {
          max: 100,
          required: true,
        },
      },
      {
        key: "secteurActivite",
        libelle: "Secteur d'Activité",
        placeholder: "Secteur d'Activité",
        type: "select",
        options: [
          { value: "Agriculture", libelle: "Agriculture" },
          { value: "Autre", libelle: "Autre" },
          // Add other options as needed
        ],
        disabled: false,
        validators: {
          required: true,
        },
      },
      {
        key: "autreSecteur",
        libelle: "Autre Secteur",
        placeholder: "Autre Secteur",
        disabled: false,
        validators: {
          max: 100,
          required: false,
        },
      },
      {
        key: "dateCreation",
        libelle: "Date de Création",
        placeholder: "Date de Création",
        type: "date",
        disabled: false,
        validators: {
          required: true,
        },
      },
      {
        key: "adresseSiegeSocial",
        libelle: "Adresse du Siège Social",
        placeholder: "Adresse du Siège Social",
        disabled: false,
        validators: {
          max: 200,
          required: true,
        },
      },
      {
        key: "emailEntreprise",
        libelle: "Email de l'Entreprise",
        placeholder: "Email de l'Entreprise",
        disabled: false,
        validators: {
          max: 100,
          required: true,
          pattern: "^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$",
        },
      },
      {
        key: "numeroTelephone",
        libelle: "Numéro de Téléphone",
        placeholder: "Numéro de Téléphone",
        disabled: false,
        validators: {
          max: 15,
          required: true,
          pattern: "^[0-9]+$",
        },
      },
      {
        key: "nom",
        libelle: "Nom du Représentant Légal",
        placeholder: "Nom du Représentant Légal",
        disabled: false,
        validators: {
          max: 100,
          required: true,
        },
      },
      {
        key: "numeroPiece",
        libelle: "Numéro de Pièce",
        placeholder: "Numéro de Pièce",
        disabled: false,
        validators: {
          max: 100,
          required: true,
        },
      },
      {
        key: "fonction",
        libelle: "Fonction",
        placeholder: "Fonction",
        disabled: false,
        validators: {
          max: 100,
          required: true,
        },
      },
      {
        key: "caAnnuel",
        libelle: "Chiffre d'Affaires Annuel",
        placeholder: "Chiffre d'Affaires Annuel",
        disabled: false,
        validators: {
          max: 100,
          required: true,
        },
      },
      {
        key: "nbrEmploye",
        libelle: "Nombre d'Employés",
        placeholder: "Nombre d'Employés",
        disabled: false,
        validators: {
          max: 100,
          required: true,
        },
      },
      {
        key: "mainSrcRev",
        libelle: "Source Principale de Revenu",
        placeholder: "Source Principale de Revenu",
        disabled: false,
        validators: {
          max: 100,
          required: true,
        },
      },
      {
        key: "idPhoto",
        libelle: "Photo d'Identité",
        type: "image",
        placeholder: "Photo d'Identité",
        disabled: false,
        validators: {
          required: false,
        },
      },
      {
        key: "userPhoto",
        libelle: "Photo de l'Utilisateur",
        type: "image",
        placeholder: "Photo de l'Utilisateur",
        disabled: false,
        validators: {
          required: false,
        },
      },
    ];
  }
}
