
import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MatDrawer } from '@angular/material/sidenav';
import { ActivatedRoute, Router } from '@angular/router';
import { FuseAlertType } from '@fuse/components/alert';
import { BasicActionConfirmationComponent } from 'app/modules/admin/common/basic-action-confirmation/basic-action-confirmation.component';
import { BasicActionConfirmation } from 'app/modules/admin/common/basic-action-confirmation/types/basic-actions-confirmation.type';
import { DetailsService } from 'app/modules/admin/common/details/details.service';
import { TableDataService } from 'app/modules/admin/common/table-data/table-data.services';
import { FormBuilderService } from '../form-builder.service';

@Component({
  selector: 'app-form-workflow-details',
  templateUrl: './details.component.html',
  styleUrls: ['./details.component.scss']
})
export class DetailsFormComponent implements OnInit {
  //@Output() formSubmitted = new EventEmitter<any>();
  @Input() matDrawer!:MatDrawer;
  formWorkflowForm: FormGroup;
  fieldTypes = ['TEXT', 'NUMBER', 'DATE', 'EMAIL', 'SELECT', 'FILE', 'CHECKBOX', 'RADIO', 'TEXTAREA','CAPTURE'];
  fieldTypesLabel=['Text', 'Numerique', 'Date', 'Email', 'Liste déroulante', 'fichier (document ou image)', 'Case à cocher', 'Radio', 'Zone de texte','Prise de vue'];
  isLoading: boolean = false;

  fieldTypesWithLabels = this.fieldTypes.map((type, index) => ({
    label: this.fieldTypesLabel[index],
    value: type
  }));

  secteurActivites = ['AGRICULTURE', 'INDUSTRIE', 'SERVICES', 'COMMERCE', 'ARTISANAT','AUTRE'];
  operators = ['eq', 'neq', 'gt', 'gte', 'lt', 'lte', 'between'];
  scoreImpactTypes = ['ADD', 'MULTIPLY', 'SET'];
  showAlert: boolean = false;
  alert: { type: FuseAlertType; message: string } = {
    type: 'success',
    message: ''
  };
  response: any;


  // activerActionConfirmation: BasicActionConfirmation = {
  //     title: 'Réactiver',
  //     label: 'Voulez-vous réactiver ce formulaire ?',
  //     color: 'warn',
  //     icon: 'heroicons_outline:check-circle',
  //     actionType: 'update',
  //     serviceMethod: this._formBuilderService.activationDesactivationFormBuilder,
  //     payload: {
  //       commentaire:"",
  //       isValid: true
  //     }
  // }

  // desactivaterActiverActionConfirmation: BasicActionConfirmation = {
  //     title: 'Désactiver',
  //     label: 'Voulez-vous désactiver ce formulaire ?',
  //     color: 'warn',
  //     icon: 'heroicons_outline:check-circle',
  //     actionType: 'delete',
  //    // serviceMethod: this._pretService.validatePret,
  //     serviceMethod: this._formBuilderService.activationDesactivationFormBuilder,
  //     payload: {
  //       commentaire:"",
  //       isValid: false
  //     }
  // }

  // modifierActionConfirmation: BasicActionConfirmation = {
  //     title: 'Modifier',
  //     label: 'Voulez-vous modifier ce formulaire ?',
  //     icon: 'heroicons_outline:check-circle',
  //     actionType: 'update',
  //     serviceMethod: this._formBuilderService.updateFormBuilder,
  //     payload: {
  //       commentaire:"",
  //       form:{}
  //     }
  // }

  constructor(
    private fb: FormBuilder,
    private _router: Router,
    private _activatedRoute: ActivatedRoute,
   // private _formBuilderService: FormBuilderService,
    private _changeDetectorRef: ChangeDetectorRef,
    private _tableDataService: TableDataService,
    private _detailsService: DetailsService,
    public _dialog:MatDialog,// Assuming you have a service to handle form creation
  ) {
    //this.createForm();
  }

  ngOnInit(): void {
    // Initialize the form on component load
    this.createForm();

    this._detailsService.data$.subscribe((data) => {
      if (data) {
        this.response = data;
        this.populateForm(data);
      }
    });
    

  }
  createForm() {
    this.formWorkflowForm = this.fb.group({
      statut: [true],
      nom: ['', Validators.required],
      description: ['', Validators.required],
      idInstitution: ['', Validators.required],
      formType: ['', Validators.required],
      formId: ['', Validators.required],
      secteurActivite: ['AGRICULTURE', Validators.required],
      autreSecteurActivite: [''],
      version: [''],
      formWorkflows: this.fb.array([this.createWorkflow()])
    });
  }

