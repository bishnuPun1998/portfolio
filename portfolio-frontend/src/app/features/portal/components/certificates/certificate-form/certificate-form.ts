import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ToastrService } from '@iqx-limited/ngx-toastr';

import {
  Certificate,
  CertificatePayload,
  CertificateService,
} from '../services/certificate-service';

const LIST_ROUTE = '/portal/certificates';
const URL_PATTERN = /^https?:\/\/\S+$/i;

/** expiryDate must not be before issueDate (yyyy-MM-dd strings compare correctly) */
function dateRangeValidator(group: AbstractControl): ValidationErrors | null {
  const issue = group.get('issueDate')?.value;
  const expiry = group.get('expiryDate')?.value;
  return issue && expiry && expiry < issue ? { dateRange: true } : null;
}

type FieldName =
  | 'title'
  | 'issuer'
  | 'credentialUrl'
  | 'issueDate'
  | 'expiryDate'
  | 'certificateImage'
  | 'displayOrder';

@Component({
  selector: 'app-certificate-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './certificate-form.html',
  styleUrl: './certificate-form.scss',
})
export class CertificateForm implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly certificateService = inject(CertificateService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly toastr = inject(ToastrService);

  readonly listRoute = LIST_ROUTE;

  readonly certificateId = this.route.snapshot.paramMap.get('id');
  readonly isEdit = !!this.certificateId;

  readonly loading = signal(this.isEdit);
  readonly saving = signal(false);
  readonly error = signal<string | null>(null);

  readonly form = this.fb.group(
    {
      title: ['', Validators.required],
      issuer: ['', Validators.required],
      credentialId: [''],
      credentialUrl: ['', Validators.pattern(URL_PATTERN)],
      issueDate: ['', Validators.required],
      expiryDate: [''],
      doesNotExpire: [false],
      description: [''],
      skills: [''], // comma separated in the UI, array in the API
      certificateImage: ['', Validators.pattern(URL_PATTERN)],
      displayOrder: this.fb.control<number | null>(null, Validators.min(0)),
    },
    { validators: dateRangeValidator },
  );

  constructor() {
    this.syncExpiryDate(false);

    // "Does not expire" -> expiry date is cleared + disabled
    this.form.controls.doesNotExpire.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((neverExpires) => this.syncExpiryDate(neverExpires));
  }

  ngOnInit(): void {
    if (!this.certificateId) return;

    this.certificateService.getCertificate(this.certificateId).subscribe({
      next: (res) => {
        this.populateForm(res.data);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Certificate loading failed:', err);
        this.error.set('Could not load this certificate.');
        this.loading.set(false);
      },
    });
  }

  private syncExpiryDate(neverExpires: boolean): void {
    const expiry = this.form.controls.expiryDate;

    if (neverExpires) {
      expiry.clearValidators();
      expiry.reset('');
      expiry.disable();
    } else {
      expiry.enable();
      expiry.setValidators(Validators.required);
    }
    expiry.updateValueAndValidity();
  }

  /** API ISO date -> value accepted by <input type="date"> */
  private toDateInput(iso: string | null): string {
    return iso ? iso.substring(0, 10) : '';
  }

  private populateForm(data: Certificate): void {
    this.form.patchValue({
      title: data.title?.trim(),
      issuer: data.issuer,
      credentialId: data.credentialId,
      credentialUrl: data.credentialUrl,
      issueDate: this.toDateInput(data.issueDate),
      expiryDate: this.toDateInput(data.expiryDate),
      doesNotExpire: data.doesNotExpire,
      description: data.description,
      skills: (data.skills ?? []).join(', '),
      certificateImage: data.certificateImage ?? '',
      displayOrder: data.displayOrder,
    });

    this.form.markAsPristine();
  }

  isInvalid(name: FieldName): boolean {
    const ctrl = this.form.controls[name];
    return ctrl.invalid && (ctrl.touched || ctrl.dirty);
  }

  private buildPayload(): CertificatePayload {
    const v = this.form.getRawValue();
    const clean = (items: string[]) => items.map((i) => i.trim()).filter(Boolean);

    const payload: CertificatePayload = {
      title: v.title.trim(),
      issuer: v.issuer.trim(),
      credentialId: v.credentialId.trim(),
      credentialUrl: v.credentialUrl.trim(),
      issueDate: v.issueDate,
      expiryDate: v.doesNotExpire || !v.expiryDate ? null : v.expiryDate,
      doesNotExpire: v.doesNotExpire,
      description: v.description.trim(),
      skills: clean(v.skills.split(',')),
      certificateImage: v.certificateImage.trim() || null,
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
    const request$ = this.certificateId
      ? this.certificateService.updateCertificate(this.certificateId, payload)
      : this.certificateService.createCertificate(payload);

    request$.subscribe({
      next: (res) => {
        this.saving.set(false);
        this.toastr.success(
          res.message ||
            (this.isEdit ? 'Certificate updated successfully!' : 'Certificate created successfully!'),
        );
        this.router.navigate([LIST_ROUTE]);
      },
      error: (err) => {
        console.error('Certificate save failed:', err);
        this.error.set(err?.error?.message ?? 'Could not save certificate.');
        this.saving.set(false);
      },
    });
  }
}
