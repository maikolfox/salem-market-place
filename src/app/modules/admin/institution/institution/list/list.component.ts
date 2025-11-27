import { ChangeDetectorRef, Component, OnInit, ViewChild } from "@angular/core";
import {
  Subject,
  debounceTime,
  distinctUntilChanged,
  filter,
  switchMap,
  takeUntil,
} from "rxjs";
import { MatDrawer } from "@angular/material/sidenav";
import { ActivatedRoute, Router } from "@angular/router";
import { FuseMediaWatcherService } from "@fuse/services/media-watcher";
import { Institution } from "../institution.types";
import { TableDataService } from "app/modules/admin/common/table-data/table-data.services";

@Component({
  selector: "app-list",
  templateUrl: "./list.component.html"
  //,styleUrls: ["./list.component.scss"],
})
export class ListComponent implements OnInit {
  @ViewChild("matDrawer", { static: true }) matDrawer: MatDrawer;
  drawerMode: "side" | "over";
  _filterObject: any = { criteria: "" };
  private _searchTerms = new Subject<string>();

  /**
   * 
   * 
dateCreation
: 
"2025-03-14T10:30:00Z"
id
: 
"ae1ac232-58a4-4577-a60b-a2928217da8b"
pays
: 
"France"
raisonSociale
: 
"XYZ Bank"
typeInstitution
: 
"MICROFINANCE"
ville
: 
"Paris"
   */
  dataStructure = [
    {
      key: "dateCreation",
      label: "Date création",
      type: "date",
    },
    {
      key:"pays",
      label: "Pays d'activité",
    },

    {
      key:"ville",
      label: "Siège sociale",
    },
    {
      key:"raisonSociale",
      label: "Raison sociale",
    },
    {
      key:"typeInstitution",
      label: "Type d'institution",
    }
   
  ];
  _displayedColumns: string[] = this.dataStructure.map((row) => row.key);
  flashMessage: "success" | "error" | null = null;
  isLoading: boolean = false;
  private _unsubscribeAll: Subject<any> = new Subject<any>();

  constructor(
    private _changeDetectorRef: ChangeDetectorRef,
    private _activatedRoute: ActivatedRoute,
    private _router: Router,
    private _tableDataService: TableDataService,
    private _fuseMediaWatcherService: FuseMediaWatcherService
  ) {}

  ngOnInit(): void {
    this.matDrawer.openedChange.subscribe((opened) => {
      if (!opened) {
        this._changeDetectorRef.markForCheck();
      }
    });

    this._fuseMediaWatcherService.onMediaChange$
      .pipe(takeUntil(this._unsubscribeAll))
      .subscribe(({ matchingAliases }) => {
        this.drawerMode = matchingAliases.includes("lg") ? "side" : "over";
        this._changeDetectorRef.markForCheck();
      });

    this._searchTerms
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        filter((term: string) => !(term.startsWith("[") && !term.endsWith("]"))),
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
        this._changeDetectorRef.detectChanges();
      });
  }

  ngOnDestroy(): void {
    this._unsubscribeAll.next(null);
    this._unsubscribeAll.complete();
  }

  applyFilter(event: Event): void {
    const query = (event.target as HTMLInputElement).value;
    this._searchTerms.next(query);
    this._changeDetectorRef.detectChanges();
  }

  onBackdropClicked(): void {
    this._router.navigate(["./"], { relativeTo: this._activatedRoute });
    this._changeDetectorRef.markForCheck();
  }

  trackByFn(index: number, item: any): any {
    return item.id || index;
  }

  openDetailComponent(component: any) {
    component.matDrawer = this?.matDrawer;
    component.formTitle = "Institution";
    component.loadDataOnInit = true;
    component.endpoint = "institutions";
    component.constructorPayload = Institution.constructorInstitution;
    component.formFields = [


      {
        key: "raisonSociale",
        libelle: "Raison sociale",
        placeholder: "Raison sociale",
        disabled: true,
        validators: {
          max: 30,
          required: true,
        },
      },
      {
        key: "pays",
        libelle: "Pays d'activité",
        placeholder: "Pays d'activité",
        disabled: true,
        validators: {
          max: 50,
          required: true,
        },
      },
      {
        key: "ville",
        libelle: "Siège sociale",
        placeholder: "Siège sociale",
        disabled: true,
        validators: {
          max: 50,
          required: true,
        },
      },
      // {
      //   key: "dateCreation",
      //   libelle: "Date création",
      //   placeholder: "Date création",
      //   disabled: true,
      //   type: "date",
      //   validators: {
      //     required: true,
      //   },
      // },
      {
        key: "typeInstitution",
        libelle: "Type d'institution",
        placeholder: "Type d'institution",
        disabled: true
      }
    ];
  }
}