  // Workflow methods
  get formWorkflows(): FormArray {
    return this.formWorkflowForm.get('formWorkflows') as FormArray;
  }

  createWorkflow(): FormGroup {
    return this.fb.group({
      libelle: ['', Validators.required],
      description: ['', Validators.required],
      isActive: [true],
      steps: this.fb.array([this.createStep()]),
      scoring: this.createScoring()
    });
  }

  addWorkflow() {
    this.formWorkflows.push(this.createWorkflow());
  }

  removeWorkflow(index: number) {
    if (this.formWorkflows.length <= 1) {
      return; // Prevent removing the last workflow
    }
    this.formWorkflows.removeAt(index);
  }

  // Step methods
  getSteps(workflowIndex: number): FormArray {
    return this.formWorkflows.at(workflowIndex).get('steps') as FormArray;
  }

  createStep(): FormGroup {
    return this.fb.group({
      title: ['', Validators.required],
      numero: [1, Validators.required],
      fields: this.fb.array([this.createField()]),
      stepScoring: this.fb.group({
        weight: [0, [Validators.required, Validators.min(0), Validators.max(1)]],
        requiredScore: [0, Validators.required]
      })
    });
  }

  addStep(workflowIndex: number) {
    const steps = this.getSteps(workflowIndex);
    const newStep = this.createStep();
    newStep.get('numero')?.setValue(steps.length + 1);
    steps.push(newStep);
  }

  removeStep(workflowIndex: number, stepIndex: number) {
    const steps = this.getSteps(workflowIndex);
    steps.removeAt(stepIndex);
    
    // Update step numbers
    for (let i = 0; i < steps.length; i++) {
      steps.at(i).get('numero')?.setValue(i + 1);
    }
  }

  // Field methods
  getFields(workflowIndex: number, stepIndex: number): FormArray {
    return this.getSteps(workflowIndex).at(stepIndex).get('fields') as FormArray;
  }

  createField(): FormGroup {
    return this.fb.group({
      fieldType: ['TEXT', Validators.required],
      label: ['', Validators.required],
      keyJson: ['', Validators.required],
      required: [false],
      scoringWeight: [0],
      excludeFromScoring: [false],
      validation: this.fb.group({
        min: [null],
        max: [null],
        message: ['']
      }),
      options: this.fb.array([])
    });
  }

  addField(workflowIndex: number, stepIndex: number) {
    this.getFields(workflowIndex, stepIndex).push(this.createField());
  }

  removeField(workflowIndex: number, stepIndex: number, fieldIndex: number) {
    this.getFields(workflowIndex, stepIndex).removeAt(fieldIndex);
  }

  // Field Options methods
  getFieldOptions(field: FormGroup): FormArray {
    return field.get('options') as FormArray;
  }

  createOption(): FormGroup {
    return this.fb.group({
      label: ['', Validators.required],
      value: ['', Validators.required],
      score: [0]
    });
  }

  addFieldOption(field: FormGroup) {
    this.getFieldOptions(field).push(this.createOption());
  }

  removeFieldOption(field: FormGroup, optionIndex: number) {
    this.getFieldOptions(field).removeAt(optionIndex);
  }

  // Scoring methods
  createScoring(): FormGroup {
    return this.fb.group({
      id: ['', Validators.required],
      name: ['', Validators.required],
      description: ['', Validators.required],
      isActive: [true],
      scoreRange: this.fb.group({
        min: [0, Validators.required],
        max: [1000, Validators.required]
      }),
      rules: this.fb.array([this.createRule()])
    });
  }

  // Rule methods
  getRules(workflowIndex: number): FormArray {
    return this.formWorkflows.at(workflowIndex).get('scoring.rules') as FormArray;
  }

  createRule(): FormGroup {
    return this.fb.group({
      id: ['', Validators.required],
      name: ['', Validators.required],
      type: ['FORMULA', Validators.required],
      isActive: [true],
      priority: [1, Validators.required],
      formula: [''],
      weight: [0, Validators.required],
      description: [''],
      conditions: this.fb.array([])
    });
  }

