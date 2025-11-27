import { ChangeDetectorRef, Component, OnInit, ViewChild } from "@angular/core";
import {Subject,debounceTime,distinctUntilChanged,filter,switchMap,takeUntil} from "rxjs";
import { MatDrawer } from "@angular/material/sidenav";
import { ActivatedRoute, Router } from "@angular/router";
import { FuseMediaWatcherService } from "@fuse/services/media-watcher";
//import { DetailsComponent } from 'app/modules/admin/common/details/details/details.component';
import { TableDataService } from "app/modules/admin/common/table-data/table-data.services";
import { PretTpme } from "../pretTpme.types";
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
      key: "activityDuration",
      label: "Durée d'activité",
    },
    {
      key: "activitySector",
      label: "Secteur d'activité",
    },
    {
      key: "autreSecteur",
      label: "Autre Secteur",
    },
    {
      key: "currentDebts",
      label: "Dettes actuelles",
    },
    {
      key: "existingAssets",
      label: "Actifs existants",
    },
    {
      key: "financialDocument",
      label: "Document financier",
    },
    {
      key: "guaranteeDocument",
      label: "Document de garantie",
    },
    {
      key: "hasPreviousLoan",
      label: "A déjà un prêt",
    },
    {
      key: "id",
      label: "ID",
    },
    {
      key: "identityDocument",
      label: "Document d'identité",
    },
    {
      key: "monthlyExpenses",
      label: "Dépenses mensuelles",
    },
    {
      key: "monthlyIncome",
      label: "Revenu mensuel",
    },
    {
      key: "previousLoanDetails",
      label: "Détails du prêt précédent",
    },
    {
      key: "reconstitutionPlan",
      label: "Plan de reconstitution",
    },
    {
      key: "referenceContact",
      label: "Contact de référence",
    },
    {
      key: "residenceProof",
      label: "Preuve de résidence",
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
    component.formTitle = "Compte particulier";
    component.loadDataOnInit = false;
    component.endpoint = "compte-particulier";
    component.loadDataOnInit=false;
    component.constructorPayload = PretTpme.constructorPretTpme;
    component.formFields = [
      {
        key: "fullName",
        libelle: "Nom",
        placeholder: "Nom complet",
        disabled: false,
        validators: {
          max: 100,
          required: true,
        },
      },
      {
        key: "surName",
        libelle: "Prénom",
        placeholder: "Prénom",
        disabled: false,
        validators: {
          max: 100,
          required: true,
        },
      },
      {
        key: "email",
        libelle: "Email",
        placeholder: "Adresse email",
        disabled: false,
        validators: {
          max: 100,
          required: true,
          pattern: "^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$"
        },
      },
      {
        key: "address",
        libelle: "Adresse",
        placeholder: "Adresse",
        disabled: false,
        validators: {
          max: 200,
          required: true,
        },
      },
      {
        key: "phoneNumber",
        libelle: "Numéro de téléphone",
        placeholder: "Numéro de téléphone",
        disabled: false,
        validators: {
          max: 15,
          required: true,
          pattern: "^[0-9]+$"
        },
      },
      {
        key: "employmentStatus",
        libelle: "Statut d'emploi",
        placeholder: "Statut d'emploi",
        disabled: false,
        type: "select",
        options: [
          { value: "Employé", libelle: "Employé" },
          { value: "Independant", libelle: "Independant" }, 
          { value: "Entrepreneur", libelle: "Entrepreneur" }, 
        ],
        validators: {
          max: 50,
          required: true,
        },
      },
      {
        key: "monthlyIncome",
        libelle: "Revenu mensuel",
        placeholder: "Revenu mensuel",
        disabled: false,
        validators: {
          max: 20,
          required: true,
          pattern: "^[0-9]+$"
        },
      },
      {
        key: "dateOfBirth",
        libelle: "Date de Naissance",
        placeholder: "Date de Naissance",
        disabled: false,
        validators: {
          required: true,
        },
      },
      {
        key: "employerName",
        libelle: "Nom de l'employeur",
        placeholder: "Nom de l'employeur",
        disabled: false,
        validators: {
          max: 100,
          required: true,
        },
      },
      {
        key: "gender",
        libelle: "Sexe",
        placeholder: "Sexe",
        disabled: false,
        validators: {
          required: true,
        },
      },
      {
        key: "idExpirationDate",
        libelle: "Date d'expiration de l'identifiant",
        placeholder: "Date d'expiration de l'identifiant",
        disabled: false,
        validators: {
          required: true,
        },
      },
      {
        key: "idPhoto",
        libelle: "Photo d'identifiant",
        type:"image",
        placeholder: "Photo d'identité",
        disabled: false,
        validators: {
          required: false,
        },
      },
      {
        key: "idNumber",
        libelle: "Numéro d'identifiant",
        placeholder: "Numéro d'identifiant",
        disabled: false,
        validators: {
          max: 50,
          required: true,
        },
      },
      {
        key: "idType",
        libelle: "Type d'identifiant",
        placeholder: "Type d'identifiant",
        type: "select",
        options: [
          { value: "PASSEPORT", libelle: "PASSEPORT" },
          { value: "CNI", libelle: "CNI" },
          { value: "Attestation d'identité", libelle: "Attestation d'identité" },
        ],
        validators: {
          max: 50,
          required: true,
        },
      },
      {
        key: "incomeSource",
        libelle: "Source de revenu",
        placeholder: "Source de revenu",
        disabled: false,
        validators: {
          max: 100,
          required: true,
        },
      },
      {
        key: "nationality",
        libelle: "Nationalité",
        placeholder: "Nationalité",
        disabled: false,
        validators: {
          max: 50,
          required: true,
        },
      },
      {
        key: "userPhoto",
        libelle: "Photo de l'utilisateur",
        type:"image",
        placeholder: "Photo de l'utilisateur",
        disabled: false,
        validators: {
          required: false,
        },
      },
    ];
  }
}
