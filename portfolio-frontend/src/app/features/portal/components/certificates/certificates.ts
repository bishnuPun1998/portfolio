import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { debounceTime, merge } from 'rxjs';

import {
  Certificate,
  CertificateSearchPayload,
  CertificateService,
  SearchField,
} from './services/certificate-service';
import { DataTable, TableColumn } from '../../../../shared/components/data-table/data-table';

@Component({
  selector: 'app-certificates',
  imports: [ReactiveFormsModule, RouterLink, DataTable],
  templateUrl: './certificates.html',
  styleUrl: './certificates.scss',
})
export class Certificates implements OnInit {
  private readonly certificateService = inject(CertificateService);
  private readonly router = inject(Router);

  readonly certificates = signal<Certificate[]>([]);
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
    { value: 'issuer', label: 'Issuer', kind: 'text' },
    { value: 'issueDate', label: 'Issue date', kind: 'date' },
    { value: 'expiryDate', label: 'Expiry date', kind: 'date' },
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
  readonly searchFieldControl = new FormControl('title', { nonNullable: true });
  readonly expiryControl = new FormControl<'all' | 'never' | 'expires'>('all', {
    nonNullable: true,
  });

  readonly columns: TableColumn<Certificate>[] = [
    { key: 'title', label: 'Title' },
    { key: 'issuer', label: 'Issuer' },
    { key: 'credentialId', label: 'Credential ID' },
    { key: 'issueDate', label: 'Issued', type: 'date' },
    { key: 'expiryDate', label: 'Expires', type: 'date', nullText: 'No expiry' },
    { key: 'skills', label: 'Skills', type: 'tags' },
  ];

  constructor() {
    // Any filter change -> back to page 1 -> reload from the backend
    merge(
      this.searchControl.valueChanges.pipe(debounceTime(400)),
      this.searchFieldControl.valueChanges,
      this.expiryControl.valueChanges,
    )
      .pipe(takeUntilDestroyed())
      .subscribe(() => {
        this.page.set(1);
        this.loadCertificates();
      });
  }

  ngOnInit(): void {
    this.loadCertificates();
  }

  onSortFieldChange(value: string): void {
    this.sortField.set(value || null);
    this.page.set(1);
    this.loadCertificates();
  }

  toggleSortDir(): void {
    this.sortDir.update((d) => (d === 'ASC' ? 'DESC' : 'ASC'));
    this.page.set(1);
    this.loadCertificates();
  }

  onLimitChange(value: string | number): void {
    this.limit.set(Number(value));
    this.page.set(1);
    this.loadCertificates();
  }

  /** Builds the payload sent to POST /certificates/search */
  private buildPayload(): CertificateSearchPayload {
    const fields: SearchField[] = [];

    const term = this.searchControl.value.trim();
    if (term) {
      fields.push({ field: this.searchFieldControl.value, operator: 'contains', value: term });
    }

    const expiry = this.expiryControl.value;
    if (expiry !== 'all') {
      fields.push({
        field: 'doesNotExpire',
        operator: 'matches',
        value: String(expiry === 'never'),
      });
    }

    const payload: CertificateSearchPayload = {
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

  loadCertificates(): void {
    this.loading.set(true);
    this.error.set(null);

    this.certificateService.searchCertificates(this.buildPayload()).subscribe({
      next: (res) => {
        this.certificates.set(res.data ?? []);
        this.api_res.set(res);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Certificate loading failed:', err);
        this.error.set(err?.error?.message ?? 'Could not load certificates.');
        this.loading.set(false);
      },
    });
  }

  clearFilters(): void {
    this.searchControl.setValue('', { emitEvent: false });
    this.expiryControl.setValue('all', { emitEvent: false });
    this.page.set(1);
    this.loadCertificates();
  }

  onView(item: Certificate): void {
    this.router.navigate(['/portal/certificates', item._id]);
  }

  onEdit(item: Certificate): void {
    this.router.navigate(['/portal/certificates/edit', item._id]);
  }

  onDelete(item: Certificate): void {
    if (!confirm(`Delete certificate "${item.title.trim()}"?`)) return;

    this.certificateService.deleteCertificate(item._id).subscribe({
      next: () => this.loadCertificates(), // reload so paging/totals stay correct
      error: (err) => {
        console.error('Certificate delete failed:', err);
        this.error.set(err?.error?.message ?? 'Could not delete certificate.');
      },
    });
  }

  /** Handles a plain page number or an object like { page, limit } */
  on_page(e: any): void {
    this.page.set(typeof e === 'number' ? e : (e?.page ?? 1));
    if (e?.limit) this.limit.set(e.limit);
    this.loadCertificates();
  }
}