  addRule(workflowIndex: number) {
    this.getRules(workflowIndex).push(this.createRule());
  }

  removeRule(workflowIndex: number, ruleIndex: number) {
    this.getRules(workflowIndex).removeAt(ruleIndex);
  }

  // Condition methods
  getConditions(rule: FormGroup): FormArray {
    return rule.get('conditions') as FormArray;
  }

  createCondition(): FormGroup {
    return this.fb.group({
      id: ['', Validators.required],
      name: ['', Validators.required],
      fieldKey: ['', Validators.required],
      operator: ['eq', Validators.required],
      value: [''],
      scoreImpact: this.fb.group({
        type: ['ADD', Validators.required],
        value: [0, Validators.required]
      })
    });
  }

  addCondition(rule: FormGroup) {
    this.getConditions(rule).push(this.createCondition());
  }

  removeCondition(rule: FormGroup, conditionIndex: number) {
    this.getConditions(rule).removeAt(conditionIndex);
  }

  // Form submission

  // handleButtonClick(modifierActionConfirmation)
  // onSubmit(confAction: BasicActionConfirmation) {
  //     this.showAlert = true;
  //     let payload = {
  //         ...this.formWorkflowForm.value,
  //         idInstitution:"",
  //         formId:this._activatedRoute.snapshot.params['id'],
  //     }
  //     console.log("Payload before modification:", payload);

  //     confAction.payload.form = payload;
      
  //     this.handleButtonClick(confAction);
  //     // this.formSubmitted.emit(this.formWorkflowForm.value);

  //     // this._formBuilderService.updateFormBuilder(this._activatedRoute.snapshot.params['id'], payload).subscribe({
  //     //   next: (response) => {
  //     //     console.log("Form created successfully:", response);
  //     //     this.matDrawer.close();
  //     //     this.alert = {
  //     //       type: 'success',
  //     //       message: 'formulaire créé avec succès'
  //     //     };
  //     //     this.showAlert = true;
  //     //     this._router.navigate(['../../'], {relativeTo: this._activatedRoute});
  //     //   },
  //     //   error: (error) => {
  //     //     this.showAlert = true;
  //     //     console.error("Error creating form:", error);
  //     //     this.alert = {
  //     //       type: 'error',
  //     //       message: error.error.message ?? error?.message ?? 'Une erreur est survenue lors de la création du formulaire'
  //     //     }
  //     //   },
  //     //   complete: () => {
  //     //       this.showAlert = false; 
  //     //     }
  //     // });

  // }

  onSubmit(confAction: BasicActionConfirmation) {
      let payload = {
          ...this.formWorkflowForm.value,
          idInstitution:"",
          formId:this._activatedRoute.snapshot.params['id'],
      }
    
      //ajouter l'id de la demande dans l'action confirmation
      confAction.id = this.response.formType;
      confAction.payload.form = payload;
      this.isLoading = true;

      const confirmationObjectDialog = this._dialog.open(BasicActionConfirmationComponent,{data:  confAction, });
      this._changeDetectorRef.markForCheck(); 
      confirmationObjectDialog.afterClosed().subscribe({
          next:(response)=>{
            if(response?.actionExecuted){
                this._tableDataService.getDatas().pipe().subscribe();
                this._router.navigate(['../../'], { relativeTo: this._activatedRoute });
                this.matDrawer.close();
            }
            this._changeDetectorRef.markForCheck();
          },
          error: (error) => {console.error('Error : ', JSON.stringify(error));},
          complete: () => {
            this.isLoading = false;
            this.showAlert = false;
          }
        });
      
  }



  close(){
    this.matDrawer.close();
    this._detailsService.setId(null);
    this._router.navigate(['../../'], {relativeTo: this._activatedRoute});

  }

  private markFormGroupTouched(formGroup: FormGroup | FormArray) {
    Object.values(formGroup.controls).forEach(control => {
      control.markAsTouched();

      if (control instanceof FormGroup || control instanceof FormArray) {
        this.markFormGroupTouched(control);
      }
    });
  }



