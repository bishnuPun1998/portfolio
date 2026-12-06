import { DatePipe } from '@angular/common';
import { Component, input, output } from '@angular/core';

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
  imports: [DatePipe],
  templateUrl: './data-table.html',
  styleUrl: './data-table.scss',
})
export class DataTable<T extends { _id: string }> {
  readonly columns = input.required<TableColumn<T>[]>();
  readonly rows = input.required<T[]>();
  readonly loading = input(false);
  readonly emptyMessage = input('No records found.');

  readonly edit = output<T>();
  readonly remove = output<T>();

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
