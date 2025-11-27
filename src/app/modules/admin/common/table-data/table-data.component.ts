import {
    AfterViewInit,
    ChangeDetectorRef,
    Component,
    EventEmitter,
    Input,
    OnDestroy,
    OnInit,
    Output,
    ViewChild
} from "@angular/core";
import { MatPaginator, PageEvent } from "@angular/material/paginator";
import { MatSort } from "@angular/material/sort";
import { MatTableDataSource } from "@angular/material/table";
import { ActivatedRoute, Router } from "@angular/router";
import { fuseAnimations } from "@fuse/animations";
import { FuseAlertType } from "@fuse/components/alert";
import { Subject, takeUntil } from "rxjs";
import { DetailsService } from "../details/details.service";
import { TableDataService } from "./table-data.services";

interface filterForm {
  label: string;
  key: string;
  type?: string;
  statusValues?: any;
}

@Component({
  selector: "app-table-data",
  templateUrl: "./table-data.component.html",
  styleUrls: ["./table-data.component.scss"],
  // encapsulation  : ViewEncapsulation.None,
  // changeDetection: ChangeDetectionStrategy.OnPush,
  animations: fuseAnimations,
})
export class TableDataComponent implements OnInit, AfterViewInit, OnDestroy {
  constructor(
    private _tableDateService: TableDataService,
    private _detailsService: DetailsService,
    private _changeDetectorRef: ChangeDetectorRef,
    private _router: Router,
    private _activatedRoute: ActivatedRoute
  ) {}

  @Output() filterChanged = new EventEmitter<any>(); //Output event pour detecter les changement sur filterObject
  @Input("filterObject") filterObject: any = null;
  @Input("dataStructure") dataStructure: filterForm[];
  @Input("displayedColumns") displayedColumns: string[];
  @Input("lastEvaluatedKeyAttribute") lastEvaluatedKeyAttribute: string= "";

  data: any[];
  @Input("endpoint") endpoint: string = "";
  @Input("serverSideLoad") serverSideLoad: boolean = true;
  @Input("filterFormBasic") filterFormBasic: filterForm[];
  @Input("filterFormAdvance") filterFormAdvance: filterForm[];
  @Input("title") title: string = "";
  @Input("canClick") canClick: boolean = false;
  @Input("idRow") idRow: string = "";
  /*** Peut prendre la valeur '$' si les donnée sont directement accessibles depuis la racine ***/
  @Input("dataKey") dataKey = "data";
  private _unsubscribeAll: Subject<any> = new Subject<any>();
  private selectedRowIndex: any = undefined;
  alert: { type: FuseAlertType; message: string } = {
    type: "success",
    message: "",
  };

  showAlert: boolean = false;
  showData: boolean = true;

  currentToken?: string="";

  isLoading = false;


  /**DataTable */
  dataSource: MatTableDataSource<any> = new MatTableDataSource();
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort: MatSort;

  public totalRows: number = 0;
  limit: number = 10;
  currentPage: number = 0;
  tokens: (string | undefined)[] = [undefined]; // Stores keys for each page (undefined for first page)
  currentPageIndex = 0;               // Current page index
  nextToken?: string;                 // Last evaluated key from response

  pageSizes: number[] = [10, 25,50];
  _displayedColumns: string[];
  //Permet d'acceder plus facilement aux données sans utiliser les fonctions
  //(les fonction causes des soucis de performances du aux appels multiples a chaque rendue)
  restructuredData: any = {};

  //Est declancher lorsque filterObject change
  ngOnChanges() {
    //
    //reinitialisation de la page
    if(this.filterObject){
      this._tableDateService._filterObject = this.filterObject;
      this._tableDateService._hasPagination = true;

      if (this.paginator && this.paginator.pageIndex !== 0) {
        this.paginator.firstPage(); //entraine le declanchement de pageChange avec page =0;
      }else{
        this.loadData();
      }
      this._changeDetectorRef.markForCheck();
    }
  }


