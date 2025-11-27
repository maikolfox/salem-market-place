import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface LoanDemand {
    name: string;
    location: string;
    purpose: string;
    amount: string;
    farmSize: string;
    experience: string;
    status: string[];
}

@Injectable({
    providedIn: 'root'
})
export class HomeService {
    private filterOpen = new BehaviorSubject<boolean>(false);
    private loans: LoanDemand[] = [
        {
            name: 'Jean Dubois',
            location: 'Normandie, France',
            purpose: 'Achat de tracteur John Deere',
            amount: '95 000€ sur 7 ans',
            farmSize: '263 hectares',
            experience: '12 ans',
            status: ['Nouveau', 'Priorité haute']
        },
        {
            name: 'Sarah Lefebvre',
            location: 'Bretagne, France',
            purpose: 'Extension d\'élevage',
            amount: '180 000€ sur 10 ans',
            farmSize: '170 hectares',
            experience: '8 ans',
            status: ['En cours d\'examen']
        },
        {
            name: 'Marc Bernard',
            location: 'Occitanie, France',
            purpose: 'Système d\'irrigation',
            amount: '75 000€ sur 5 ans',
            farmSize: '360 hectares',
            experience: '15 ans',
            status: ['En cours d\'examen']
        },
        {
            name: 'Émilie Martin',
            location: 'Provence, France',
            purpose: 'Construction de serre',
            amount: '50 000€ sur 8 ans',
            farmSize: '121 hectares',
            experience: '6 ans',
            status: ['Priorité moyenne']
        },
        {
            name: 'Robert Durand',
            location: 'Centre-Val de Loire, France',
            purpose: 'Graines et engrais',
            amount: '45 000€ sur 18 mois',
            farmSize: '81 hectares',
            experience: '10 ans',
            status: ['Nouveau', 'Priorité haute']
        },
        {
            name: 'Lisa Moreau',
            location: 'Bourgogne, France',
            purpose: 'Modernisation équipement laitier',
            amount: '120 000€ sur 6 ans',
            farmSize: '182 hectares',
            experience: '12 ans',
            status: ['Financé']
        }
    ];

    getFilterState(): Observable<boolean> {
        return this.filterOpen.asObservable();
    }

    toggleFilter(): void {
        this.filterOpen.next(!this.filterOpen.value);
    }

    getLoans(): LoanDemand[] {
        return this.loans;
    }
}