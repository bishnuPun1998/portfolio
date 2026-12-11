import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { debounceTime, merge } from 'rxjs';

import {
  Experience as ExperienceModel,
  ExperienceSearchPayload,
  ExperienceService,
  SearchField,
} from './services/experience-service';
import { DataTable, TableColumn } from '../../../../shared/components/data-table/data-table';

@Component({
  selector: 'app-experience',
  imports: [ReactiveFormsModule, RouterLink, DataTable],
  templateUrl: './experience.html',
  styleUrl: './experience.scss',
})
export class Experience implements OnInit {
  private readonly experienceService = inject(ExperienceService);
  private readonly router = inject(Router);

  readonly experiences = signal<ExperienceModel[]>([]);
  readonly api_res = signal<any>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  // Pagination + sorting state (sent to the backend)
  readonly page = signal(1);
  readonly limit = signal(20);
  readonly sortField = signal<string | null>(null); // e.g. 'company'
  readonly sortDir = signal<'ASC' | 'DESC'>('ASC');

  readonly pageSizes = [2, 10, 20, 50, 100];

  readonly sortOptions = [
    { value: '', label: 'Default order', kind: 'text' },
    { value: 'startDate', label: 'Start date', kind: 'date' },
    { value: 'endDate', label: 'End date', kind: 'date' },
    { value: 'company', label: 'Company', kind: 'text' },
    { value: 'position', label: 'Position', kind: 'text' },
    { value: 'location', label: 'Location', kind: 'text' },
    { value: 'employmentType', label: 'Employment type', kind: 'text' },
  ];

  readonly sortDirLabel = computed(() => {
    const kind = this.sortOptions.find(o => o.value === this.sortField())?.kind;
    const asc = this.sortDir() === 'ASC';
    return kind === 'date'
      ? (asc ? 'Oldest first' : 'Newest first')
      : (asc ? 'A–Z' : 'Z–A');
  });

  onSortFieldChange(value: string): void {
    this.sortField.set(value || null);
    this.page.set(1);
    this.loadExperiences();
  }

  toggleSortDir(): void {
    this.sortDir.update(d => (d === 'ASC' ? 'DESC' : 'ASC'));
    this.page.set(1);
    this.loadExperiences();
  }

  onLimitChange(value: string | number): void {
    this.limit.set(Number(value));
    this.page.set(1);
    this.loadExperiences();
  }

  // Search + filters
  readonly searchControl = new FormControl('', { nonNullable: true });
  readonly searchFieldControl = new FormControl('position', { nonNullable: true });
  readonly typeControl = new FormControl('all', { nonNullable: true });
  readonly statusControl = new FormControl<'all' | 'current' | 'past'>('all', {
    nonNullable: true,
  });

  readonly columns: TableColumn<ExperienceModel>[] = [
    { key: 'position', label: 'Position' },
    { key: 'company', label: 'Company' },
    { key: 'employmentType', label: 'Type', type: 'badge' },
    { key: 'location', label: 'Location' },
    { key: 'startDate', label: 'Start', type: 'date' },
    { key: 'endDate', label: 'End', type: 'date', nullText: 'Present' },
    { key: 'technologies', label: 'Technologies', type: 'tags' },
  ];

  /** Fixed list (with pagination the loaded page no longer holds every type) */
  readonly employmentTypes = [
    'Full-time',
    'Part-time',
    'Internship',
    'Freelance',
    'Contract',
    'Self-employed',
  ];

  constructor() {
    // Any filter change -> back to page 1 -> reload from the backend
    merge(
      this.searchControl.valueChanges.pipe(debounceTime(400)),
      this.searchFieldControl.valueChanges,
      this.typeControl.valueChanges,
      this.statusControl.valueChanges,
    )
      .pipe(takeUntilDestroyed())
      .subscribe(() => {
        this.page.set(1);
        this.loadExperiences();
      });
  }

  ngOnInit(): void {
    this.loadExperiences();
  }

  /** Builds the payload sent to POST /experiences/search */
  private buildPayload(): ExperienceSearchPayload {
    const fields: SearchField[] = [];

    const term = this.searchControl.value.trim();
    if (term) {
      fields.push({
        field: this.searchFieldControl.value,
        operator: 'contains',
        value: term,
      });
    }

    const type = this.typeControl.value;
    if (type !== 'all') {
      fields.push({ field: 'employmentType', operator: 'matches', value: type });
    }

    const status = this.statusControl.value;
    if (status !== 'all') {
      fields.push({
        field: 'isCurrent',
        operator: 'matches',
        value: String(status === 'current'),
      });
    }

    const payload: ExperienceSearchPayload = {
      page: this.page(),
      limit: this.limit(),
      fields,
    };

    if (this.sortField()) {
      payload.sort_field = this.sortField()!;
      payload.sort = this.sortDir();
    }

    return payload;
  }

  loadExperiences(): void {
    this.loading.set(true);
    this.error.set(null);

    this.experienceService.searchExperiences(this.buildPayload()).subscribe({
      next: (res) => {
        this.experiences.set(res.data ?? []);
        this.api_res.set(res);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Experience loading failed:', err);
        this.error.set(err?.error?.message ?? 'Could not load experiences.');
        this.loading.set(false);
      },
    });
  }

  clearFilters(): void {
    this.searchControl.setValue('', { emitEvent: false });
    this.typeControl.setValue('all', { emitEvent: false });
    this.statusControl.setValue('all', { emitEvent: false });
    this.page.set(1);
    this.loadExperiences();
  }

  onEdit(item: ExperienceModel): void {
    this.router.navigate(['/portal/experience/edit', item._id]);
  }
  onView(item: ExperienceModel): void {
    this.router.navigate(['/portal/experience', item._id]);
  }

  onDelete(item: ExperienceModel): void {
    if (!confirm(`Delete "${item.position}" at ${item.company}?`)) return;

    this.experienceService.deleteExperience(item._id).subscribe({
      next: () => this.loadExperiences(), // reload so paging/totals stay correct
      error: (err) => {
        console.error('Experience delete failed:', err);
        this.error.set(err?.error?.message ?? 'Could not delete experience.');
      },
    });
  }

  /** Handles a plain page number or an object like { page, limit } */
  on_page(e: any): void {
    this.page.set(typeof e === 'number' ? e : (e?.page ?? 1));
    if (e?.limit) this.limit.set(e.limit);
    this.loadExperiences();
  }
}