  ngOnInit(): void {
    //Load initial data

    this.dataStructure.forEach((element) => {
      this.restructuredData[element.key] = element;
    });

    this._detailsService.id$.subscribe((id) => {
      this.selectedRowIndex = id || undefined;
      
    });

    
    this._changeDetectorRef.markForCheck();
  }

  selectedRow(row) {
    if (this.canClick) {
      try {
        this._router.navigate(["./details", row[this.idRow]], {
          relativeTo: this._activatedRoute,
        });

        this.selectedRowIndex = row[this.idRow];
        this._tableDateService.setData$(row);
        this._changeDetectorRef.markForCheck();
      } catch (error) {
       // 
        this.selectedRowIndex = undefined;
        this._tableDateService.setData$(null);
        console.error(
          "Une erreur est survenue lors de la sélection de la ligne : ",
          error
        );
        // Vous pouvez également afficher un message à l'utilisateur, enregistrer l'erreur dans un service de journalisation, etc.
      }
    }
  }
  selectedRowChangeColor(id): void {
    this.selectedRowIndex =
      this.dataSource.data?.find((item) => item[this.idRow] === id) ??
      undefined;
  }

  /**
   * On destroy
   */
  ngOnDestroy(): void {
    // Unsubscribe from all subscriptions
    this._unsubscribeAll.next(null);
    this._unsubscribeAll.complete();
  }

  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
    // Ensure service is configured before loading data
    this._tableDateService._endpoint = this.endpoint;
    this._tableDateService._filterObject = this.filterObject;
    this.loadData();
    this._changeDetectorRef.detectChanges();
  }


  getValueByPath(obj, path) {
    let value = obj;

    if (path == "$" || path == "") {
      
      return value;
    }
    const pathParts = path.split(".");
    for (const part of pathParts) {
      if (value.hasOwnProperty(part)) {
        value = value[part];
      } else {
        value = [];
        break;
      }
    }

    return value;
  }


  onPageSizeChange(event: any): void {
    this.limit = parseInt((event.target as HTMLSelectElement).value);
    // Reset to first page - no token needed
    this.tokens = [undefined];
    this.currentPageIndex = 0;
    this.nextToken = undefined;
    this._tableDateService._paginationObject = {
      limit: this.limit,
      exclusiveStartKey: undefined
    };
    this.loadData();
}


handlePageEvent(event: PageEvent): void {
  if (event.pageIndex < 0 || event.pageIndex >= this.tokens.length) return;
  this.currentPageIndex = event.pageIndex;
  this.limit = event.pageSize;
  // For first page (index 0), exclusiveStartKey should be undefined
  const tokenForCurrentPage = this.currentPageIndex === 0 ? undefined : this.tokens[this.currentPageIndex];
  this._tableDateService._paginationObject = {
    limit: this.limit,
    exclusiveStartKey: tokenForCurrentPage
  };
  this.loadData();
}


handleClickNext(): void {
  // Only proceed if we have a nextToken from the API
  if (!this.nextToken) {
    return; // No more pages available
  }

  // Locate or append the token associated with the next page
  let targetIndex = this.tokens.indexOf(this.nextToken);
  if (targetIndex === -1) {
    this.tokens.push(this.nextToken);
    targetIndex = this.tokens.length - 1;
  }

  // Move to the resolved page index
  this.currentPageIndex = targetIndex;

  // Use the associated token as exclusiveStartKey for that page
  this._tableDateService._paginationObject = {
    limit: this.limit,
    exclusiveStartKey: this.tokens[targetIndex]
  };
  this.loadData();
}


handleClickPageNumber(pageNumber:number): void {
  
  if (pageNumber < this.tokens.length) {
    this.currentToken = this.tokens[pageNumber];

    this.currentPageIndex = pageNumber;
    
    // Update nextToken based on available tokens
    if (pageNumber === this.tokens.length - 1) {
      // On last known page, nextToken will be set from API response
      this.nextToken = undefined;
    } else if (pageNumber + 1 < this.tokens.length) {
      this.nextToken = this.tokens[pageNumber + 1];
    }

    // For first page (index 0), exclusiveStartKey should be undefined
    const tokenForCurrentPage = pageNumber === 0 ? undefined : this.tokens[pageNumber];
    this._tableDateService._paginationObject = {
      limit: this.limit,
      exclusiveStartKey: tokenForCurrentPage
    };
    this._tableDateService.getDatas().pipe().subscribe();
  }

}



