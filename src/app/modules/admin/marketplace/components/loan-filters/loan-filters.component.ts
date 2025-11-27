import { Component, EventEmitter, Output, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MarketplaceFilters } from '../../models/marketplace.models';

@Component({
  selector: 'app-loan-filters',
  templateUrl: './loan-filters.component.html',
  styleUrls: ['./loan-filters.component.scss']
})
export class LoanFiltersComponent implements OnInit {
  @Output() filtersApplied = new EventEmitter<MarketplaceFilters>();
  @Output() filtersReset = new EventEmitter<void>();

  filterForm: FormGroup;

  secteurActivites = [
    'AGRICULTURE',
    'COMMERCE',
    'INDUSTRIE',
    'SERVICES',
    'TRANSPORT',
    'ARTISANAT',
    'TECHNOLOGIE'
  ];

  availableYears: string[] = [];

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    // Générer la liste des années : année courante + 5 ans en arrière
    const currentYear = new Date().getFullYear();
    for (let i = 0; i < 6; i++) {
      this.availableYears.push((currentYear - i).toString());
    }

    const currentYearStr = currentYear.toString();

    this.filterForm = this.fb.group({
      secteurActivite: [''],
      year: [currentYearStr],
      scoringMin: [0],
      scoringMax: [100],
      montantMin: [null],
      montantMax: [null],
      excludeOwnInstitution: [true]
    });
  }

  applyFilters(): void {
    const filters: MarketplaceFilters = {};
    const formValue = this.filterForm.value;

    if (formValue.secteurActivite) {
      filters.secteurActivite = formValue.secteurActivite;
    }
    if (formValue.year) {
      filters.year = formValue.year;
    }
    if (formValue.scoringMin !== null && formValue.scoringMin !== 0) {
      filters.scoringMin = formValue.scoringMin;
    }
    if (formValue.scoringMax !== null && formValue.scoringMax !== 100) {
      filters.scoringMax = formValue.scoringMax;
    }
    if (formValue.montantMin) {
      filters.montantMin = formValue.montantMin;
    }
    if (formValue.montantMax) {
      filters.montantMax = formValue.montantMax;
    }
    filters.excludeOwnInstitution = formValue.excludeOwnInstitution;

    this.filtersApplied.emit(filters);
  }

  resetFilters(): void {
    const currentYear = new Date().getFullYear().toString();
    this.filterForm.reset({
      secteurActivite: '',
      year: currentYear,
      scoringMin: 0,
      scoringMax: 100,
      montantMin: null,
      montantMax: null,
      excludeOwnInstitution: true
    });
    this.filtersReset.emit();
  }
}

