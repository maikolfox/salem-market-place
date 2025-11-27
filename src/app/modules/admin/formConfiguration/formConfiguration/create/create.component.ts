import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, FormControl } from '@angular/forms';

@Component({
  selector: 'app-dynamic-form',
  templateUrl: "./create.component.html",
//   styleUrls: ['./create.component.css']
})
export class DynamicFormComponent {
  form: FormGroup;
  json = {
    "id": "",
    "steps": []
  };

  
  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({});
  }

  initializeForm(): void {
    this.form = this.fb.group({
      // Define the form control referenced in your template
      myControl: ['', [Validators.required]] // <-- Match the name used in the template
    });
  }

  addStep() {
    const stepNumber = this.json.steps.length + 1;
    const newStep = {
    form: `Étape ${stepNumber}`,
      numero: stepNumber.toString(),
      fields: []
    };
    this.json.steps.push(newStep);
    this.form.addControl(newStep.numero.toString(), this.fb.group({}));
  }

  addField(stepIndex: number) {
    const step = this.json.steps[stepIndex];
    const newField = {
      id: (step.fields.length + 1).toString(),
      type: 'text',
      key: `field${step.fields.length + 1}`,
      label: `Champ ${step.fields.length + 1}`,
      constraintes: []
    };
    step.fields.push(newField);
    (this.form.get(step.numero.toString()) as FormGroup).addControl(newField.key, new FormControl(''));
  }

  removeField(stepIndex: number, fieldIndex: number) {
    const step = this.json.steps[stepIndex];
    const field = step.fields[fieldIndex];
    step.fields.splice(fieldIndex, 1);
    (this.form.get(step.numero.toString()) as FormGroup).removeControl(field.key);
  }

  generateJson() {
    const payload = {
      id: this.json.id,
      steps: this.json.steps.map(step => ({
        title: step.title,
        numero: step.numero,
        fields: step.fields.map(field => ({
          id: field.id,
          key: field.key,
          value: this.form.get(step.numero.toString()).get(field.key)?.value || ''
        }))
      }))
    };
    console.log(JSON.stringify(payload, null, 2));
  }
}
