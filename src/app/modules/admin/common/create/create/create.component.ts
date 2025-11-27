import { OverlayRef } from '@angular/cdk/overlay';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Input, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { Observable, Subject, map, startWith } from 'rxjs';
import { fuseAnimations } from '@fuse/animations';
import { MatDrawer } from '@angular/material/sidenav';
import { CreateService } from '../create.service';
import { FormBuilder, FormControl, FormGroup, Validators,ValidatorFn, NgForm } from '@angular/forms';
import { FuseAlertType } from '@fuse/components/alert';
import { TableDataService } from '../../table-data/table-data.services';
@Component({
  selector: 'app-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss'],
  encapsulation  : ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations     : fuseAnimations,
})
export class CreateComponent implements OnInit {


  @Input() matDrawer!:MatDrawer;
  @Input() formFields!:any;
  @Input() constructorPayload!:(args: any) => any;
  @Input("formTitle") formTitle:string ="Formulaire création"
  @Input("endpoint") endpoint:string ;
  @ViewChild("fileInput", { static: false }) fileInput: any;
  
  @ViewChild('formNgForm') formNgForm: NgForm;
  filteredOptions: Observable<string[]>;
  alert: { type: FuseAlertType; message: string } = {
    type: 'success',
    message: ''
  };
  showAlert: boolean = false;
  editMode:boolean=false;
  //utilisateur connecté
  //le utilisateur à affiché
  private _tagsPanelOverlayRef: OverlayRef;
  private _unsubscribeAll: Subject<any> = new Subject<any>();
  isLoading: boolean = false;    

  private fileInputObject: { [key: string]: File } = {}; //cle de tous les champs avec type=file
  
  /**
   * Constructor
   */
  constructor(
      private _changeDetectorRef: ChangeDetectorRef,
      public _dialog:MatDialog,
      private _router: Router,
      private _activatedRoute: ActivatedRoute,
      private _createService:CreateService,
      private formBuilder: FormBuilder,
      private _tableDataService:TableDataService
  )
  {
      
  }
  form: FormGroup;
  _fieldClass = "flex flex-col ";

  
  onFileSelected(event: Event,key): void {
    const fileInput = event.target as HTMLInputElement;
    console.log(event)
    if (fileInput.files && fileInput.files.length > 0) {
      const file = fileInput.files[0];
      console.log('Selected file:', file);
      const fileNameWithExtension = file.name;
      console.log(fileNameWithExtension);
      console.log(key);
      this.form.get(key)?.setValue(fileNameWithExtension);


      this.fileInputObject[key] = file;

    }

  
  
  }
  // -----------------------------------------------------------------------------------------------------
  // @ Lifecycle hooks
  // -----------------------------------------------------------------------------------------------------

  onSubmit(){

      if (this.form.valid){

        //on verifi si le form contient des files
        const filesKeyArray=Object.keys(this.fileInputObject); //pour obtenir un tableau des cle de tous les champs avec type=file
        
        
        let formData :any;


        //si il contient des files on utilise new FormData()
        if(filesKeyArray.length>0){

          formData = new FormData();

          //add all files
          for(const key in this.fileInputObject) {
            formData.append(key, this.fileInputObject[key], this.fileInputObject[key].name);
          }
          const formValues = this.form.getRawValue();
          
          //add all other values
          let otherFieldValues=Object.keys(formValues).filter(key => !filesKeyArray.includes(key));

          otherFieldValues.forEach(key => {
              formData.append(key, formValues[key]); // Append primitive values
          });



        }else{ //sinon quand on a pas file, on utilise un json normal 
          //LE CONSTRUTOR EST-IL VRAIMENT NECESSAIRE ???
          formData = this.constructorPayload(this.form.getRawValue())   ;   
        }

        this._createService.create(this.endpoint,formData).subscribe({
          next:(response)=>{
            this.alert={
              type: 'success',
              message:response.message
            };
            this.showAlert = true;
            this._tableDataService.getDatas().pipe().subscribe();
            this.formNgForm.resetForm();

          }, 
          error: (error) => {
            console.error('Error : ', JSON.stringify(error));
            this.form.enable();
            //this.formNgForm.resetForm();
            this.alert = { type: 'error', message: error.error.message??error.message };
            this.showAlert = true;
            this._changeDetectorRef.detectChanges();
        }
      })
    }

  
  }

  clearFile(key) {
    this.form.get(key)?.setValue("");

    if (this.fileInput) {
      this.fileInput.nativeElement.value = null;
    }

    this._changeDetectorRef.detectChanges();
  }

  




  setupFormFields(): void {
    this.formFields.forEach(field => {
      const validators = [];
      if (field?.validators?.required) {
        validators.push(Validators.required);
        //validators.push(Validators.pattern("\\S"))
      }
      if (field?.validators?.min) {
        validators.push(Validators.minLength(field.validators.min));
      }
      if (field?.validators?.max) {
        validators.push(Validators.maxLength(field.validators.max));
      }
      if (field?.validators?.email) {
        validators.push(Validators.email);
      }
      if(field?.validators?.regex){
        validators.push(Validators.pattern(field.validators.regex));
      }
      if (field?.validators?.minValue) {
        validators.push(Validators.min(field.validators.minValue));
      }

      if (field?.validators?.maxValue) {
        validators.push(Validators.max(field.validators.maxValue));
      }

      //If it's not provide field is write in create
      if(field?.writeInCreate==undefined || field?.writeInCreate==true){
        this.form.addControl(field.key, this.formBuilder.control('', validators));
      }
      //TODO AUTOCOMPLETE FOR SEVERAL PARAMETER
      if (field?.type == "autocomplete") {
        this.filteredOptions = this.form.get(field.key).valueChanges.pipe(
          startWith(''),
          map((value) => {
            const filterValue = value.toLowerCase();
            return field.options.filter(x => x.libelle.toLowerCase().includes(filterValue));
          } ),
        );
        
        // this.filteredOptions[field.key] = this.form.get(field.key).valueChanges.pipe(
        //   startWith(''),
        // //  map((value) => this._filter(value || '')),
       
        // );
      }
      if(field?.type == "file"){
        this.fileInputObject[field.key] = null;
      }  
    });
    this._changeDetectorRef.markForCheck();

    //console.log("Form====>",this.form)
  }



  /**
   * On init
   */
  ngOnInit(): void
  {

     // console.log(this.formFields)
     // console.log(this.matDrawer)
      this.matDrawer.open();
      this.form = this.formBuilder.group({});
      this.setupFormFields();

  }

  /**
   * On destroy
   */
  ngOnDestroy(): void
  {
      // Unsubscribe from all subscriptions
      this._unsubscribeAll.next(null);
      this._unsubscribeAll.complete();

      // Dispose the overlays if they are still on the DOM
      if ( this._tagsPanelOverlayRef )
      {
          this._tagsPanelOverlayRef.dispose();
      }

      //this.closeDrawer();
      this._changeDetectorRef.markForCheck();

  }

  closeForm(){
    this.matDrawer.close();
    this._router.navigate(['../'], {relativeTo: this._activatedRoute});

  }

  closeAlert() {
    this.showAlert = false; // Définir showAlert à false pour masquer l'alerte lorsque l'utilisateur clique sur la croix
  }

  annuler(): void {
    this.showAlert = false;
    // Re-enable the form
   // this.form.disable();
    // Reset the form
    this.formNgForm.resetForm();
    this._changeDetectorRef.detectChanges();
 }
  

}
