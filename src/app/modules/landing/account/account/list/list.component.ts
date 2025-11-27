import { ChangeDetectorRef, Component, OnInit, ViewChild } from "@angular/core";
import { MatDrawer } from "@angular/material/sidenav";
import { ActivatedRoute, Router } from "@angular/router";
import { FuseMediaWatcherService } from "@fuse/services/media-watcher";
import { TableDataService } from "app/modules/admin/common/table-data/table-data.services";
import {
  Subject,
  debounceTime,
  distinctUntilChanged,
  filter,
  switchMap,
  takeUntil,
} from "rxjs";

@Component({
  selector: "app-form-list",
  templateUrl: "./list.component.html",
  styleUrls: ["./list.component.scss"],
})
export class ListComponent implements OnInit {
  @ViewChild("matDrawer", { static: true }) matDrawer: MatDrawer;
  drawerMode: "side" | "over";
  isDrawerOpen: boolean = false;
  _filterObject: any = { accountType: "" };
  private _searchTerms = new Subject<string>();


  dataStructure = [
    {
      key: "accountReference",
      label: "#Ref Salem",
    },

    {
      key: "prenom",
      label: "Prénom",
    },
    {
      key: "nom",
      label: "Nom",
    },
    {
      key: "formType",
      label: "type Formulaire",
    },
    {
      key: "dateCreation",
      label: "Date création",
      type: "date"
    },
    {
      key: "status",
      label: "Statut",
      type: "status",
      "statusValues":[
            {value:"COLLECTE_TERMINEE",libelle:"COLLECTE TERMINEE",color:"#8E44AD"},
            {value:"COLLECTE_EN_COURS",libelle:"COLLECTE EN COURS",color:"#3498DB"},
            {value:"VALIDATION_EN_COURS",libelle:"VALIDATION EN COURS",color:"#F1C40F"},
            {value:"VALIDATION_TERMINEE",libelle:"VALIDATION TERMINEE",color:"#8E44AD"},
            {value:"VALIDATION_REJETEE",libelle:"VALIDATION REJETEE",color:"#C0392B"},
            {value:"VALIDATION_VALIDEE",libelle:"VALIDATION VALIDEE",color:"#27AE60"},
        ]
    },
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
          this._filterObject = { formType: term };
          this._tableDataService._filterObject = { formType: term };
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
    component.drawerMode = this.drawerMode;
    
    // Force open sans condition
    this.matDrawer.open();
    this.isDrawerOpen = true;
    this._changeDetectorRef.detectChanges();
  }
  
}
