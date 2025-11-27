import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDrawer } from '@angular/material/sidenav';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ActivatedRoute, Router } from '@angular/router';
import { fuseAnimations } from '@fuse/animations';
import { FuseAlertType } from '@fuse/components/alert';
import { BasicActionConfirmationComponent } from 'app/modules/admin/common/basic-action-confirmation/basic-action-confirmation.component';
import { BasicActionConfirmation } from 'app/modules/admin/common/basic-action-confirmation/types/basic-actions-confirmation.type';
import { DetailsService } from 'app/modules/admin/common/details/details.service';
import { TableDataService } from 'app/modules/admin/common/table-data/table-data.services';
import { CommonFormBuilderService } from './common-form-builder.service';

@Component({
    selector: 'app-common-form-builder',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, MatIconModule, MatInputModule, MatSelectModule, MatTooltipModule],
    templateUrl: './common-form-builder.component.html',
    animations   : fuseAnimations
})
export class CommonFormBuilderComponent implements OnInit {
    @Input() matDrawer!: MatDrawer;
    @Input() actionType: 'create' | 'update' | 'delete' = 'create';
    @Input() initialData: any = null;
    @Input() formId: string | null = null;
    @Input() formActivityPurpose: 'JOURNAL_ACTIVITE' | 'FORMULAIRE_COLLECTE' = 'FORMULAIRE_COLLECTE';

    formWorkflowForm: FormGroup;
    fieldTypes = ['TEXT', 'NUMBER', 'DATE', 'EMAIL', 'SELECT', 'FILE', 'CHECKBOX', 'RADIO', 'TEXTAREA', 'CAPTURE'];
    fieldTypesLabel = ['Text', 'Numerique', 'Date', 'Email', 'Liste déroulante', 'Fichier (document ou image)', 'Case à cocher', 'Radio', 'Zone de texte', 'Prise de vue'];
    secteurActivites = ['AGRICULTURE', 'INDUSTRIE', 'SERVICES', 'COMMERCE', 'ARTISANAT', 'AUTRE'];
    operators = ['eq', 'neq', 'gt', 'gte', 'lt', 'lte', 'between'];
    scoreImpactTypes = ['ADD', 'MULTIPLY', 'SET'];
    isLoading: boolean = false;
    showAlert: boolean = false;
    
    
    formPurpose :string = this.formActivityPurpose === 'JOURNAL_ACTIVITE' ? 'le journal d\'activité' : 'le formulaire de collecte';
   // endpoint: string = this.formActivityPurpose === 'JOURNAL_ACTIVITE' ? 'form/activityLogs' : 'form';

    alert: { type: FuseAlertType; message: string } = {
        type: 'success',
        message: ''
    };
    response: any;

    fieldTypesWithLabels = this.fieldTypes.map((type, index) => ({
        label: this.fieldTypesLabel[index],
        value: type
    }));
    saveActionConfirmation: BasicActionConfirmation ;
    modifierActionConfirmation: BasicActionConfirmation;
    activerActionConfirmation: BasicActionConfirmation;
    desactivaterActiverActionConfirmation: BasicActionConfirmation;
    
    saveOrUpdateActionConfirmation: BasicActionConfirmation;
    

    constructor(
        private fb: FormBuilder,
        private _router: Router,
        private _activatedRoute: ActivatedRoute,
        private _changeDetectorRef: ChangeDetectorRef,
        private _tableDataService: TableDataService,
        private _detailsService: DetailsService,
        public _dialog: MatDialog,
        public _formBuilderService: CommonFormBuilderService
    ) {
        
    }

    ngOnInit(): void {
        this._formBuilderService.endpoint =  this.formActivityPurpose === 'JOURNAL_ACTIVITE' ? 'form/activityLogs' : 'form';//this.endpoint; // Set the endpoint for the service
        this.createForm();
        this.initialisePayload();
        if (this.initialData) {
            this.response = this.initialData;
            this.populateForm(this.initialData);
        } 
    }

    // createForm() {
    //     this.formWorkflowForm = this.fb.group({
    //         statut: [true],
    //         nom: ['', Validators.required],
    //         description: ['', Validators.required],
    //         idInstitution: ['', Validators.required],
    //         formType: ['', Validators.required],
    //         formId: ['', Validators.required],
    //         secteurActivite: ['AGRICULTURE', Validators.required],
    //         autreSecteurActivite: [''],
    //         version: [''],
    //         formWorkflows: this.fb.array([this.createWorkflow()])
    //     });
    // }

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