  populateForm(data: any) {
    // Clear existing workflows
    while (this.formWorkflows.length) {
      this.formWorkflows.removeAt(0);
    }

    // Patch top-level form values
    this.formWorkflowForm.patchValue({
      statut: data.statut,
      nom: data.nom,
      
      description: data.description,
      idInstitution: data.idInstitution,
      formId: data.formId,
      formType: data.formType.includes('PRET_ENTREPRISE') ? 'PRET_ENTREPRISE' : 'PRET_PARTICULIER',
      secteurActivite: data.secteurActivite,
      autreSecteurActivite: data.autreSecteurActivite,
      version: data.version
    });

    // Populate workflows
    data.formWorkflows.forEach((workflowData: any) => {
      const workflow = this.createWorkflow();
      workflow.patchValue({
        libelle: workflowData.libelle,
        description: workflowData.description,
        isActive: workflowData.isActive
      });

      // Populate scoring
      const scoring = workflow.get('scoring') as FormGroup;
      scoring.patchValue({
        id: workflowData.scoring.id,
        name: workflowData.scoring.name,
        description: workflowData.scoring.description,
        isActive: workflowData.scoring.isActive,
        scoreRange: workflowData.scoring.scoreRange
      });

      // Populate scoring rules
      const rules = scoring.get('rules') as FormArray;
      while (rules.length) {
        rules.removeAt(0);
      }
      workflowData.scoring.rules.forEach((ruleData: any) => {
        const rule = this.createRule();
        rule.patchValue({
          id: ruleData.id,
          name: ruleData.name,
          type: ruleData.type,
          isActive: ruleData.isActive,
          priority: ruleData.priority,
          formula: ruleData.formula,
          weight: ruleData.weight,
          description: ruleData.description
        });

        // Populate conditions
        const conditions = rule.get('conditions') as FormArray;
        while (conditions.length) {
          conditions.removeAt(0);
        }
        ruleData.conditions.forEach((conditionData: any) => {
          const condition = this.createCondition();
          condition.patchValue({
            id: conditionData.id,
            name: conditionData.name,
            fieldKey: conditionData.fieldKey,
            operator: conditionData.operator,
            value: conditionData.value,
            scoreImpact: conditionData.scoreImpact
          });
          conditions.push(condition);
        });

        rules.push(rule);
      });

      // Populate steps
      const steps = workflow.get('steps') as FormArray;
      while (steps.length) {
        steps.removeAt(0);
      }
      workflowData.steps.forEach((stepData: any) => {
        const step = this.createStep();
        step.patchValue({
          title: stepData.title,
          numero: stepData.numero,
          stepScoring: stepData.stepScoring
        });

        // Populate fields
        const fields = step.get('fields') as FormArray;
        while (fields.length) {
          fields.removeAt(0);
        }
        stepData.fields.forEach((fieldData: any) => {
          const field = this.createField();
          field.patchValue({
            fieldType: fieldData.fieldType,
            label: fieldData.label,
            keyJson: fieldData.keyJson,
            required: fieldData.required,
            scoringWeight: fieldData.scoringWeight,
            excludeFromScoring: fieldData.excludeFromScoring,
            validation: fieldData.validation
          });

          // Populate field options
          const options = field.get('options') as FormArray;
          while (options.length) {
            options.removeAt(0);
          }
          fieldData.options.forEach((optionData: any) => {
            const option = this.createOption();
            option.patchValue({
              label: optionData.label,
              value: optionData.value,
              score: optionData.score
            });
            options.push(option);
          });

          fields.push(field);
        });

        steps.push(step);
      });

      this.formWorkflows.push(workflow);
    });
  }



  handleButtonClick(confAction: BasicActionConfirmation) {
      //ajouter l'id de la demande dans l'action confirmation
      confAction.id = this.response.formType;
      this.isLoading = true;

      const confirmationObjectDialog = this._dialog.open(BasicActionConfirmationComponent,{data:  confAction, });
      this._changeDetectorRef.markForCheck(); 
      confirmationObjectDialog.afterClosed().subscribe({
          next:(response)=>{
            if(response?.actionExecuted){
                this._tableDataService.getDatas().pipe().subscribe();
                this._router.navigate(['../../'], { relativeTo: this._activatedRoute });
                this.matDrawer.close();
            }
            this._changeDetectorRef.markForCheck();
          },
          error: (error) => {console.error('Error : ', JSON.stringify(error));},
          complete: () => {
            this.isLoading = false;
            this.showAlert = false;
          }
        });
      
  }


}