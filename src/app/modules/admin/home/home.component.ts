import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { HomeService, LoanDemand } from './home.service';

@Component({
  selector: 'app-loan-demands',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent implements OnInit {
  filterOpen$: Observable<boolean>;
  loans: LoanDemand[] = [];

  constructor(private homeService: HomeService) {
    this.filterOpen$ = this.homeService.getFilterState();
  }

  ngOnInit(): void {
    this.loans = this.homeService.getLoans();
  }

  toggleFilter(): void {
    this.homeService.toggleFilter();
  }
}