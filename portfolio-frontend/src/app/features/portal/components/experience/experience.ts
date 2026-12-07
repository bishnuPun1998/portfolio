import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { Experience as ExperienceModel, ExperienceService } from './services/experience-service';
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

  // Search + filters (reactive controls -> signals)
  readonly searchControl = new FormControl('', { nonNullable: true });
  readonly typeControl = new FormControl('all', { nonNullable: true });
  readonly statusControl = new FormControl<'all' | 'current' | 'past'>('all', {
    nonNullable: true,
  });

  private readonly search = toSignal(this.searchControl.valueChanges, { initialValue: '' });
  private readonly type = toSignal(this.typeControl.valueChanges, { initialValue: 'all' });
  private readonly status = toSignal(this.statusControl.valueChanges, { initialValue: 'all' });

  readonly columns: TableColumn<ExperienceModel>[] = [
    { key: 'position', label: 'Position' },
    { key: 'company', label: 'Company' },
    { key: 'employmentType', label: 'Type', type: 'badge' },
    { key: 'location', label: 'Location' },
    { key: 'startDate', label: 'Start', type: 'date' },
    { key: 'endDate', label: 'End', type: 'date', nullText: 'Present' },
    { key: 'technologies', label: 'Technologies', type: 'tags' },
  ];

  /** Employment types that actually exist in the data -> filter options */
  readonly employmentTypes = computed(() => [
    ...new Set(
      this.experiences()
        .map((e) => e.employmentType)
        .filter(Boolean),
    ),
  ]);

  readonly filtered = computed(() => {
    const term = this.search().trim().toLowerCase();
    const type = this.type();
    const status = this.status();

    return this.experiences()
      .filter((e) => {
        const matchesSearch =
          !term ||
          [e.company, e.position, e.location, ...e.technologies]
            .join(' ')
            .toLowerCase()
            .includes(term);
        const matchesType = type === 'all' || e.employmentType === type;
        const matchesStatus =
          status === 'all' || (status === 'current' ? e.isCurrent : !e.isCurrent);

        return matchesSearch && matchesType && matchesStatus;
      })
      .sort((a, b) => a.displayOrder - b.displayOrder);
  });

  ngOnInit(): void {
    this.loadExperiences();
  }

  loadExperiences(): void {
    this.loading.set(true);
    this.experienceService.getExperiences().subscribe({
      next: (res) => {
        this.experiences.set(res.data ?? []);
        this.api_res.set(res);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Experience loading failed:', err);
        this.error.set('Could not load experiences.');
        this.loading.set(false);
      },
    });
  }

  clearFilters(): void {
    this.searchControl.setValue('');
    this.typeControl.setValue('all');
    this.statusControl.setValue('all');
  }

  onEdit(item: ExperienceModel): void {
    this.router.navigate(['/experience/edit', item._id]);
  }

  onDelete(item: ExperienceModel): void {
    if (!confirm(`Delete "${item.position}" at ${item.company}?`)) return;

    this.experienceService.deleteExperience(item._id).subscribe({
      next: () => {
        this.experiences.update((list) => list.filter((e) => e._id !== item._id));
      },
      error: (err) => {
        console.error('Experience delete failed:', err);
        this.error.set(err?.error?.message ?? 'Could not delete experience.');
      },
    });
  }
  on_page(page: any) {
    console.log('pg:', page);
    this.loadExperiences();
  }
}
