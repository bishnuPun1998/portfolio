import { Component, inject, OnInit, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ToastrService } from '@iqx-limited/ngx-toastr';

import { Skill, SkillPayload, SkillProficiency, SkillService } from '../services/skill-service';

const LIST_ROUTE = '/portal/skills';

type FieldName = 'name' | 'category' | 'yearsOfExperience' | 'displayOrder';

@Component({
  selector: 'app-skill-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './skill-form.html',
  styleUrl: './skill-form.scss',
})
export class SkillForm implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly skillService = inject(SkillService);
  private readonly toastr = inject(ToastrService);

  readonly listRoute = LIST_ROUTE;
  readonly categories = ['Frontend', 'Backend', 'Database', 'DevOps', 'Mobile', 'Tools', 'Other'];
  readonly proficiencies: SkillProficiency[] = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];

  readonly skillId = this.route.snapshot.paramMap.get('id');
  readonly isEdit = !!this.skillId;

  readonly loading = signal(this.isEdit);
  readonly saving = signal(false);
  readonly error = signal<string | null>(null);

  readonly form = this.fb.group({
    name: ['', Validators.required],
    category: ['Frontend', Validators.required],
    proficiency: this.fb.control<SkillProficiency>('Intermediate', Validators.required),
    yearsOfExperience: [0, [Validators.required, Validators.min(0), Validators.max(60)]],
    description: [''],
    icon: [''],
    isFeatured: [false],
    displayOrder: this.fb.control<number | null>(null, Validators.min(0)),
  });

  ngOnInit(): void {
    if (!this.skillId) return;

    this.skillService.getSkill(this.skillId).subscribe({
      next: (res) => {
        this.populateForm(res.data);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Skill loading failed:', err);
        this.error.set('Could not load this skill.');
        this.loading.set(false);
      },
    });
  }

  private populateForm(data: Skill): void {
    // keep a category that isn't in the fixed list (e.g. older data) selectable
    if (data.category && !this.categories.includes(data.category)) {
      this.categories.push(data.category);
    }

    this.form.patchValue({
      name: data.name,
      category: data.category,
      proficiency: data.proficiency,
      yearsOfExperience: data.yearsOfExperience,
      description: data.description,
      icon: data.icon,
      isFeatured: data.isFeatured,
      displayOrder: data.displayOrder,
    });

    this.form.markAsPristine();
  }

  isInvalid(name: FieldName): boolean {
    const ctrl = this.form.controls[name];
    return ctrl.invalid && (ctrl.touched || ctrl.dirty);
  }

  private buildPayload(): SkillPayload {
    const v = this.form.getRawValue();

    const payload: SkillPayload = {
      name: v.name.trim(),
      category: v.category,
      proficiency: v.proficiency,
      yearsOfExperience: Number(v.yearsOfExperience),
      description: v.description.trim(),
      icon: v.icon.trim(),
      isFeatured: v.isFeatured,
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
    const request$ = this.skillId
      ? this.skillService.updateSkill(this.skillId, payload)
      : this.skillService.createSkill(payload);

    request$.subscribe({
      next: (res) => {
        this.saving.set(false);
        this.toastr.success(
          res.message || (this.isEdit ? 'Skill updated successfully!' : 'Skill created successfully!'),
        );
        this.router.navigate([LIST_ROUTE]);
      },
      error: (err) => {
        console.error('Skill save failed:', err);
        this.error.set(err?.error?.message ?? 'Could not save skill.');
        this.saving.set(false);
      },
    });
  }
}