handleClickPrevious(): void {

  if(this.currentPageIndex >= 1){
    this.currentPageIndex = this.currentPageIndex - 1;
    
    // Update nextToken to current page's token since we're going back
    if (this.currentPageIndex + 1 < this.tokens.length) {
      this.nextToken = this.tokens[this.currentPageIndex + 1];
    }
    
    // For first page (index 0), exclusiveStartKey should be undefined
    const tokenForCurrentPage = this.currentPageIndex === 0 ? undefined : this.tokens[this.currentPageIndex];
    this._tableDateService._paginationObject = {
      limit: this.limit,
      exclusiveStartKey: tokenForCurrentPage
    };
    this._tableDateService.getDatas().pipe().subscribe();
  }
  

}

// Reset pagination when filters change.
onFilterChange(): void {
  // Reset to first page - no token needed
  this.tokens = [undefined];
  this.currentPageIndex = 0;
  this.nextToken = undefined;
  this._tableDateService._paginationObject = {
    limit: this.limit,
    exclusiveStartKey: undefined
  };

  this._tableDateService.getDatas().pipe().subscribe();
}



// Load data using the token corresponding to the current page.
  loadData(): void {
  this.selectedRowIndex = undefined;
  // For first page (index 0), exclusiveStartKey should be undefined
  // For subsequent pages, use the token stored in tokens array
  const tokenForCurrentPage = this.currentPageIndex === 0 ? undefined : this.tokens[this.currentPageIndex];
  this._tableDateService._paginationObject = {
    limit: this.limit,
    exclusiveStartKey: tokenForCurrentPage
  };
  this._tableDateService._endpoint = this.endpoint;
  this._tableDateService._filterObject = this.filterObject;
  this._tableDateService.datas$
    .pipe(takeUntil(this._unsubscribeAll))
    .subscribe({
      next: (response: any) => {
        const data: any[] = this.getValueByPath(response, this.dataKey) || [];
        this.data = data;
        if (this.serverSideLoad) {
          this.dataSource = new MatTableDataSource<any>(data);
          // Ensure paginator and sort are set after creating new dataSource
          if (this.paginator) {
            this.dataSource.paginator = this.paginator;
          }
          if (this.sort) {
            this.dataSource.sort = this.sort;
          }
          this.totalRows = response?.metadata.count || 0;
          
          // Get the lastEvaluatedKey from response and process it
          const processedToken = this.handleLastEvaluatedKey(response?.metadata.lastEvaluatedKey);
          this.nextToken = processedToken;
          
          // If we received a token for the next page and we're on the last known page,
          // add it to tokens array for future navigation
          if (processedToken && this.currentPageIndex === this.tokens.length - 1) {
            // Only add if it doesn't already exist (avoid duplicates)
            if (!this.tokens.includes(processedToken)) {
              this.tokens.push(processedToken);
            }
          }
          
          this._changeDetectorRef.detectChanges();
        }
      },
      error: (error) => {
        // Handle error
      }
    });
}

handleLastEvaluatedKey(lastEvaluatedKey) {
    // Vérifier si c'est vide/null/undefined
    if (!lastEvaluatedKey) {
        return undefined;
    }
    
    // Cas 1: C'est un string
    if (typeof lastEvaluatedKey === 'string') {
        return lastEvaluatedKey;
    }
    
    // Cas 2: C'est un objet
    if (typeof lastEvaluatedKey === 'object') {
        // Vérifier si l'objet est vide
        if (Object.keys(lastEvaluatedKey).length === 0) {
            return undefined;
        }
        
        // Si on veut un attribut spécifique
        if (this.lastEvaluatedKeyAttribute && this.lastEvaluatedKeyAttribute !== "" ) {
            return lastEvaluatedKey[this.lastEvaluatedKeyAttribute] || undefined;
        }
        
        // Sinon retourner l'objet complet
        return lastEvaluatedKey;
    }
    
    return undefined;
}







}