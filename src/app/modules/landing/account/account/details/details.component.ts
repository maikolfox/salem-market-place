import { ChangeDetectorRef, Component, Input, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDrawer, MatDrawerToggleResult } from '@angular/material/sidenav';
import { ActivatedRoute, Router } from '@angular/router';
import { FuseAlertType } from '@fuse/components/alert';
import { BasicActionConfirmationComponent } from 'app/modules/admin/common/basic-action-confirmation/basic-action-confirmation.component';
import { BasicActionConfirmation } from 'app/modules/admin/common/basic-action-confirmation/types/basic-actions-confirmation.type';
import { DetailsService } from 'app/modules/admin/common/details/details.service';
import { TableDataService } from 'app/modules/admin/common/table-data/table-data.services';
import { ACCOUNT_STATUS_FORMAT_MAP } from 'app/modules/admin/pret-entreprise/pret-entreprise/status';
import { environment } from 'environments/environment';
import { Observable, from, of, Subscription } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { AccountService } from '../account.service';
import { buildCardCredit } from '../salem-card/card-template';
import { COUNTRY_ISO } from '../salem-card/pays-iso';
import { pdfMake } from '../salem-card/pdf';
import { AttachmentViewerComponent } from 'app/modules/admin/common/attachment-viewer/attachment-viewer.component';
import { MatDialog } from '@angular/material/dialog';

interface AttachmentCacheEntry {
  dataUri: string;
  blob: Blob;
  mimeType: string;
}

@Component({
  selector: 'app-account-details',
  templateUrl: './details.component.html',
  styleUrls: ['./details.component.scss']
})
export class DetailsAccountComponent implements OnInit, OnDestroy {
  @Input() matDrawer!: MatDrawer;
  private routeSub!: Subscription;


  showAlert: boolean = false;
  alert: { type: FuseAlertType; message: string } = {
      type: 'success',
      message: ''
  };

  response: any;
  openIndex: number | null = null;
  error = false;
  errorStatus: number | null = null;
  staticDatas: { label: string; value: any }[] = [];
  statusClass = "";
  statusFormatMap = ACCOUNT_STATUS_FORMAT_MAP;
  qrDataUrl = "";
  pdfSrc: string | null = null; // Use string for Blob URL
  isLoading: boolean = true;
  isEditMode: boolean = false;
  stepFieldsArray: { stepTitle: string; fields: any[] }[] = [];  //responseForm: any; // Existing dossier data
  fallbackFields = [];
  formConfig: any; // JSON from the API
  editForm: FormGroup;



  editIndex: number | null = null; // Track which progression is being edited

  private pdfDoc: any; // Store pdfMake document
  displayProgressions: Array<{ progression: string; formattedFields: any[] }> = [];
  attachmentsByProgression: Array<{ progression: string; files: any[] }> = [];
  private attachmentCache = new Map<string, AttachmentCacheEntry>();

  validateActionConfirmation: BasicActionConfirmation = {
    title: 'Valider',
    label: 'Voulez-vous valider ce compte ?',
    color: 'warn',
    icon: 'heroicons_outline:check-circle',
    actionType: 'update',
    serviceMethod: this._accountService.validateAccount,
    payload: { isValide: true, commentaire: "" }
  };
  
  // editActionConfirmation: BasicActionConfirmation = {
  //   title: 'Editer',
  //   label: 'Voulez-vous soumettre vos modifications ?',
  //   color: 'warn',
  //   serviceMethod: this._accountService.validateAccount,
  //   icon: 'heroicons_solid:x',
  //   actionType: 'update'
  // };

  rejectActionConfirmation: BasicActionConfirmation = {
    title: 'Rejeter',
    label: 'Voulez-vous rejeter ce compte ?',
    color: 'warn',
    icon: 'heroicons_solid:x',
    actionType: 'delete',
    serviceMethod: this._accountService.validateAccount,
    payload: { isValide: false, commentaire: "" }
  };


  modifierActionConfirmation:BasicActionConfirmation = {
    title: 'Editer',
    label: `Voulez-vous soumettre vos modifications ?`,
    color: 'primary',
    icon: 'save',
    actionType: 'update',
    serviceMethod: this._accountService.updateAccount,
    payload: { }
  };



