import { DatePipe } from '@angular/common';
import { Component, computed, input, linkedSignal, OnInit, output, signal } from '@angular/core';
import { PaginationComponent } from '../pagination/pagination.component';
import { ApiResponse } from '../models/api-response.model';

export interface TableColumn<T> {
  key: keyof T & string;
  label: string;
  /** text (default) | date | tags (string[]) | badge (pill) */
  type?: 'text' | 'date' | 'tags' | 'badge';
  /** Custom display text, overrides the raw value (text / badge) */
  format?: (row: T) => string;
  /** Shown when a date is null, e.g. "Present" */
  nullText?: string;
}

@Component({
  selector: 'app-data-table',
  imports: [DatePipe, PaginationComponent],
  templateUrl: './data-table.html',
  styleUrl: './data-table.scss',
})
export class DataTable<T extends { _id: string }> implements OnInit {
  readonly columns = input.required<TableColumn<T>[]>();
  readonly api_res = input<ApiResponse<T[]> | null>(null);
  readonly rows = input.required<T[]>();
  readonly loading = input(false);
  readonly emptyMessage = input('No records found.');

  readonly edit = output<T>();
  readonly remove = output<T>();
  readonly view = output<T>();
  readonly page_change = output<number>();

  //pagination
  // ---- pagination: everything is derived from the API response, no timers ----
  readonly pagination = computed(() => this.api_res()?.pagination ?? null);

  readonly totalItems = computed(() => this.pagination()?.totalItems ?? 0);

  readonly totalPages = computed(() => {
    const p = this.pagination();
    if (!p) return 0;
    return p.totalPages ?? (p.limit > 0 ? Math.ceil(p.totalItems / p.limit) : 0);
  });

  /** Page highlighted in the pager. Follows the server page whenever a response arrives. */
  readonly page = linkedSignal(() => this.pagination()?.page ?? 1);

  /** Row number offset, so page 2 (limit 20) starts at 21 instead of 1 */
  readonly startIndex = computed(() => {
    const p = this.pagination();
    return p ? (p.page - 1) * p.limit : 0;
  });

  readonly showingFrom = computed(() => (this.rows().length ? this.startIndex() + 1 : 0));
  readonly showingTo = computed(() => this.startIndex() + this.rows().length);


  onPageChange(page: number) {
    console.log('page:', page);
    this.page.set(page);
    this.page_change.emit(page);
  }

  ngOnInit(): void {
  }
  text(row: T, col: TableColumn<T>): string {
    if (col.format) return col.format(row);
    const value = row[col.key];
    return value === null || value === undefined ? '-' : String(value);
  }

  list(row: T, col: TableColumn<T>): string[] {
    const value = row[col.key];
    return Array.isArray(value) ? (value as string[]) : [];
  }

  date(row: T, col: TableColumn<T>): string | null {
    const value = row[col.key];
    return value ? String(value) : null;
  }
}
