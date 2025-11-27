import { Component, ViewEncapsulation } from '@angular/core';
import { AfterViewInit, ChangeDetectionStrategy, ChangeDetectorRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, NgForm, UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { takeUntil, debounceTime, switchMap, map, Subject, merge, Observable } from 'rxjs';
import { fuseAnimations } from '@fuse/animations';
// import { MatIconModule } from '@angular/material/icon';

import { DashboardService } from '../dashboard.service';
import { Router } from '@angular/router';

import {
    ApexAxisChartSeries,
    ApexChart,
    ChartComponent,
    ApexDataLabels,
    ApexXAxis,
    ApexPlotOptions
} from "ng-apexcharts";

export type ChartOptions = {
    series: ApexAxisChartSeries;
    chart: ApexChart;
    dataLabels: ApexDataLabels;
    plotOptions: ApexPlotOptions;
    xaxis: ApexXAxis;
};

@Component({
    selector: 'dashboard',
    templateUrl: './dashboard.component.html',
    styleUrls: ['./dashboard.component.scss'],
    encapsulation: ViewEncapsulation.None,
    changeDetection: ChangeDetectionStrategy.OnPush,
    animations: fuseAnimations

})

export class DashboardComponent implements OnInit, OnDestroy {
    @ViewChild('formNgForm') formNgForm: NgForm;
    @ViewChild("chart") chart: ChartComponent;
    @ViewChild("chartBar") chartBar: ChartComponent;
    form: FormGroup = new FormGroup({})
    listeEntreprise: any = []

    public barChartOptions: Partial<ChartOptions>;

    // //private _dashboardService: HomeService,
    // chartGithubIssues: ApexOptions = {};
    // chartTaskDistribution: ApexOptions = {};
    // chartBudgetDistribution: ApexOptions = {};
    // chartWeeklyExpenses: ApexOptions = {};
    // chartMonthlyExpenses: ApexOptions = {};
    // chartYearlyExpenses: ApexOptions = {};
    // chartConversions: ApexOptions = {};
    montantTotal: number = 0;
    data: any;
    dashboardData: any;
    dashboardPieData: any;
    tauxExporte: any = 0;
    private _unsubscribeAll: Subject<any> = new Subject<any>();
    dateDebut: string;
    dateFin: string;
    pieChartOptions: any = {};
    // barChartOptions: any = {};


    constructor(
        private _changeDetectorRef: ChangeDetectorRef,
        private _dashboardService: DashboardService,
        private _router: Router,
        private _formBuilder: FormBuilder,
    ) {

        this.pieChartOptions = {
            series: [],
            chart: {
                width: 450,
                type: "pie"
            },
            labels: ["Cree(s)", "Validé(s)", "Exporté(s)", "En cours", "Encaissé(s)", "Rejété(s)", "Supprimé(s)"],
            colors: ["#FDE047", "#22D3EE", "#2563EB", "#FFA500", "#22C55E", "#DC2626", "#4B5563"], // Couleurs proposées

            responsive: [
                {
                    breakpoint: 450,
                    options: {
                        chart: {
                            width: 450
                        },
                        legend: {
                            position: "bottom"
                        }
                    }
                }
            ]
        };

        this.barChartOptions = {
            series: [
                {
                    name: "basic",
                    data: []
                }
            ],
            chart: {
                type: "bar",
                height: 350
            },

            plotOptions: {
                bar: {
                    horizontal: false,
                }
            },
            //colors: ["#FDE047", "#22D3EE", "#2563EB", "#FFA500", "#22C55E", "#DC2626", "#4B5563"], // Couleurs proposées

            dataLabels: {
                enabled: false
            },
            xaxis: {
                categories: [
                    "Cree(s)",
                    "Validé(s)",
                    "Exporté(s)",
                    "En cours",
                    "Encaissé(s)",
                    "Rejete(s)",
                    "Supprimé(s)",
                ]
            }
        };
    }
    ngOnInit(): void {
        // Get the current date
        const today = new Date();

        // Set the time to the beginning of the day (0:00:00)
        today.setHours(0, 0, 0, 0);

        // Calculate the end of the day (23:59:59)
        const endOfDay = new Date(today);
        endOfDay.setHours(23, 59, 59, 999);

        // Format the dates as strings (assuming you want them in a specific format)
        const dateDebut = today.toISOString();
        const dateFin = endOfDay.toISOString();

        this.form = this._formBuilder.group({
            idEntreprise: [''], // Set the default value as an empty string
            dateDebut: [dateDebut, [Validators.required]],
            dateFin: [dateFin, [Validators.required]],
        });

        this._dashboardService.data$.pipe(takeUntil(this._unsubscribeAll)).subscribe((response) => {
            console.log("stat data=======>", response)
            this.dashboardData = response.data;

            const keys = [
                "chequeCree",
                "chequeValide",
                "chequeEmis",
                "chequeEncTrait",
                "chequeEncaisse",
                "chequeImpaye",
                "chequeSupprime"
            ]

            const seriesData = keys.map(key => {
                const value = this.dashboardData[key]?.nombreTotal || 0;
                return isNaN(value) ? 0 : value;
            })

            const seriesPlotData = keys.map(key => {
                const value = this.dashboardData[key]?.montantTotal || 0;
                return isNaN(value) ? 0 : value;
            })
            console.log("keys=======>", seriesData);
            console.log("keysseriesPlotData=======>", seriesPlotData);


            if (this.chartBar) {
                this.chartBar?.updateSeries([
                    {
                        name: 'Montant/Statut',
                        data: seriesPlotData,
                    }
                ]);
            }
            else {
                this.barChartOptions.series[0].data = seriesPlotData;
            }
            // Mettre à jour les séries du graphique avec les valeurs extraites
            this.pieChartOptions.series = seriesData;

            this._changeDetectorRef.detectChanges();
        })

        this._dashboardService.entreprise$.pipe(takeUntil(this._unsubscribeAll)).subscribe((response) => {
            console.log("entrprs=======>", response)
            this.listeEntreprise = response.data;
            if (this.listeEntreprise.length > 0) {
                this.form.get('idEntreprise').setValue(this.listeEntreprise[0].identreprise);
            }
            this._changeDetectorRef.markForCheck();
        })


        this._changeDetectorRef.detectChanges();
    }


    /**
     * On destroy
     */
    ngOnDestroy(): void {
        // Unsubscribe from all subscriptions
        this._unsubscribeAll.next(null);
        this._unsubscribeAll.complete();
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

    rechercheStatisque() {
        let idCompteClient = this.form.value.idEntreprise;
        this.dateDebut = new Date(this.form.get('dateDebut').value).toISOString().split('T')[0];
        this.dateFin = new Date(this.form.get('dateFin').value).toISOString().split('T')[0];
        // this.dateFin = '31/12/2023';
        console.log("idCompteClientidCompteClient", idCompteClient);
        console.log("dateDebutdateDebut", this.dateDebut);
        console.log("dateFindateFin", this.dateFin);

        //this.dateDebut = currentDate.toLocaleDateString('en-US'); 
        //console.log("this.form.value.dateFin", currentDate.toLocaleDateString('en-US'); );

        //this._dashboardService.getDataDashboard(this.dateDebut,this.dateFin,idCompteClient);
        this._dashboardService.getDataDashboard(this.dateDebut, this.dateFin, idCompteClient).pipe(takeUntil(this._unsubscribeAll)).subscribe((response) => {
            console.log("stat data=======>", response)
            this.dashboardData = response.data;
            this.tauxExporte = response.tauxEncTrait + response.tauxEncaisse + response.tauxImpaye

            this._changeDetectorRef.markForCheck();
        })
    }
}