  constructor(
    private _detaisService: DetailsService,
    private _accountService: AccountService,
    private _router: Router,
    private _activatedRoute: ActivatedRoute,
    public _dialog: MatDialog,
    public _tableDataService: TableDataService,
    private _changeDetectorRef: ChangeDetectorRef,
    private _fb: FormBuilder
  ) {
    this.editForm = this._fb.group({});
  }

  ngOnInit() {
    this.matDrawer.open();
    this.routeSub = this._activatedRoute.data.subscribe(data => {
      const resolved = data['account'];
      if (resolved?.error) {
        this.error = true;
        this.errorStatus = resolved.status;
        this.response = null;
        this.isLoading = false;
        this._changeDetectorRef.markForCheck();
        return;
      }
      this.error = false;
      this.setRetrievedData(resolved);
      this._changeDetectorRef.markForCheck();
      this.generateCard();


    });
  }

  setRetrievedData(resolved: any) {
        this.response = resolved;
        this.prepareDisplayStructures();
        this.openIndex = this.displayProgressions?.length ? 0 : null;
        this.staticDatas = [
          { label: 'ID. Salem', value: this.response.accountReference },
          { label: 'Nom', value: this.response?.nom },
          { label: 'Prénom', value: this.response?.prenom },
          { label: 'Pays', value: COUNTRY_ISO[this.response.country] },
          { label: 'Telephone', value: this.response.telephone },
          { label: 'Institution', value: this.response.idInstitution },
          { label: 'Email Demandeur', value: this.response.emailDemandeur },
          { label: 'Score', value: this.response.scoring },
        ];
        this.statusClass = `text-[${this.statusFormatMap[this.response.status].color}]`;
  }

  private prepareDisplayStructures(): void {
    const progressions = Array.isArray(this.response?.data) ? this.response.data : [];

    this.displayProgressions = progressions.map((progression: any) => {
      const formattedFields = (progression.progressionData || [])
        .filter((field: any) => !['CAPTURE', 'FILE'].includes(field.type))
        .map((field: any) => {
          const display = this.formatFieldForDisplay(field);
          return {
            ...field,
            formattedValue: display.formattedValue,
            isMultiple: display.isMultiple,
            hasValue: display.hasValue
          };
        });

      return {
        ...progression,
        formattedFields
      };
    });

    this.attachmentsByProgression = progressions
      .map((progression: any) => {
        const files = (progression.progressionData || [])
          .filter((field: any) => ['CAPTURE', 'FILE'].includes(field.type))
          .map((field: any) => ({
            ...field,
            formattedValue: field.value || null
          }));

        return {
          progression: progression.progression,
          files
        };
      })
      .filter((group: any) => group.files && group.files.length > 0);
  }

  private formatFieldForDisplay(field: any): { formattedValue: string | string[]; isMultiple: boolean; hasValue: boolean } {
    const rawValue = field?.value;

    if (rawValue === null || rawValue === undefined || rawValue === '') {
      return { formattedValue: 'Non renseigné', isMultiple: false, hasValue: false };
    }

    const type = field.type;
    const key = field.keyJson;

    if (type === 'CHECKBOX') {
      const values = this.parseCheckboxValues(rawValue);
      return {
        formattedValue: values.length ? values : ['Non renseigné'],
        isMultiple: true,
        hasValue: values.length > 0
      };
    }

    if (type === 'SELECT' || type === 'RADIO') {
      const formatted = this.formatScalarValue(key, rawValue);
      return { formattedValue: formatted, isMultiple: false, hasValue: true };
    }

    if (type === 'DATE') {
      const date = new Date(rawValue);
      const formatted = isNaN(date.getTime()) ? rawValue : date.toLocaleDateString();
      return { formattedValue: formatted, isMultiple: false, hasValue: true };
    }

    return { formattedValue: rawValue, isMultiple: false, hasValue: true };
  }

  private parseCheckboxValues(rawValue: any): string[] {
    return this.extractCheckboxValues(rawValue).map((value) => this.beautifyValue(value));
  }

  private extractCheckboxValues(rawValue: any): string[] {
    if (Array.isArray(rawValue)) {
      return rawValue.map((value) => value?.toString().trim()).filter(Boolean);
    }

    if (typeof rawValue === 'string') {
      const trimmed = rawValue.trim();
      if (!trimmed) {
        return [];
      }

      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return parsed.map((value) => value?.toString().trim()).filter(Boolean);
        }
      } catch (e) {
        // ignore JSON parse error
      }

