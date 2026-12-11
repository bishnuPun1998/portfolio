import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { debounceTime, merge } from 'rxjs';

import {
  Education as EducationModel,
  EducationSearchPayload,
  EducationService,
  SearchField,
} from './services/education-service';
import { DataTable, TableColumn } from '../../../../shared/components/data-table/data-table';

@Component({
  selector: 'app-education',
  imports: [ReactiveFormsModule, RouterLink, DataTable],
  templateUrl: './education.html',
  styleUrl: './education.scss',
})
export class Education implements OnInit {
  private readonly educationService = inject(EducationService);
  private readonly router = inject(Router);

  readonly educations = signal<EducationModel[]>([]);
  readonly api_res = signal<any>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  // Pagination + sorting state (sent to the backend)
  readonly page = signal(1);
  readonly limit = signal(20);
  readonly sortField = signal<string | null>(null);
  readonly sortDir = signal<'ASC' | 'DESC'>('ASC');

  readonly pageSizes = [2, 10, 20, 50, 100];

  readonly degrees = [
    'High School',
    'Diploma',
    "Bachelor's Degree",
    "Master's Degree",
    'Doctorate',
    'Certificate',
    'Other',
  ];

  readonly sortOptions = [
    { value: '', label: 'Default order', kind: 'text' },
    { value: 'displayOrder', label: 'Display order', kind: 'number' },
    { value: 'startDate', label: 'Start date', kind: 'date' },
    { value: 'endDate', label: 'End date', kind: 'date' },
    { value: 'institution', label: 'Institution', kind: 'text' },
    { value: 'degree', label: 'Degree', kind: 'text' },
    { value: 'fieldOfStudy', label: 'Field of study', kind: 'text' },
  ];

  readonly sortDirLabel = computed(() => {
    const kind = this.sortOptions.find((o) => o.value === this.sortField())?.kind;
    const asc = this.sortDir() === 'ASC';
    if (kind === 'date') return asc ? 'Oldest first' : 'Newest first';
    if (kind === 'number') return asc ? 'Low → High' : 'High → Low';
    return asc ? 'A–Z' : 'Z–A';
  });

  // Search + filters
  readonly searchControl = new FormControl('', { nonNullable: true });
  readonly searchFieldControl = new FormControl('institution', { nonNullable: true });
  readonly degreeControl = new FormControl('all', { nonNullable: true });
  readonly statusControl = new FormControl<'all' | 'current' | 'completed'>('all', {
    nonNullable: true,
  });

  readonly columns: TableColumn<EducationModel>[] = [
    { key: 'institution', label: 'Institution' },
    { key: 'degree', label: 'Degree', type: 'badge' },
    { key: 'fieldOfStudy', label: 'Field of study' },
    { key: 'location', label: 'Location' },
    { key: 'grade', label: 'Grade' },
    { key: 'startDate', label: 'Start', type: 'date' },
    { key: 'endDate', label: 'End', type: 'date', nullText: 'Present' },
  ];

  constructor() {
    // Any filter change -> back to page 1 -> reload from the backend
    merge(
      this.searchControl.valueChanges.pipe(debounceTime(400)),
      this.searchFieldControl.valueChanges,
      this.degreeControl.valueChanges,
      this.statusControl.valueChanges,
    )
      .pipe(takeUntilDestroyed())
      .subscribe(() => {
        this.page.set(1);
        this.loadEducations();
      });
  }

  ngOnInit(): void {
    this.loadEducations();
  }

  onSortFieldChange(value: string): void {
    this.sortField.set(value || null);
    this.page.set(1);
    this.loadEducations();
  }

  toggleSortDir(): void {
    this.sortDir.update((d) => (d === 'ASC' ? 'DESC' : 'ASC'));
    this.page.set(1);
    this.loadEducations();
  }

  onLimitChange(value: string | number): void {
    this.limit.set(Number(value));
    this.page.set(1);
    this.loadEducations();
  }

  /** Builds the payload sent to POST /education/search */
  private buildPayload(): EducationSearchPayload {
    const fields: SearchField[] = [];

    const term = this.searchControl.value.trim();
    if (term) {
      fields.push({ field: this.searchFieldControl.value, operator: 'contains', value: term });
    }

    const degree = this.degreeControl.value;
    if (degree !== 'all') {
      fields.push({ field: 'degree', operator: 'matches', value: degree });
    }

    const status = this.statusControl.value;
    if (status !== 'all') {
      fields.push({
        field: 'isCurrent',
        operator: 'matches',
        value: String(status === 'current'),
      });
    }

    const payload: EducationSearchPayload = {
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

  loadEducations(): void {
    this.loading.set(true);
    this.error.set(null);

    this.educationService.searchEducations(this.buildPayload()).subscribe({
      next: (res) => {
        this.educations.set(res.data ?? []);
        this.api_res.set(res);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Education loading failed:', err);
        this.error.set(err?.error?.message ?? 'Could not load education.');
        this.loading.set(false);
      },
    });
  }

  clearFilters(): void {
    this.searchControl.setValue('', { emitEvent: false });
    this.degreeControl.setValue('all', { emitEvent: false });
    this.statusControl.setValue('all', { emitEvent: false });
    this.page.set(1);
    this.loadEducations();
  }

  onView(item: EducationModel): void {
    this.router.navigate(['/portal/education', item._id]);
  }

  onEdit(item: EducationModel): void {
    this.router.navigate(['/portal/education/edit', item._id]);
  }

  onDelete(item: EducationModel): void {
    if (!confirm(`Delete "${item.degree}" at ${item.institution}?`)) return;

    this.educationService.deleteEducation(item._id).subscribe({
      next: () => this.loadEducations(), // reload so paging/totals stay correct
      error: (err) => {
        console.error('Education delete failed:', err);
        this.error.set(err?.error?.message ?? 'Could not delete education.');
      },
    });
  }

  /** Handles a plain page number or an object like { page, limit } */
  on_page(e: any): void {
    this.page.set(typeof e === 'number' ? e : (e?.page ?? 1));
    if (e?.limit) this.limit.set(e.limit);
    this.loadEducations();
  }
}
