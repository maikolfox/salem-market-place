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
import { STATUS_DATA_TABLE } from "../status";

@Component({
  selector: "app-list",
  templateUrl: "./list.component.html"
  //,styleUrls: ["./list.component.scss"],
})
export class ListComponent implements OnInit {
  
  @ViewChild("matDrawer", { static: true }) matDrawer: MatDrawer;
  drawerMode: "side" | "over";
  
  _filterObject: any = { loanType:"" };
  private _searchTerms = new Subject<string>();


  dataStructure = [
    {
      key: "dateCreation",
      label: "Date création",
      type: "date",
    },
    {
      key:"secteurActivite",
      label: "Secteur d'activité",
    },
    {
      key:"formType",
      label: "Type de dossier",
    },

    {
      key:"updatedAt",
      label: "Date mise à jour",
      type: "date",
    },
    {
      key:"status",
      label: "Statut",
      type: "status",
      "statusValues":STATUS_DATA_TABLE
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
    
  }
}
