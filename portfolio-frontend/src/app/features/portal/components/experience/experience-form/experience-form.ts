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

import { Experience, ExperiencePayload, ExperienceService } from '../services/experience-service';
import { ToastrService } from '@iqx-limited/ngx-toastr';
import { response } from 'express';

const LIST_ROUTE = '/portal/experience';

/** endDate must not be before startDate (yyyy-MM-dd strings compare correctly) */
function dateRangeValidator(group: AbstractControl): ValidationErrors | null {
  const start = group.get('startDate')?.value;
  const end = group.get('endDate')?.value;
  return start && end && end < start ? { dateRange: true } : null;
}

@Component({
  selector: 'app-experience-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './experience-form.html',
  styleUrl: './experience-form.scss',
})
export class ExperienceForm implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly experienceService = inject(ExperienceService);
  private readonly destroyRef = inject(DestroyRef);
  private toastr = inject(ToastrService);

  readonly listRoute = LIST_ROUTE;
  readonly employmentTypes = ['Full-time', 'Part-time', 'Internship', 'Contract', 'Freelance'];

  readonly experienceId = this.route.snapshot.paramMap.get('id');
  readonly isEdit = !!this.experienceId;

  readonly loading = signal(this.isEdit);
  readonly saving = signal(false);
  readonly error = signal<string | null>(null);

  readonly form = this.fb.group(
    {
      company: ['', Validators.required],
      position: ['', Validators.required],
      employmentType: ['Full-time', Validators.required],
      location: ['', Validators.required],
      startDate: ['', Validators.required],
      endDate: [''],
      isCurrent: [false],
      description: [''],
      responsibilities: new FormArray<FormControl<string>>([]),
      technologies: [''], // comma separated in the UI, array in the API
      companyWebsite: [''],
      displayOrder: [1, [Validators.required, Validators.min(0)]],
    },
    { validators: dateRangeValidator },
  );

  get responsibilities(): FormArray<FormControl<string>> {
    return this.form.controls.responsibilities;
  }

  constructor() {
    this.syncEndDate(false);

    // "Currently working here" -> end date is cleared + disabled
    this.form.controls.isCurrent.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((isCurrent) => this.syncEndDate(isCurrent));
  }

  ngOnInit(): void {
    if (this.experienceId) {
      this.experienceService.getExperience(this.experienceId).subscribe({
        next: (res) => {
          //this.toastr.success(res || 'Login successful!', 'Welcome');
          console.log('res:', res);
          this.populateForm(res.data);
          this.loading.set(false);
        },
        error: (err) => {
          console.error('Experience loading failed:', err);
          this.error.set('Could not load this experience.');
          this.loading.set(false);
        },
      });
    } else {
      this.addResponsibility();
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

  private populateForm(data: Experience): void {
    this.responsibilities.clear();
    (data.responsibilities ?? []).forEach((r) => this.addResponsibility(r));
    if (this.responsibilities.length === 0) this.addResponsibility();

    this.form.patchValue({
      company: data.company,
      position: data.position,
      employmentType: data.employmentType,
      location: data.location,
      startDate: this.toDateInput(data.startDate),
      endDate: this.toDateInput(data.endDate),
      isCurrent: data.isCurrent,
      description: data.description,
      technologies: (data.technologies ?? []).join(', '),
      companyWebsite: data.companyWebsite,
      displayOrder: data.displayOrder,
    });

    this.form.markAsPristine();
  }

  addResponsibility(value = ''): void {
    this.responsibilities.push(new FormControl(value, { nonNullable: true }));
  }

  removeResponsibility(index: number): void {
    this.responsibilities.removeAt(index);
    this.form.markAsDirty();
  }

  isInvalid(
    name: 'company' | 'position' | 'location' | 'startDate' | 'endDate' | 'displayOrder',
  ): boolean {
    const ctrl = this.form.controls[name];
    return ctrl.invalid && (ctrl.touched || ctrl.dirty);
  }

  private buildPayload(): ExperiencePayload {
    const v = this.form.getRawValue();
    const clean = (items: string[]) => items.map((i) => i.trim()).filter(Boolean);

    return {
      company: v.company.trim(),
      position: v.position.trim(),
      employmentType: v.employmentType,
      location: v.location.trim(),
      startDate: v.startDate,
      endDate: v.isCurrent || !v.endDate ? null : v.endDate,
      isCurrent: v.isCurrent,
      description: v.description.trim(),
      responsibilities: clean(v.responsibilities),
      technologies: clean(v.technologies.split(',')),
      companyWebsite: v.companyWebsite.trim(),
      displayOrder: Number(v.displayOrder),
    };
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
    const request$ = this.experienceId
      ? this.experienceService.updateExperience(this.experienceId, payload)
      : this.experienceService.createExperience(payload);

    request$.subscribe({
      next: (res) => {
        this.saving.set(false);
        this.toastr.success(res.message || 'Experience updated successfully!');
        console.log('res:', res);
        this.router.navigate([LIST_ROUTE]);
      },
      error: (err) => {
        console.error('Experience save failed:', err);
        this.error.set(err?.error?.message ?? 'Could not save experience.');
        this.saving.set(false);
      },
    });
  }
}