      return trimmed
        .split(',')
        .map((value: string) => value.trim())
        .filter(Boolean);
    }

    return [];
  }

  private formatScalarValue(key: string, value: any): string {
    if (value === null || value === undefined) {
      return 'Non renseigné';
    }

    const stringValue = value.toString().trim();

    if (key?.toLowerCase() === 'country' && COUNTRY_ISO[stringValue]) {
      return COUNTRY_ISO[stringValue];
    }

    return this.beautifyValue(stringValue);
  }

  private beautifyValue(value: string): string {
    if (!value) {
      return '';
    }

    const trimmed = value.trim();
    if (!trimmed) {
      return '';
    }

    return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
  }

  toggle(index: number): void {
    this.openIndex = this.openIndex === index ? null : index;
  }

  ngOnDestroy(): void {
    this.routeSub?.unsubscribe();
    if (this.pdfSrc) {
      URL.revokeObjectURL(this.pdfSrc);
    }
    this.attachmentCache.clear();
  }

  getFieldValue(progression: string, key: string): any {
    const progressionData = this.response.data.find(
      (d: any) => d.progression === progression
    )?.progressionData;
    return progressionData?.find(
      (f: any) => f.keyJson === key
    )?.value || '-';
  }

  close() {
    this._detaisService.setId(null);
    this.matDrawer.close();
    this._router.navigate(['../../'], { relativeTo: this._activatedRoute });
  }

  closeDrawer(): Promise<MatDrawerToggleResult> {
    this._detaisService.setId(null);
    this._router.navigate(['../../'], { relativeTo: this._activatedRoute });
    return this.matDrawer.close();
  }

  handleButtonClick(confAction: BasicActionConfirmation) {
    confAction.id = this.response.id;
    const confirmationObjectDialog = this._dialog.open(BasicActionConfirmationComponent, { data: confAction });
    confirmationObjectDialog.afterClosed().subscribe({
      next: (response) => {
        if (response?.actionExecuted) {
          this._tableDataService.getDatas().subscribe();
          this._router.navigate(['../../'], { relativeTo: this._activatedRoute });
          this.matDrawer.close();
        }
        this._changeDetectorRef.markForCheck();
      },
      error: (error) => { console.error('Error: ', JSON.stringify(error)); }
    });
  }




  // toggleEditMode(progressionIndex: number, progression: string) {
  //   console.log('Toggling edit mode for progression index:', progressionIndex, 'with progression:', progression);
  //   if (this.isEditMode && this.editIndex === progressionIndex) {
  //     // Cancel editing
  //     this.isEditMode = false;
  //     this.editIndex = null;
  //     this.editForm.reset();
  //   } else {
  //     // Start editing for the selected progression
  //     this.isEditMode = true;
  //     this.editIndex = progressionIndex;
  //     this.loadFormConfig();
  //   }
  // }

  toggleEditMode(progressionIndex: number) {
    if (this.isEditMode && this.editIndex === progressionIndex) {
      // Cancel editing
      this.isEditMode = false;
      this.editIndex = null;
      this.editForm.reset();
      this.stepFieldsArray=[];
      this.openIndex = progressionIndex;
    } else {
      // Start editing for the selected progression
      this.isEditMode = true;
      this.editIndex = progressionIndex;
      this.openIndex = progressionIndex;
      this.loadFormConfig();
    }
  }




  loadFormConfig() {


    this._accountService.getFormById(this.response.formType).subscribe((data: any) => {
      this.formConfig = data;
      this.buildForm();
      
    });
  }

  buildForm() {
    const formGroup = this._fb.group({});
    this.stepFieldsArray=[];
    this.fallbackFields = [];

    // Get the progression data for the current editIndex
    const progressionData = this.response?.data?.[this.editIndex!]?.progressionData || [];
    const valueMap = new Map<string, any>();
    const keyJsonSet = new Set<string>();
    progressionData.forEach((item: any) => {
      valueMap.set(item.keyJson, item.value);
      keyJsonSet.add(item.keyJson);
    });

    // Collect and group fields from all workflows whose keyJson matches progressionData
    console.log('Form Workflows:', this.formConfig.formWorkflows[this.editIndex].steps);

      this.formConfig.formWorkflows[this.editIndex].steps.forEach((step: any) => {
        const matchingFields: any[] = [];
        step.fields.forEach((field: any) => {
          if (keyJsonSet.has(field.keyJson) && !['FILE', 'CAPTURE'].includes(field.fieldType)) { // Exclude file/capture fields
            const validators = [];
            if (field.required) {
              validators.push(Validators.required);
            }
            if (field.validation?.min) {
              validators.push(Validators.min(field.validation.min));
            }
            if (field.validation?.max) {
              validators.push(Validators.max(field.validation.max));
            }
            // Handle DATE fields by parsing the initial value
            let initialValue = valueMap.get(field.keyJson) || '';
            if (field.fieldType === 'DATE' && initialValue) {
              const date = new Date(initialValue);
              initialValue = isNaN(date.getTime()) ? '' : date;
            } else if (field.fieldType === 'CHECKBOX') {
              initialValue = this.extractCheckboxValues(initialValue);
            } else if (typeof initialValue === 'string') {
              initialValue = initialValue.trim();
            }
            this.fallbackFields.push(field); // Add to fallbackFields
            formGroup.addControl(field.keyJson, this._fb.control(initialValue, validators));
            matchingFields.push(field);
          }
        });
        if (matchingFields.length > 0) {
          this.stepFieldsArray.push({stepTitle:step.title, fields:matchingFields});
        }
      });
    
    //console.log('fallbackFields:', this.fallbackFields);
    console.log('Form controls:', formGroup.controls);

    this.editForm = formGroup;
  }

  onSubmit(){

    if (this.editForm.invalid) {
      this.editForm.markAllAsTouched();
      return;
    }
    
    this.isLoading = true;
    const payload = this.formatPayload(
        this.editForm.value,
    );
    let confAction = this.modifierActionConfirmation;
    confAction.id = this.response.accountReference;
    confAction.payload = payload;
    
    const confirmationObjectDialog = this._dialog.open(BasicActionConfirmationComponent, { data: confAction });
    this._changeDetectorRef.markForCheck();
    
    
    confirmationObjectDialog.afterClosed().subscribe({

        next: (response) => {
            if(response?.actionExecuted) {
              this._accountService.getAccountById(this.response.accountReference).subscribe((response: any) => {
              this.setRetrievedData(response);
              this._changeDetectorRef.markForCheck();});
            }
            
        },
        error: (error) => {
            this.showAlert = true;
            this.alert = {
                type: 'error',
                message: error?.error?.message ?? error?.message ?? 'Une erreur est survenue.'
            };
        },
        complete: () => {
            this.isLoading = false;
            this.showAlert = false;
            //this.isEditMode = false;
            this._changeDetectorRef.markForCheck();
        }
    });
  }




  formatPayload(formData: any) {
    const formDataList: any[] = [];
    const formDataFileList: any[] = [];
    const mandatoryIdInfo: any = {
      nom: '',
      prenom: '',
      country: '',
      idClient: this.response?.clientReference || '',
      telephone: '',
      adresse: ''
    };

    // Create a map of all fields from formWorkflows for metadata
    const fieldMap = new Map<string, any>();
    if (this.formConfig?.formWorkflows) {
      this.formConfig.formWorkflows.forEach((workflow: any) => {
        workflow.steps.forEach((step: any) => {
          step.fields.forEach((field: any) => {
            fieldMap.set(field.keyJson, field);
          });
        });
      });
    }

    // Map form fields to formDataList and mandatoryIdInfo
    Object.keys(formData).forEach((keyJson) => {
      const fieldConfig = fieldMap.get(keyJson) || { label: keyJson, fieldType: 'TEXT' };
      const value = formData[keyJson];
      const jsonData: any = {
        keyJson,
        label: fieldConfig.label,
        type: fieldConfig.fieldType || 'TEXT',
        value: ''
      };

      if (value instanceof Date) {
        jsonData.value = value.toISOString();
      } else if (Array.isArray(value)) {
        jsonData.value = JSON.stringify(value);
      } else if (value !== null && value !== undefined) {
        jsonData.value = value.toString();
      }

      // Format DATE fields as ISO strings
      formDataList.push(jsonData);

      // Populate mandatoryIdInfo for specific fields
      if (['nom', 'prenom', 'country', 'telephone', 'adresse'].includes(keyJson)) {
        const baseValue = Array.isArray(value) ? value.join(', ') : jsonData.value;
        mandatoryIdInfo[keyJson] = baseValue;
      }
    });

    return {
        ...mandatoryIdInfo, //nom, prenom, country, telephone, adresse
        progression: this.response?.data?.[this.editIndex!]?.progression || '',
        progressionData:formDataList,

        progressionIndex: this.editIndex,
    };
  }

  generateCard() {
    try {
      const doc = buildCardCredit({
        nom: this.response?.nom || '',
        prenoms: this.response?.prenom || 'N/A',
        adresse: this.response?.adresse || 'N/A',
        statut: this.response?.statut || 'Indépendant',
        salemId: this.response?.accountReference || 'N/A',
        country:this.response?.country ||"",
        telephone:this.response.telephone ?? "N/A",

        qrValue: `${environment.salemMarketplaceUrl}/${this.response.signSalemId}`,
        accent: '#7A1146'
      });
      this.pdfDoc = pdfMake.createPdf(doc);
      this.pdfDoc.getBlob((blob: Blob) => {
        this.pdfSrc = URL.createObjectURL(blob) + '#zoom=200&toolbar=1&view=fit';
        this.isLoading = false;
        this._changeDetectorRef.markForCheck();
      }, (error: any) => {
        console.error('PDF generation error:', error);
        this.isLoading = false;
        this._changeDetectorRef.markForCheck();
      });
    } catch (error) {
      console.error('Error generating card:', error);
      this.isLoading = false;
      this._changeDetectorRef.markForCheck();
    }
  }

  getStatusBadgeStyles(): { [key: string]: string } {
    const status = this.response?.status;
    const color = this.statusFormatMap[status]?.color || '#2563eb';
    return {
      'background-color': this.hexToRgba(color, 0.12),
      color
    };
  }

  private hexToRgba(hex: string, alpha: number): string {
    const sanitized = hex.replace('#', '');
    const bigint = parseInt(sanitized, 16);
    const r = (bigint >> 16) & 255;
    const g = (bigint >> 8) & 255;
    const b = bigint & 255;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  onCheckboxChange(controlName: string, optionValue: string, isChecked: boolean): void {
    const control = this.editForm.get(controlName);
    if (!control) {
      return;
    }

    const currentValue = Array.isArray(control.value) ? [...control.value] : [];
    if (isChecked) {
      if (!currentValue.includes(optionValue)) {
        currentValue.push(optionValue);
      }
    } else {
      const index = currentValue.indexOf(optionValue);
      if (index > -1) {
        currentValue.splice(index, 1);
      }
    }
    control.setValue(currentValue);
    control.markAsDirty();
    control.markAsTouched();
  }

  openAttachment(file: any): void {
    const dialogRef = this._dialog.open(AttachmentViewerComponent, {
      data: {
        file,
        loading: true
      },
      panelClass: 'attachment-viewer-dialog'
    });

    const path = file?.value;
    if (!path) {
      dialogRef.componentInstance?.setError('Aucune pièce jointe disponible.');
      return;
    }

    const cached = this.attachmentCache.get(path);
    if (cached) {
      dialogRef.componentInstance?.updateContent(cached.dataUri, cached.mimeType, file?.type);
      return;
    }

    dialogRef.componentInstance?.setLoading();
    this.fetchAttachment(file).subscribe({
      next: (entry) => {
        dialogRef.componentInstance?.updateContent(entry.dataUri, entry.mimeType, file?.type);
      },
      error: () => {
        dialogRef.componentInstance?.setError('Impossible de charger la pièce jointe.');
      }
    });
  }

  downloadAttachment(file: any): void {
    this.fetchAttachment(file).subscribe({
      next: (entry) => {
        const link = document.createElement('a');
        link.href = entry.dataUri;
        link.download = file?.label || 'fichier';
        link.click();
      },
      error: () => {
        this.showAlert = true;
        this.alert = {
          type: 'error',
          message: 'Impossible de télécharger la pièce jointe.'
        };
        this._changeDetectorRef.markForCheck();
      }
    });
  }

  private fetchAttachment(file: any) {
    const path: string = file?.value ?? '';
    const inferredType = this.guessMimeType(path, file?.type);

    if (!path) {
      return of({ dataUri: '', blob: new Blob(), mimeType: inferredType });
    }

    const cached = this.attachmentCache.get(path);
    if (cached) {
      return of(cached);
    }

    return this._accountService.downloadAttachment(path).pipe(
      switchMap((blob) => {
        const effectiveMime = this.resolveMimeType(blob.type, inferredType);

        if (this.shouldTreatAsBase64(blob)) {
          return from(blob.text()).pipe(
            switchMap((raw) => {
              const entry = this.buildEntryFromBase64(raw, effectiveMime, path);
              if (entry) {
                this.attachmentCache.set(path, entry);
                return of(entry);
              }
              return this.readBlobAsDataURL(blob, effectiveMime, path);
            })
          );
        }

        return this.readBlobAsDataURL(blob, effectiveMime, path);
      })
    );
  }

  private readBlobAsDataURL(blob: Blob, mimeType: string, cacheKey: string): Observable<AttachmentCacheEntry> {
    return new Observable<AttachmentCacheEntry>((observer) => {
      const reader = new FileReader();
      reader.onload = () => {
        const dataUri = reader.result as string;
        const entry: AttachmentCacheEntry = {
          dataUri,
          blob,
          mimeType: mimeType || blob.type || 'application/octet-stream'
        };
        this.attachmentCache.set(cacheKey, entry);
        observer.next(entry);
        observer.complete();
      };
      reader.onerror = () => observer.error(reader.error);
      reader.readAsDataURL(blob);
    });
  }

  private buildEntryFromBase64(raw: string, mimeType: string, cacheKey: string): AttachmentCacheEntry | null {
    if (!raw) {
      return null;
    }

    const trimmed = raw.trim().replace(/^"|"$/g, '');

    if (!trimmed) {
      return null;
    }

    let detectedMime = mimeType;
    let base64Payload = trimmed;

    if (trimmed.startsWith('data:')) {
      const commaIndex = trimmed.indexOf(',');
      if (commaIndex === -1) {
        return null;
      }
      const header = trimmed.substring(0, commaIndex);
      const payload = trimmed.substring(commaIndex + 1);
      const mimeMatch = header.match(/data:(.*?);base64/);
      if (mimeMatch && mimeMatch[1]) {
        detectedMime = mimeMatch[1];
      }
      base64Payload = payload;
    } else {
      const cleaned = trimmed.replace(/\s/g, '');
      if (!this.isLikelyBase64(cleaned)) {
        return null;
      }
      base64Payload = cleaned;
    }

    const binaryBlob = this.base64ToBlob(base64Payload, detectedMime || mimeType);
    const dataUri = `data:${detectedMime || mimeType};base64,${base64Payload}`;

    const entry: AttachmentCacheEntry = {
      dataUri,
      blob: binaryBlob,
      mimeType: detectedMime || mimeType
    };

    return entry;
  }

  private resolveMimeType(blobType: string, fallback: string): string {
    if (blobType && blobType !== 'application/octet-stream' && blobType !== 'text/plain') {
      return blobType;
    }
    return fallback || 'application/octet-stream';
  }

  private shouldTreatAsBase64(blob: Blob): boolean {
    if (!blob.type || blob.type === 'text/plain') {
      return true;
    }
    return blob.type === 'application/octet-stream';
  }

  private isLikelyBase64(value: string): boolean {
    if (!value) {
      return false;
    }
    const cleaned = value.replace(/\s/g, '');
    return cleaned.length % 4 === 0 && /^[A-Za-z0-9+/=]+$/.test(cleaned);
  }

  private base64ToBlob(base64: string, mimeType: string): Blob {
    const cleaned = base64.replace(/\s/g, '');
    const byteString = atob(cleaned);
    const len = byteString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = byteString.charCodeAt(i);
    }
    return new Blob([bytes], { type: mimeType || 'application/octet-stream' });
  }

  private guessMimeType(path: string, fallbackType?: string): string {
    const normalizedFallback = fallbackType?.toLowerCase?.();
    if (normalizedFallback === 'capture' || normalizedFallback === 'image') {
      return 'image/jpeg';
    }
    if (normalizedFallback === 'pdf') {
      return 'application/pdf';
    }

    const lowerPath = path?.toLowerCase?.() || '';
    if (lowerPath.endsWith('.pdf')) {
      return 'application/pdf';
    }
    if (lowerPath.endsWith('.png')) {
      return 'image/png';
    }
    if (lowerPath.endsWith('.jpg') || lowerPath.endsWith('.jpeg')) {
      return 'image/jpeg';
    }
    if (lowerPath.endsWith('.gif')) {
      return 'image/gif';
    }
    if (lowerPath.endsWith('.webp')) {
      return 'image/webp';
    }

    return 'application/octet-stream';
  }
}