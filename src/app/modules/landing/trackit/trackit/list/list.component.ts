import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from 'app/core/auth/auth.service';
import { TableDataService } from 'app/modules/admin/common/table-data/table-data.services';
import { TrackitService } from '../trackit.service';

@Component({
  selector: 'app-loan-demands',
  templateUrl: './list.component.html',
  styleUrls: ['./list.component.scss'],
})
export class ListComponent implements OnInit, OnDestroy {
  // Properties for table-data component
  dataStructure = [
    { key: 'id', label: 'ID' },
    { key: 'formType', label: 'Type de formulaire' },
    { key: 'status', label: 'Statut', type: 'status' },
    { key: 'dateCreation', label: 'Date de création', type: 'date' },
    { key: 'scoring', label: 'Score' },
    { key: 'secteurActivite', label: 'Secteur d\'activité' },
    { key: 'progressionsEffectuees', label: 'Progressions effectuées' },
    { key: 'progressionsRestantes', label: 'Progressions restantes' }
  ];

  _displayedColumns: string[] = this.dataStructure.map((column) => column.key);
  
  _filterObject: any = {};
  endpoint: string = '';
  idClient: string = '';
  isAuthenticated: boolean = false;

  // Profile properties
  accountProfile: any = null;
  profileFields: Map<string, any> = new Map();
  photoUrl: string | null = null;
  profileLoading: boolean = false;
  profileError: boolean = false;
  accountNotFound: boolean = false;

  constructor(
    private route: ActivatedRoute,
    private authService: AuthService,
    private _tableDateService: TableDataService,
    private _trackitService: TrackitService,
    private _changeDetectorRef: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    // Get idClient from route params (parent route has :id parameter)
    this.route.parent?.paramMap.subscribe(params => {
      this.idClient = params.get('id') || '';
      this.endpoint = `trackit/auth/${this.idClient}`;
    
      // Réinitialiser _id pour éviter le doublon
      this._tableDateService._id = '';
      
      // Check if user is authenticated
      this.authService.check().subscribe(isAuthenticated => {
        this.isAuthenticated = isAuthenticated;
        
        if (isAuthenticated) {
          // User is authenticated - use /trackit/auth/{idClient}
          // The endpoint for table-data component must include the full path with idClient
          this.endpoint = `trackit/auth/${this.idClient}`;
          this._filterObject = {};
        } else {
          // User is not authenticated - use /trackit/{idClient}?sig=...
          this.endpoint = `trackit/${this.idClient}`;
          
          // Get sig from query params
          this.route.queryParamMap.subscribe(queryParams => {
            const sig = queryParams.get('sig') || '';
            this._filterObject = { sig };
          });
        }
      });
    });

    // Get account profile from resolver
    this.accountProfile = this.route.snapshot.data['accountProfile'];
    
    if (this.accountProfile) {
      this.accountNotFound = false;
      this.buildProfileFieldsMap();
      this.loadProfilePhoto();
    } else {
      // Account not found
      this.accountNotFound = true;
    }
  }

  private buildProfileFieldsMap(): void {
    if (!this.accountProfile?.data) {
      return;
    }

    // Build a map of all fields by keyJson for easy access
    this.accountProfile.data.forEach((progression: any) => {
      if (progression.progressionData) {
        progression.progressionData.forEach((field: any) => {
          this.profileFields.set(field.keyJson, field);
        });
      }
    });
  }

  private loadProfilePhoto(): void {
    const photoField = this.profileFields.get('PhotoP');
    
    if (!photoField?.value) {
      this.profileLoading = false;
      return;
    }

    this.profileLoading = true;
    this.profileError = false;
    
    // CORRIGE ; ON TRAITE UN STRING ICI PAS UN BLOB
    this._trackitService.downloadAttachment(photoField.value).subscribe({
      next: (dataUrl) => {
        console.log( dataUrl);
        if (!dataUrl) {
          // Pas de dataUrl retourné : soit erreur serveur, soit pas de photo, soit mauvaise réponse
          this.profileLoading = false;
          this.profileError = false;
          this.photoUrl = null;
          this._changeDetectorRef.detectChanges();
          return;
        }

        if (
          dataUrl.startsWith('data:text/html') ||
          dataUrl.includes('<!DOCTYPE') ||
          dataUrl.includes('<html')
        ) {
          // Cas d'une page d'erreur HTML transmise en base64 (ex: expired link, backend error)
          console.warn('Received HTML instead of image');
          this.photoUrl = null;
          this.profileLoading = false;
          this.profileError = false;
        } 
        if(dataUrl) {
          this.photoUrl = 'data:image/jpg;base64,' + dataUrl;
          this.profileLoading = false;
          this.profileError = false;
          this._changeDetectorRef.detectChanges();

        }



        this._changeDetectorRef.markForCheck();
        this._changeDetectorRef.detectChanges();
      },
      error: (error) => {
        console.error('Error loading profile photo:', error);
        this.profileError = false;
        this.profileLoading = false;
        this.photoUrl = null;
        this._changeDetectorRef.detectChanges();
      }
    });
  }

  getFieldValue(keyJson: string): string {
    const field = this.profileFields.get(keyJson);
    return field?.value || '';
  }

  ngOnDestroy(): void {
    // Cleanup if needed
  }
}
