import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { BehaviorSubject, filter, catchError, Observable, of, switchMap, tap, map, take, throwError } from 'rxjs';
import { environment } from 'environments/environment';
import { Virement} from '../virements.type';

@Injectable({
  providedIn: 'root'
})
export class VirementsService {
  public _virement: BehaviorSubject<Virement | null> = new BehaviorSubject(null);
  private _virements: BehaviorSubject<Virement[] | null> = new BehaviorSubject(null);

  /**
   * Constructor
   */
  constructor(private _httpClient: HttpClient) {
  }


  // Getter for the observable
  get virements$(): Observable<any[]> {
    return this._virements.asObservable();
  }

  // Setter to update the array
  public setVirements$(newArray: Virement[]): void {
    this._virements.next(newArray);
  }



  // -----------------------------------------------------------------------------------------------------
  // @ Accessors
  // -----------------------------------------------------------------------------------------------------

  /**
   * Getter for utilisateurs
   */
  // getChequeById(numChq: string): Observable<Virement> {
  //   console.log('-------------------numchq--------------------', numChq);
  //   return this._virements.pipe(
  //     take(1),
  //     map((virement) => {
  //       // Trouver le chèque par son numéro
  //       console.log('----------------------------virement-----------', virement);
  //       const cheque = virement.find(item => item.numChq === numChq) || null;

  //       // Mettre à jour la virement si nécessaire (optionnel)
  //       this._virement.next(cheque);

  //       if (!cheque) {
  //         throw new Error('Impossible de trouver le chèque avec le numéro ' + numChq + ' !');
  //       }
  //       console.log('---------------------------------------', cheque);
  //       return cheque;
  //     })
  //   );
  // }


  // getCompteByEntreprise(): Observable<any> {
  //   return this._httpClient.get<any>(`${environment.apiUrl}/compteClient/entreprise`).pipe(
  //     tap((response) => {
  //       console.log('test======================================', response);
  
  //       this._compteEntreprises.next(response);
  //     })
  //   );
  // }


  // getClientCompteInfoByCompte(compte: string): Observable<any> {
  //   return this._httpClient.get<any>(`${environment.apiUrl}/clients/${compte}`).pipe(
  //     tap((response) => {
  //       console.log('Response:', response);
  //       this._compteClients.next(response);
  //     }),
  //     catchError((error) => {
  //       // Handle the error here
  //       console.error('Error fetching client compte info:', error);

  //       // Optionally show an error message to the user
  //       // e.g., this.notificationService.showError('Failed to fetch data');

  //       // Return a fallback value or empty observable
  //       // You can also use `throwError` to propagate the error if needed
  //       return of([]); // Or return a fallback value or empty array
  //     })
  //   );
  // }

  //Table data service

  updateDataTable(value: any) {

    this._virements.next(value);
  }


  delete(id: string, endpoint: any): Observable<any> {
    return this._httpClient.delete<any>(`${environment.apiUrl}/${endpoint}/${id}`).pipe(
      catchError((error) => {
        throw error;
      }),
      switchMap((response: any) => {
        return of(response);
      })
    );
  }



  create(payload: any): Observable<any> {
    return this._httpClient.post(
      `${environment.apiUrl}/virements`,
      payload
    ).pipe(
      catchError((error) => {
        throw error;
      }),
      switchMap((response: any) => {
        return of(response);
      })
    );
  }


  // getTire(chequeData: any): Observable<any> {
  //   const {
  //     codeBanque, codeAgence, compte,agence
  //   } = chequeData

  //   console.log("codeBanque-------", codeBanque);
  //   console.log("CodeAgence-------", codeAgence);
  //   console.log("compte-------", compte);

  //   let params = new HttpParams()
  //     .set('codeBanque', codeBanque ?? "_")
  //     .set('agence', codeAgence ?? agence ?? "_")
  //     .set('numCompte', compte ?? "_");

  //   return this._httpClient.get<any>(`${environment.apiUrl}/titulaires?`, { params });

  // }


  // fetchDataWithParameters(param1: string, param2: number): Observable<any> {
  //   // Set up the parameters
  //   let params = new HttpParams()
  //     .set('param1', param1)
  //     .set('param2', param2.toString());

  //   // Send the GET request with parameters
  //   return this.http.get(`${this.apiUrl}/data`, { params });
  // }



  // update( index: string, cheque: Virement, remises: Virement[]): Observable<any> {





  //     remises[index] = cheque;
  //     this.setRemise$(remises);
  //     console.log(`Check with numchqgoooooooooooooo----- ${remises} gooooood.`);



  //   return this._virements.pipe();

  // }


  /**
   * Getter for client
   */

}




