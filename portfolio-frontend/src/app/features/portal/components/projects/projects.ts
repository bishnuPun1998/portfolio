import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { debounceTime, merge } from 'rxjs';

import {
  Project,
  ProjectSearchPayload,
  ProjectService,
  SearchField,
} from './services/project-service';
import { DataTable, TableColumn } from '../../../../shared/components/data-table/data-table';

@Component({
  selector: 'app-projects',
  imports: [ReactiveFormsModule, RouterLink, DataTable],
  templateUrl: './projects.html',
  styleUrl: './projects.scss',
})
export class Projects implements OnInit {
  private readonly projectService = inject(ProjectService);
  private readonly router = inject(Router);

  readonly projects = signal<Project[]>([]);
  readonly api_res = signal<any>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  // Pagination + sorting state (sent to the backend)
  readonly page = signal(1);
  readonly limit = signal(20);
  readonly sortField = signal<string | null>(null);
  readonly sortDir = signal<'ASC' | 'DESC'>('ASC');

  readonly pageSizes = [2, 10, 20, 50, 100];

  readonly sortOptions = [
    { value: '', label: 'Default order', kind: 'text' },
    { value: 'displayOrder', label: 'Display order', kind: 'number' },
    { value: 'title', label: 'Title', kind: 'text' },
    { value: 'category', label: 'Category', kind: 'text' },
    { value: 'status', label: 'Status', kind: 'text' },
    { value: 'startDate', label: 'Start date', kind: 'date' },
    { value: 'completionDate', label: 'Completion date', kind: 'date' },
  ];

  readonly statuses = ['Planned', 'In Progress', 'Completed', 'On Hold'];

  readonly sortDirLabel = computed(() => {
    const kind = this.sortOptions.find((o) => o.value === this.sortField())?.kind;
    const asc = this.sortDir() === 'ASC';
    if (kind === 'date') return asc ? 'Oldest first' : 'Newest first';
    if (kind === 'number') return asc ? 'Low → High' : 'High → Low';
    return asc ? 'A–Z' : 'Z–A';
  });

  // Search + filters
  readonly searchControl = new FormControl('', { nonNullable: true });
  readonly searchFieldControl = new FormControl('title', { nonNullable: true });
  readonly statusControl = new FormControl('all', { nonNullable: true });
  readonly featuredControl = new FormControl<'all' | 'featured' | 'regular'>('all', {
    nonNullable: true,
  });

  readonly columns: TableColumn<Project>[] = [
    { key: 'title', label: 'Title' },
    { key: 'category', label: 'Category', type: 'badge' },
    { key: 'status', label: 'Status', type: 'badge' },
    { key: 'technologies', label: 'Technologies', type: 'tags' },
    { key: 'startDate', label: 'Start', type: 'date' },
    { key: 'completionDate', label: 'Completed', type: 'date', nullText: 'Ongoing' },
  ];

  constructor() {
    // Any filter change -> back to page 1 -> reload from the backend
    merge(
      this.searchControl.valueChanges.pipe(debounceTime(400)),
      this.searchFieldControl.valueChanges,
      this.statusControl.valueChanges,
      this.featuredControl.valueChanges,
    )
      .pipe(takeUntilDestroyed())
      .subscribe(() => {
        this.page.set(1);
        this.loadProjects();
      });
  }

  ngOnInit(): void {
    this.loadProjects();
  }

  onSortFieldChange(value: string): void {
    this.sortField.set(value || null);
    this.page.set(1);
    this.loadProjects();
  }

  toggleSortDir(): void {
    this.sortDir.update((d) => (d === 'ASC' ? 'DESC' : 'ASC'));
    this.page.set(1);
    this.loadProjects();
  }

  onLimitChange(value: string | number): void {
    this.limit.set(Number(value));
    this.page.set(1);
    this.loadProjects();
  }

  /** Builds the payload sent to POST /projects/search */
  private buildPayload(): ProjectSearchPayload {
    const fields: SearchField[] = [];

    const term = this.searchControl.value.trim();
    if (term) {
      fields.push({ field: this.searchFieldControl.value, operator: 'contains', value: term });
    }

    const status = this.statusControl.value;
    if (status !== 'all') {
      fields.push({ field: 'status', operator: 'matches', value: status });
    }

    const featured = this.featuredControl.value;
    if (featured !== 'all') {
      fields.push({
        field: 'isFeatured',
        operator: 'matches',
        value: String(featured === 'featured'),
      });
    }

    const payload: ProjectSearchPayload = {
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

  loadProjects(): void {
    this.loading.set(true);
    this.error.set(null);

    this.projectService.searchProjects(this.buildPayload()).subscribe({
      next: (res) => {
        this.projects.set(res.data ?? []);
        this.api_res.set(res);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Project loading failed:', err);
        this.error.set(err?.error?.message ?? 'Could not load projects.');
        this.loading.set(false);
      },
    });
  }

  clearFilters(): void {
    this.searchControl.setValue('', { emitEvent: false });
    this.statusControl.setValue('all', { emitEvent: false });
    this.featuredControl.setValue('all', { emitEvent: false });
    this.page.set(1);
    this.loadProjects();
  }

  onView(item: Project): void {
    this.router.navigate(['/projects', item._id]);
  }

  onEdit(item: Project): void {
    this.router.navigate(['/projects/edit', item._id]);
  }

  onDelete(item: Project): void {
    if (!confirm(`Delete project "${item.title}"?`)) return;

    this.projectService.deleteProject(item._id).subscribe({
      next: () => this.loadProjects(), // reload so paging/totals stay correct
      error: (err) => {
        console.error('Project delete failed:', err);
        this.error.set(err?.error?.message ?? 'Could not delete project.');
      },
    });
  }

  /** Handles a plain page number or an object like { page, limit } */
  on_page(e: any): void {
    this.page.set(typeof e === 'number' ? e : (e?.page ?? 1));
    if (e?.limit) this.limit.set(e.limit);
    this.loadProjects();
  }
}
