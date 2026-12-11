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

import {
  Project,
  ProjectPayload,
  ProjectService,
  ProjectStatus,
} from '../services/project-service';

const LIST_ROUTE = '/portal/projects';
const URL_PATTERN = /^https?:\/\/\S+$/i;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** completionDate must not be before startDate (yyyy-MM-dd strings compare correctly) */
function dateRangeValidator(group: AbstractControl): ValidationErrors | null {
  const start = group.get('startDate')?.value;
  const end = group.get('completionDate')?.value;
  return start && end && end < start ? { dateRange: true } : null;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

type TextField =
  | 'title'
  | 'slug'
  | 'category'
  | 'description'
  | 'liveUrl'
  | 'githubUrl'
  | 'thumbnail'
  | 'startDate'
  | 'completionDate'
  | 'displayOrder';

@Component({
  selector: 'app-project-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './project-form.html',
  styleUrl: './project-form.scss',
})
export class ProjectForm implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly projectService = inject(ProjectService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly toastr = inject(ToastrService);

  readonly listRoute = LIST_ROUTE;
  readonly statuses: ProjectStatus[] = ['Planned', 'In Progress', 'Completed', 'On Hold'];
  readonly categories = ['Web Development', 'Mobile App', 'Desktop App', 'API / Backend', 'Data / AI', 'Other'];

  readonly projectId = this.route.snapshot.paramMap.get('id');
  readonly isEdit = !!this.projectId;

  readonly loading = signal(this.isEdit);
  readonly saving = signal(false);
  readonly error = signal<string | null>(null);

  /** once the user types in the slug field we stop auto-generating it from the title */
  private slugEdited = this.isEdit;

  readonly form = this.fb.group(
    {
      title: ['', Validators.required],
      slug: ['', [Validators.required, Validators.pattern(SLUG_PATTERN)]],
      category: ['Web Development', Validators.required],
      status: this.fb.control<ProjectStatus>('In Progress', Validators.required),
      description: ['', Validators.required],
      fullDescription: [''],
      features: new FormArray<FormControl<string>>([]),
      technologies: [''], // comma separated in the UI, array in the API
      liveUrl: ['', Validators.pattern(URL_PATTERN)],
      githubUrl: ['', Validators.pattern(URL_PATTERN)],
      thumbnail: ['', Validators.pattern(URL_PATTERN)],
      gallery: new FormArray<FormControl<string>>([]),
      startDate: ['', Validators.required],
      completionDate: [''],
      isFeatured: [false],
      displayOrder: this.fb.control<number | null>(null, Validators.min(0)),
    },
    { validators: dateRangeValidator },
  );

  get features(): FormArray<FormControl<string>> {
    return this.form.controls.features;
  }

  get gallery(): FormArray<FormControl<string>> {
    return this.form.controls.gallery;
  }

  constructor() {
    // Auto-fill the slug from the title (create mode, until the user edits the slug)
    this.form.controls.title.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((title) => {
        if (!this.slugEdited) {
          this.form.controls.slug.setValue(slugify(title));
        }
      });
  }

  ngOnInit(): void {
    if (this.projectId) {
      this.projectService.getProject(this.projectId).subscribe({
        next: (res) => {
          this.populateForm(res.data);
          this.loading.set(false);
        },
        error: (err) => {
          console.error('Project loading failed:', err);
          this.error.set('Could not load this project.');
          this.loading.set(false);
        },
      });
    } else {
      this.addFeature();
    }
  }

  onSlugInput(): void {
    this.slugEdited = true;
  }

  /** API ISO date -> value accepted by <input type="date"> */
  private toDateInput(iso: string | null): string {
    return iso ? iso.substring(0, 10) : '';
  }

  private populateForm(data: Project): void {
    this.features.clear();
    (data.features ?? []).forEach((f) => this.addFeature(f));
    if (this.features.length === 0) this.addFeature();

    this.gallery.clear();
    (data.gallery ?? []).forEach((g) => this.addGalleryImage(g));

    this.form.patchValue({
      title: data.title,
      slug: data.slug,
      category: data.category,
      status: data.status,
      description: data.description,
      fullDescription: data.fullDescription,
      technologies: (data.technologies ?? []).join(', '),
      liveUrl: data.liveUrl,
      githubUrl: data.githubUrl,
      thumbnail: data.thumbnail ?? '',
      startDate: this.toDateInput(data.startDate),
      completionDate: this.toDateInput(data.completionDate),
      isFeatured: data.isFeatured,
      displayOrder: data.displayOrder,
    });

    this.form.markAsPristine();
  }

  addFeature(value = ''): void {
    this.features.push(new FormControl(value, { nonNullable: true }));
  }

  removeFeature(index: number): void {
    this.features.removeAt(index);
    this.form.markAsDirty();
  }

  addGalleryImage(value = ''): void {
    this.gallery.push(
      new FormControl(value, { nonNullable: true, validators: Validators.pattern(URL_PATTERN) }),
    );
  }

  removeGalleryImage(index: number): void {
    this.gallery.removeAt(index);
    this.form.markAsDirty();
  }

  isInvalid(name: TextField): boolean {
    const ctrl = this.form.controls[name];
    return ctrl.invalid && (ctrl.touched || ctrl.dirty);
  }

  private buildPayload(): ProjectPayload {
    const v = this.form.getRawValue();
    const clean = (items: string[]) => items.map((i) => i.trim()).filter(Boolean);

    const payload: ProjectPayload = {
      title: v.title.trim(),
      slug: v.slug.trim(),
      description: v.description.trim(),
      fullDescription: v.fullDescription.trim(),
      category: v.category,
      technologies: clean(v.technologies.split(',')),
      features: clean(v.features),
      liveUrl: v.liveUrl.trim(),
      githubUrl: v.githubUrl.trim(),
      thumbnail: v.thumbnail.trim() || null,
      gallery: clean(v.gallery),
      startDate: v.startDate,
      completionDate: v.completionDate || null,
      status: v.status,
      isFeatured: v.isFeatured,
    };

    // only send it when filled in (the create payload works without it)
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
    const request$ = this.projectId
      ? this.projectService.updateProject(this.projectId, payload)
      : this.projectService.createProject(payload);

    request$.subscribe({
      next: (res) => {
        this.saving.set(false);
        this.toastr.success(
          res.message || (this.isEdit ? 'Project updated successfully!' : 'Project created successfully!'),
        );
        this.router.navigate([LIST_ROUTE]);
      },
      error: (err) => {
        console.error('Project save failed:', err);
        this.error.set(err?.error?.message ?? 'Could not save project.');
        this.saving.set(false);
      },
    });
  }
}