    createWorkflow(): FormGroup {
        return this.fb.group({
          libelle: ['', Validators.required],
          description: ['', Validators.required],
          isActive: [true],
          steps: this.fb.array([this.createStep()]),
          scoring: this.createScoring()
        });
      }


    initialisePayload() {
        this.saveActionConfirmation = {
            title: 'Enregistrer',
            label: `Voulez-vous enregistrer ${this.formPurpose} ?`,
            color: 'primary',
            icon: 'save',
            actionType: this.actionType,
            serviceMethodCreate: this._formBuilderService.createFormBuilder,
            payload: { }
        };

        this.modifierActionConfirmation = {
            title: 'Modifier',
            label: `Voulez-vous modifier ${this.formPurpose} ?`,
            color: 'primary',
            icon: 'save',
            actionType: this.actionType,
            serviceMethod: this._formBuilderService.updateFormBuilder,
            payload: { form: {} }
        };

        this.activerActionConfirmation = {
            title: 'Réactiver',
            label: `Voulez-vous réactiver ${this.formPurpose} ?`,
            color: 'primary',
            icon: 'check',
            actionType: this.actionType,
            serviceMethod: this._formBuilderService.toggleFormBuilder,
            payload: { commentaire: '', isValid: true }
        };

        this.desactivaterActiverActionConfirmation = {
            title: 'Désactiver',
            label: `Voulez-vous enregistrer ${this.formPurpose} ?`,
            color: 'primary',
            icon: 'trash',
            actionType: this.actionType,
            serviceMethod: this._formBuilderService.toggleFormBuilder,
            payload: { commentaire: '', isValid: false }
        };

        this.saveOrUpdateActionConfirmation= this.actionType === 'create' ? this.saveActionConfirmation : this.modifierActionConfirmation;
    }

    get formWorkflows(): FormArray {
        return this.formWorkflowForm.get('formWorkflows') as FormArray;
    }

    // createWorkflow(): FormGroup {
    //     return this.fb.group({
    //         libelle: ['', Validators.required],
    //         description: ['', Validators.required],
    //         isActive: [true],
    //         steps: this.fb.array([this.createStep()]),
    //         scoring: this.createScoring()
    //     });
    // }

    addWorkflow() {
        this.formWorkflows.push(this.createWorkflow());
        this._changeDetectorRef.markForCheck();
    }

    removeWorkflow(index: number) {
        if (this.formWorkflows.length <= 1) return;
        this.formWorkflows.removeAt(index);
        this._changeDetectorRef.markForCheck();
    }

    getSteps(workflowIndex: number): FormArray {
        const workflow = this.formWorkflows.at(workflowIndex);
        return workflow ? (workflow.get('steps') as FormArray) : this.fb.array([]);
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
        this._changeDetectorRef.markForCheck();
    }

    removeStep(workflowIndex: number, stepIndex: number) {
        const steps = this.getSteps(workflowIndex);
        if (steps.length <= 1) return;
        steps.removeAt(stepIndex);
        for (let i = 0; i < steps.length; i++) {
            steps.at(i).get('numero')?.setValue(i + 1);
        }
        this._changeDetectorRef.markForCheck();
    }

    getFields(workflowIndex: number, stepIndex: number): FormArray {
        const steps = this.getSteps(workflowIndex);
        const step = steps.at(stepIndex);
        return step ? (step.get('fields') as FormArray) : this.fb.array([]);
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
        const fields = this.getFields(workflowIndex, stepIndex);
        fields.push(this.createField());
        //console.log(`Added field to formWorkflows[${workflowIndex}].steps[${stepIndex}].fields. Total fields: ${fields.length}`);
        this._changeDetectorRef.markForCheck();
    }

