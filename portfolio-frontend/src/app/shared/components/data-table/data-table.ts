import { DatePipe } from '@angular/common';
import { Component, input, OnInit, output, signal } from '@angular/core';
import { PaginationComponent } from '../pagination/pagination.component';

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
  readonly api_res = input.required<any>();
  readonly rows = input.required<T[]>();
  readonly loading = input(false);
  readonly emptyMessage = input('No records found.');

  readonly edit = output<T>();
  readonly remove = output<T>();
  readonly view = output<T>();

  //pagination
  totalPages = signal<number>(0);
  pageLimit = signal<any>(1);
  page = signal<number>(1);
  page_change = output<number>();

  onPageChange(page: number) {
    console.log('page:', page);
    this.page.set(page);
    this.page_change.emit(page);
    // this.categoryId.set(null);
    // this.loadProductList();
  }

  ngOnInit(): void {
    setTimeout(() => {
      console.log('api api_res:', this.api_res());
      this.pageLimit.set(this.api_res().pagination.limit)
      this.totalPages.set(Math.ceil(this.api_res().pagination.totalItems / this.pageLimit()))
    }, 3000);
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
