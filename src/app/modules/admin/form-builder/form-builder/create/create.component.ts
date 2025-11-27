
import { Component, Input } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDrawer } from '@angular/material/sidenav';
import { ActivatedRoute, Router } from '@angular/router';
import { FuseAlertType } from '@fuse/components/alert';
import { FormBuilderService } from '../form-builder.service';

@Component({
  selector: 'app-form-workflow-builder',
  templateUrl: './create.component.html',
  styleUrls: ['./ceate.component.scss']
})
export class CreateFormComponent {
  //@Output() formSubmitted = new EventEmitter<any>();
  @Input() matDrawer!:MatDrawer;
  formWorkflowForm: FormGroup;
 fieldTypes = ['TEXT', 'NUMBER', 'DATE', 'EMAIL', 'SELECT', 'FILE', 'CHECKBOX', 'RADIO', 'TEXTAREA','CAPTURE'];
 fieldTypesLabel=['Text', 'Numerique', 'Date', 'Email', 'Liste déroulante', 'fichier (document ou image)', 'Case à cocher', 'Radio', 'Zone de texte','Prise de vue'];
  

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

  constructor(
    private fb: FormBuilder,
    private _router: Router,
    private _activatedRoute: ActivatedRoute,
    private _formBuilderService: FormBuilderService // Assuming you have a service to handle form creation
  ) {
    this.createForm();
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
  onSubmit() {
      this.showAlert = true;

      let payload = {
          ...this.formWorkflowForm.value,
          idInstitution:"",
          formId:"",
      }
      console.log("Payload before modification:", payload);
      if (payload.secteurActivite === 'AUTRE') {
        payload.secteurActivite = payload.autreSecteurActivite;
      }
      // this.formSubmitted.emit(this.formWorkflowForm.value);

      this._formBuilderService.createFormBuilder('form',payload).subscribe({
        next: (response) => {
          console.log("Form created successfully:", response);
          this.matDrawer.close();
          this.alert = {
            type: 'success',
            message: 'formulaire créé avec succès'
          };
          this.showAlert = true;
          this._router.navigate(['../'], {relativeTo: this._activatedRoute});
        },
        error: (error) => {
          this.showAlert = true;
          console.error("Error creating form:", error);
          this.alert = {
            type: 'error',
            message: error.error.message ?? error?.message ?? 'Une erreur est survenue lors de la création du formulaire'
          }
        },
        complete: () => {
            this.showAlert = false; 
          }
      });
    




    // if (!this.formWorkflowForm.valid) {
    //   this.showAlert = true;

    //   let payload = {
    //       ...this.formWorkflowForm.value,
    //       idInstitution:"",
    //       formId:"",
    //   }
    //   if (payload.secteurActivite === 'AUTRE') {
    //     payload.secteurActivite = payload.autreSecteurActivite;
    //   }
    //   // this.formSubmitted.emit(this.formWorkflowForm.value);

    //   this._formBuilderService.createFormBuilder(payload).subscribe({
    //     next: (response) => {
    //       console.log("Form created successfully:", response);
    //       this.matDrawer.close();
    //       this.alert = {
    //         type: 'success',
    //         message: 'formulaire créé avec succès'
    //       };
    //       this.showAlert = true;
    //       this._router.navigate(['../'], {relativeTo: this._activatedRoute});
    //     },
    //     error: (error) => {
    //       this.showAlert = true;
    //       console.error("Error creating form:", error);
    //       this.alert = {
    //         type: 'error',
    //         message: error.error.message ?? error?.message ?? 'Une erreur est survenue lors de la création du formulaire'
    //       }
    //     },
    //     complete: () => {
    //         this.showAlert = false; 
    //       }
    //   });
    // } else {
    //   this.markFormGroupTouched(this.formWorkflowForm);
    // }
  }

  closeForm(){
    this.matDrawer.close();
    this._router.navigate(['../'], {relativeTo: this._activatedRoute});

  }

  private markFormGroupTouched(formGroup: FormGroup | FormArray) {
    Object.values(formGroup.controls).forEach(control => {
      control.markAsTouched();

      if (control instanceof FormGroup || control instanceof FormArray) {
        this.markFormGroupTouched(control);
      }
    });
  }
}