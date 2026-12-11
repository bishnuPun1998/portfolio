import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  FormArray,
  FormControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ToastrService } from '@iqx-limited/ngx-toastr';

import { Education, EducationPayload, EducationService } from '../services/education-service';

const LIST_ROUTE = '/portal/education';
const URL_PATTERN = /^https?:\/\/\S+$/i;

/** endDate must not be before startDate (yyyy-MM-dd strings compare correctly) */
function dateRangeValidator(group: AbstractControl): ValidationErrors | null {
  const start = group.get('startDate')?.value;
  const end = group.get('endDate')?.value;
  return start && end && end < start ? { dateRange: true } : null;
}

type FieldName =
  | 'institution'
  | 'degree'
  | 'fieldOfStudy'
  | 'startDate'
  | 'endDate'
  | 'institutionWebsite'
  | 'displayOrder';

@Component({
  selector: 'app-education-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './education-form.html',
  styleUrl: './education-form.scss',
})
export class EducationForm implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly educationService = inject(EducationService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly toastr = inject(ToastrService);

  readonly listRoute = LIST_ROUTE;
  readonly degrees = [
    'High School',
    'Diploma',
    "Bachelor's Degree",
    "Master's Degree",
    'Doctorate',
    'Certificate',
    'Other',
  ];

  readonly educationId = this.route.snapshot.paramMap.get('id');
  readonly isEdit = !!this.educationId;

  readonly loading = signal(this.isEdit);
  readonly saving = signal(false);
  readonly error = signal<string | null>(null);

  readonly form = this.fb.group(
    {
      institution: ['', Validators.required],
      degree: ["Bachelor's Degree", Validators.required],
      fieldOfStudy: ['', Validators.required],
      location: [''],
      startDate: ['', Validators.required],
      endDate: [''],
      isCurrent: [false],
      grade: [''],
      description: [''],
      achievements: new FormArray<FormControl<string>>([]),
      institutionWebsite: ['', Validators.pattern(URL_PATTERN)],
      displayOrder: this.fb.control<number | null>(null, Validators.min(0)),
    },
    { validators: dateRangeValidator },
  );

  get achievements(): FormArray<FormControl<string>> {
    return this.form.controls.achievements;
  }

  constructor() {
    this.syncEndDate(false);

    // "Currently studying here" -> end date is cleared + disabled
    this.form.controls.isCurrent.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((isCurrent) => this.syncEndDate(isCurrent));
  }

  ngOnInit(): void {
    if (this.educationId) {
      this.educationService.getEducation(this.educationId).subscribe({
        next: (res) => {
          this.populateForm(res.data);
          this.loading.set(false);
        },
        error: (err) => {
          console.error('Education loading failed:', err);
          this.error.set('Could not load this education.');
          this.loading.set(false);
        },
      });
    } else {
      this.addAchievement();
    }
  }

  private syncEndDate(isCurrent: boolean): void {
    const endDate = this.form.controls.endDate;

    if (isCurrent) {
      endDate.clearValidators();
      endDate.reset('');
      endDate.disable();
    } else {
      endDate.enable();
      endDate.setValidators(Validators.required);
    }
    endDate.updateValueAndValidity();
  }

  /** API ISO date -> value accepted by <input type="date"> */
  private toDateInput(iso: string | null): string {
    return iso ? iso.substring(0, 10) : '';
  }

  private populateForm(data: Education): void {
    // keep a degree that isn't in the fixed list selectable
    if (data.degree && !this.degrees.includes(data.degree)) {
      this.degrees.push(data.degree);
    }

    this.achievements.clear();
    (data.achievements ?? []).forEach((a) => this.addAchievement(a));
    if (this.achievements.length === 0) this.addAchievement();

    this.form.patchValue({
      institution: data.institution,
      degree: data.degree,
      fieldOfStudy: data.fieldOfStudy,
      location: data.location,
      startDate: this.toDateInput(data.startDate),
      endDate: this.toDateInput(data.endDate),
      isCurrent: data.isCurrent,
      grade: data.grade,
      description: data.description,
      institutionWebsite: data.institutionWebsite,
      displayOrder: data.displayOrder,
    });

    this.form.markAsPristine();
  }

  addAchievement(value = ''): void {
    this.achievements.push(new FormControl(value, { nonNullable: true }));
  }

  removeAchievement(index: number): void {
    this.achievements.removeAt(index);
    this.form.markAsDirty();
  }

  isInvalid(name: FieldName): boolean {
    const ctrl = this.form.controls[name];
    return ctrl.invalid && (ctrl.touched || ctrl.dirty);
  }

  private buildPayload(): EducationPayload {
    const v = this.form.getRawValue();
    const clean = (items: string[]) => items.map((i) => i.trim()).filter(Boolean);

    const payload: EducationPayload = {
      institution: v.institution.trim(),
      degree: v.degree,
      fieldOfStudy: v.fieldOfStudy.trim(),
      location: v.location.trim(),
      startDate: v.startDate,
      endDate: v.isCurrent || !v.endDate ? null : v.endDate,
      isCurrent: v.isCurrent,
      grade: v.grade.trim(),
      description: v.description.trim(),
      achievements: clean(v.achievements),
      institutionWebsite: v.institutionWebsite.trim(),
    };

    // only send it when filled in
    if (v.displayOrder !== null && v.displayOrder !== undefined && `${v.displayOrder}` !== '') {
      payload.displayOrder = Number(v.displayOrder);
    }

    return payload;
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.error.set('Please fix the highlighted fields.');
      return;
    }

    this.saving.set(true);
    this.error.set(null);

    const payload = this.buildPayload();
    const request$ = this.educationId
      ? this.educationService.updateEducation(this.educationId, payload)
      : this.educationService.createEducation(payload);

    request$.subscribe({
      next: (res) => {
        this.saving.set(false);
        this.toastr.success(
          res.message ||
            (this.isEdit ? 'Education updated successfully!' : 'Education created successfully!'),
        );
        this.router.navigate([LIST_ROUTE]);
      },
      error: (err) => {
        console.error('Education save failed:', err);
        this.error.set(err?.error?.message ?? 'Could not save education.');
        this.saving.set(false);
      },
    });
  }
}