    removeField(workflowIndex: number, stepIndex: number, fieldIndex: number) {
        const fields = this.getFields(workflowIndex, stepIndex);
        if (fields.length <= 1) return;
        fields.removeAt(fieldIndex);
        console.log(`Removed field at index ${fieldIndex} from formWorkflows[${workflowIndex}].steps[${stepIndex}].fields. Remaining fields: ${fields.length}`);
        this._changeDetectorRef.markForCheck();
    }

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
        this._changeDetectorRef.markForCheck();
    }

    removeFieldOption(field: FormGroup, optionIndex: number) {
        this.getFieldOptions(field).removeAt(optionIndex);
        this._changeDetectorRef.markForCheck();
    }

    createScoring(): FormGroup {
        return this.fb.group({
            id: ['', null],
            name: ['', null],
            description: ['', null],
            isActive: [true],
            scoreRange: this.fb.group({
                min: [0, null],
                max: [0, null]
            }),
            rules: this.fb.array([this.createRule()])
        });
    }

    getRules(workflowIndex: number): FormArray {
        const workflow = this.formWorkflows.at(workflowIndex);
        const scoring = workflow?.get('scoring');
        return scoring ? (scoring.get('rules') as FormArray) : this.fb.array([]);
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
        this._changeDetectorRef.markForCheck();
    }

    removeRule(workflowIndex: number, ruleIndex: number) {
        this.getRules(workflowIndex).removeAt(ruleIndex);
        this._changeDetectorRef.markForCheck();
    }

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
        this._changeDetectorRef.markForCheck();
    }

    removeCondition(rule: FormGroup, conditionIndex: number) {
        this.getConditions(rule).removeAt(conditionIndex);
        this._changeDetectorRef.markForCheck();
    }

    onSubmit(confAction: BasicActionConfirmation) {
        // if (this.formWorkflowForm.invalid) {
        //     console.log(this.formWorkflowForm)
        //     this.alert = {
        //         type: 'error',
        //         message: 'Veuillez remplir tous les champs requis.'
        //     };
        //     this.showAlert = true;
        //     this.markFormGroupTouched(this.formWorkflowForm);
        //     return;


        // }

        this.isLoading = true;
        const payload = {
            ...this.formWorkflowForm.value,
            idInstitution: '',
            formId: this._activatedRoute.snapshot.params['id'] || '',
        };
        if(confAction.actionType === 'update') {
            confAction.payload.form = payload;
        }
        else {
            confAction.payload= payload;
        }
        confAction.id = this.response?.formType || '';

        const confirmationObjectDialog = this._dialog.open(BasicActionConfirmationComponent, { data: confAction });
        this._changeDetectorRef.markForCheck();
        confirmationObjectDialog.afterClosed().subscribe({
            next: (response) => {
                    this._tableDataService.getDatas().subscribe();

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
                this._changeDetectorRef.markForCheck();
            }
        });
    }

    close() {
        this.matDrawer.close();
        this._detailsService.setId(null);
        this._router.navigate(['../../'], { relativeTo: this._activatedRoute });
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
        if (!data) {
            console.warn('populateForm: No initial data provided');
            return;
        }

        //console.log('populateForm: Initial data:', JSON.stringify(data, null, 2));

        // Clear existing workflows
        while (this.formWorkflows.length) {
            this.formWorkflows.removeAt(0);
        }

        // Patch top-level form fields
        this.formWorkflowForm.patchValue({
            statut: data.statut ?? true,
            nom: data.nom ?? '',
            description: data.description ?? '',
            idInstitution: data.idInstitution ?? '',
            formId: data.formId ?? '',
            formType: data.formType?.includes('PRET_ENTREPRISE') ? 'PRET_ENTREPRISE' : 'PRET_PARTICULIER',
            secteurActivite: data.secteurActivite ?? 'AGRICULTURE',
            autreSecteurActivite: data.autreSecteurActivite ?? '',
            version: data.version ?? ''
        });

        // Initialize workflows
        (data.formWorkflows || []).forEach((workflowData: any, workflowIndex: number) => {
            const workflow = this.createWorkflow();
            workflow.patchValue({
                libelle: workflowData.libelle ?? '',
                description: workflowData.description ?? '',
                isActive: workflowData.isActive ?? true
            });

            // Initialize scoring
            const scoring = workflow.get('scoring') as FormGroup;
            scoring.patchValue({
                id: workflowData.scoring?.id ?? '',
                name: workflowData.scoring?.name ?? '',
                description: workflowData.scoring?.description ?? '',
                isActive: workflowData.scoring?.isActive ?? true,
                scoreRange: {
                    min: workflowData.scoring?.scoreRange?.min ?? 0,
                    max: workflowData.scoring?.scoreRange?.max ?? 1000
                }
            });

            // Initialize rules
            const rules = scoring.get('rules') as FormArray;
            while (rules.length) {
                rules.removeAt(0);
            }
            (workflowData.scoring?.rules || []).forEach((ruleData: any) => {
                const rule = this.createRule();
                rule.patchValue({
                    id: ruleData.id ?? '',
                    name: ruleData.name ?? '',
                    type: ruleData.type ?? 'FORMULA',
                    isActive: ruleData.isActive ?? true,
                    priority: ruleData.priority ?? 1,
                    formula: ruleData.formula ?? '',
                    weight: ruleData.weight ?? 0,
                    description: ruleData.description ?? ''
                });

                // Initialize conditions
                const conditions = rule.get('conditions') as FormArray;
                while (conditions.length) {
                    conditions.removeAt(0);
                }
                (ruleData.conditions || []).forEach((conditionData: any) => {
                    const condition = this.createCondition();
                    condition.patchValue({
                        id: conditionData.id ?? '',
                        name: conditionData.name ?? '',
                        fieldKey: conditionData.fieldKey ?? '',
                        operator: conditionData.operator ?? 'eq',
                        value: conditionData.value ?? '',
                        scoreImpact: {
                            type: conditionData.scoreImpact?.type ?? 'ADD',
                            value: conditionData.scoreImpact?.value ?? 0
                        }
                    });
                    conditions.push(condition);
                });

                rules.push(rule);
            });

            // Initialize steps
            const steps = workflow.get('steps') as FormArray;
            while (steps.length) {
                steps.removeAt(0);
            }
            (workflowData.steps || []).forEach((stepData: any, stepIndex: number) => {
                const step = this.createStep();
                step.patchValue({
                    title: stepData.title ?? '',
                    numero: stepData.numero ?? (stepIndex + 1),
                    stepScoring: {
                        weight: stepData.stepScoring?.weight ?? 0,
                        requiredScore: stepData.stepScoring?.requiredScore ?? 0
                    }
                });

                // Initialize fields
                const fields = step.get('fields') as FormArray;
                while (fields.length) {
                    fields.removeAt(0);
                }
                (stepData.fields || []).forEach((fieldData: any, fieldIndex: number) => {
                    const field = this.createField();
                    field.patchValue({
                        fieldType: fieldData.fieldType ?? 'TEXT',
                        label: fieldData.label ?? '',
                        keyJson: fieldData.keyJson ?? '',
                        required: fieldData.required ?? false,
                        scoringWeight: fieldData.scoringWeight ?? 0,
                        excludeFromScoring: fieldData.excludeFromScoring ?? false,
                        validation: {
                            min: fieldData.validation?.min ?? null,
                            max: fieldData.validation?.max ?? null,
                            message: fieldData.validation?.message ?? ''
                        }
                    });

                    // Initialize options
                    const options = field.get('options') as FormArray;
                    while (options.length) {
                        options.removeAt(0);
                    }
                    (fieldData.options || []).forEach((optionData: any) => {
                        const option = this.createOption();
                        option.patchValue({
                            label: optionData.label ?? '',
                            value: optionData.value ?? '',
                            score: optionData.score ?? 0
                        });
                        options.push(option);
                    });

                    fields.push(field);
                    //fields.push(this.createField());
                   // console.log(`Initialized field[${fieldIndex}] in formWorkflows[${workflowIndex}].steps[${stepIndex}].fields:`, field.value);
                });

                // while (fields.length < 6 ) {
                //     fields.push(this.createField());
                //     console.log(`Added default field to ensure fields[${fields.length - 1}] exists in formWorkflows[${workflowIndex}].steps[${stepIndex}]`);
                // }


                steps.push(step);
                //console.log(`Initialized step[${stepIndex}] in formWorkflows[${workflowIndex}].steps:`, step.value);
            });

            this.formWorkflows.push(workflow);
           // console.log(`Initialized workflow[${workflowIndex}]:`, workflow.value);
        });

        //console.log('Form after population:', JSON.stringify(this.formWorkflowForm.value, null, 2));
        this._changeDetectorRef.markForCheck();
    }
}