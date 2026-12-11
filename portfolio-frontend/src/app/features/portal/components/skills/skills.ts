import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { debounceTime, merge } from 'rxjs';

import { Skill, SkillSearchPayload, SkillService, SearchField } from './services/skill-service';
import { DataTable, TableColumn } from '../../../../shared/components/data-table/data-table';

@Component({
  selector: 'app-skills',
  imports: [ReactiveFormsModule, RouterLink, DataTable],
  templateUrl: './skills.html',
  styleUrl: './skills.scss',
})
export class Skills implements OnInit {
  private readonly skillService = inject(SkillService);
  private readonly router = inject(Router);

  readonly skills = signal<Skill[]>([]);
  readonly api_res = signal<any>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  // Pagination + sorting state (sent to the backend)
  readonly page = signal(1);
  readonly limit = signal(20);
  readonly sortField = signal<string | null>(null);
  readonly sortDir = signal<'ASC' | 'DESC'>('ASC');

  readonly pageSizes = [2, 10, 20, 50, 100];

  readonly categories = ['Frontend', 'Backend', 'Database', 'DevOps', 'Mobile', 'Tools', 'Other'];
  readonly proficiencies = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];

  readonly sortOptions = [
    { value: '', label: 'Default order', kind: 'text' },
    { value: 'displayOrder', label: 'Display order', kind: 'number' },
    { value: 'name', label: 'Name', kind: 'text' },
    { value: 'category', label: 'Category', kind: 'text' },
    { value: 'proficiency', label: 'Proficiency', kind: 'text' },
    { value: 'yearsOfExperience', label: 'Experience (years)', kind: 'number' },
  ];

  readonly sortDirLabel = computed(() => {
    const kind = this.sortOptions.find((o) => o.value === this.sortField())?.kind;
    const asc = this.sortDir() === 'ASC';
    return kind === 'number' ? (asc ? 'Low → High' : 'High → Low') : asc ? 'A–Z' : 'Z–A';
  });

  // Search + filters
  readonly searchControl = new FormControl('', { nonNullable: true });
  readonly searchFieldControl = new FormControl('name', { nonNullable: true });
  readonly categoryControl = new FormControl('all', { nonNullable: true });
  readonly proficiencyControl = new FormControl('all', { nonNullable: true });
  readonly featuredControl = new FormControl<'all' | 'featured' | 'regular'>('all', {
    nonNullable: true,
  });

  readonly columns: TableColumn<Skill>[] = [
    { key: 'name', label: 'Skill' },
    { key: 'category', label: 'Category', type: 'badge' },
    { key: 'proficiency', label: 'Proficiency', type: 'badge' },
    { key: 'yearsOfExperience', label: 'Years' },
    { key: 'description', label: 'Description' },
  ];

  constructor() {
    // Any filter change -> back to page 1 -> reload from the backend
    merge(
      this.searchControl.valueChanges.pipe(debounceTime(400)),
      this.searchFieldControl.valueChanges,
      this.categoryControl.valueChanges,
      this.proficiencyControl.valueChanges,
      this.featuredControl.valueChanges,
    )
      .pipe(takeUntilDestroyed())
      .subscribe(() => {
        this.page.set(1);
        this.loadSkills();
      });
  }

  ngOnInit(): void {
    this.loadSkills();
  }

  onSortFieldChange(value: string): void {
    this.sortField.set(value || null);
    this.page.set(1);
    this.loadSkills();
  }

  toggleSortDir(): void {
    this.sortDir.update((d) => (d === 'ASC' ? 'DESC' : 'ASC'));
    this.page.set(1);
    this.loadSkills();
  }

  onLimitChange(value: string | number): void {
    this.limit.set(Number(value));
    this.page.set(1);
    this.loadSkills();
  }

  /** Builds the payload sent to POST /skills/search */
  private buildPayload(): SkillSearchPayload {
    const fields: SearchField[] = [];

    const term = this.searchControl.value.trim();
    if (term) {
      fields.push({ field: this.searchFieldControl.value, operator: 'contains', value: term });
    }

    const category = this.categoryControl.value;
    if (category !== 'all') {
      fields.push({ field: 'category', operator: 'matches', value: category });
    }

    const proficiency = this.proficiencyControl.value;
    if (proficiency !== 'all') {
      fields.push({ field: 'proficiency', operator: 'matches', value: proficiency });
    }

    const featured = this.featuredControl.value;
    if (featured !== 'all') {
      fields.push({
        field: 'isFeatured',
        operator: 'matches',
        value: String(featured === 'featured'),
      });
    }

    const payload: SkillSearchPayload = { page: this.page(), limit: this.limit(), fields };

    if (this.sortField()) {
      payload.sort_field = this.sortField()!;
      payload.sort = this.sortDir();
    }

    return payload;
  }

  loadSkills(): void {
    this.loading.set(true);
    this.error.set(null);

    this.skillService.searchSkills(this.buildPayload()).subscribe({
      next: (res) => {
        this.skills.set(res.data ?? []);
        this.api_res.set(res);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Skill loading failed:', err);
        this.error.set(err?.error?.message ?? 'Could not load skills.');
        this.loading.set(false);
      },
    });
  }

  clearFilters(): void {
    this.searchControl.setValue('', { emitEvent: false });
    this.categoryControl.setValue('all', { emitEvent: false });
    this.proficiencyControl.setValue('all', { emitEvent: false });
    this.featuredControl.setValue('all', { emitEvent: false });
    this.page.set(1);
    this.loadSkills();
  }

  onView(item: Skill): void {
    this.router.navigate(['/portal/skills', item._id]);
  }

  onEdit(item: Skill): void {
    this.router.navigate(['/portal/skills/edit', item._id]);
  }

  onDelete(item: Skill): void {
    if (!confirm(`Delete skill "${item.name}"?`)) return;

    this.skillService.deleteSkill(item._id).subscribe({
      next: () => this.loadSkills(), // reload so paging/totals stay correct
      error: (err) => {
        console.error('Skill delete failed:', err);
        this.error.set(err?.error?.message ?? 'Could not delete skill.');
      },
    });
  }

  /** Handles a plain page number or an object like { page, limit } */
  on_page(e: any): void {
    this.page.set(typeof e === 'number' ? e : (e?.page ?? 1));
    if (e?.limit) this.limit.set(e.limit);
    this.loadSkills();
  }
}
