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
  tokens: (string )[] = [""]; // Stores keys for each page
  currentPageIndex = 0;               // Current page index
  nextToken?: string;                 // Last evaluated key from response

  pageSizes: number[] = [10, 25,50];
  _displayedColumns: string[];
  //Permet d'acceder plus facilement aux données sans utiliser les fonctions
  //(les fonction causes des soucis de performances du aux appels multiples a chaque rendue)
  restructuredData: any = {};

  //Est declancher lorsque filterObject change
  ngOnChanges() {
    //console.log('Le filtre a changé -------------------------------------->: ', this.filterObject);
    //reinitialisation de la page
    if(this.filterObject){
      this._tableDateService._filterObject = this.filterObject;
      this._tableDateService._hasPagination = true;

      if (this.paginator && this.paginator.pageIndex !== 0) {
        this.paginator.firstPage(); //entraine le declanchement de pageChange avec page =0;
      }else{
        this._tableDateService.getDatas().pipe().subscribe();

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
       // console.log("error in table data", error);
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
    this.tokens = [""];
    this.currentPageIndex = 0;
    this._tableDateService._paginationObject = {
      limit: this.limit,
      lastEvaluatedKey: ""
    };
    this._tableDateService.getDatas().pipe().subscribe();

}


handlePageEvent(event: PageEvent): void {
  if (event.pageIndex < 0 || event.pageIndex >= this.tokens.length) return;
  this.currentPageIndex = event.pageIndex;
  this.limit = event.pageSize;
  this._tableDateService._paginationObject = {
    limit: this.limit,
    lastEvaluatedKey: this.tokens[this.currentPageIndex]
  };
  this._tableDateService.getDatas().pipe().subscribe();
}


handleClickNext(): void {
  let tokenAlreadyExists = this.tokens.find((token) => token === this.nextToken)!=undefined;
  if (!tokenAlreadyExists) {
    this.tokens.push(this.nextToken);
  }
  this.currentPageIndex = this.tokens.length - 1;
  this._tableDateService._paginationObject = {
    limit: this.limit,
    exclusiveStartKey: this.tokens[this.currentPageIndex]
  };
  this._tableDateService.getDatas().pipe().subscribe();


}


handleClickPageNumber(pageNumber:number): void {
  
  if (pageNumber<=this.tokens.length ) {
    this.currentToken = this.tokens[pageNumber];

    this.currentPageIndex = pageNumber;
    if(pageNumber==this.tokens.length-1 || pageNumber+1>=this.tokens.length-1){
      this.nextToken = "";
    }

    if(pageNumber+1<this.tokens.length-1){
      this.nextToken = this.tokens[pageNumber+1];
    }

    this._tableDateService._paginationObject = {
      limit: this.limit,
      exclusiveStartKey: this.tokens[pageNumber]
    };
    this._tableDateService.getDatas().pipe().subscribe();
  }

}



handleClickPrevious(): void {

  if(this.currentPageIndex>=1){

    this.currentPageIndex = this.currentPageIndex - 1;
    this._tableDateService._paginationObject = {
      limit: this.limit,
      exclusiveStartKey: this.tokens[this.currentPageIndex]
    };
    this._tableDateService.getDatas().pipe().subscribe();
  }
  

}

// Reset pagination when filters change.
onFilterChange(): void {
  this.tokens = [""];
  this.currentPageIndex = 0;
  this._tableDateService._paginationObject = {
    limit: this.limit,
    exclusiveStartKey: this.tokens[this.currentPageIndex]
  };

  this._tableDateService.getDatas().pipe().subscribe();
}



// Load data using the token corresponding to the current page.
loadData(): void {
  this.selectedRowIndex = undefined;
  this._tableDateService._paginationObject = {
    limit: this.limit,
    exclusiveStartKey: this.tokens[this.currentPageIndex]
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
          this.totalRows = response?.metadata.count || 0;
          this.nextToken = this.handleLastEvaluatedKey(response?.metadata.lastEvaluatedKey); //response?.metadata.lastEvaluatedKey;
          console.log("this.nextToken===>", this.nextToken);
          // if (this.currentPageIndex === this.tokens.length - 1 && this.nextToken) {
          //    // this.tokens.push(this.nextToken);
          // }
          this._changeDetectorRef.markForCheck();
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