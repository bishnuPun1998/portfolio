import { Component, computed, input, model, output } from '@angular/core';
import { CommonModule } from '@angular/common';

export type PaginationItem = number | 'ellipsis';

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './pagination.component.html',
  styleUrl: './pagination.component.scss'
})
export class PaginationComponent {
  /** Total number of pages available */
  totalPages = input.required<number>();

  /** Current active page — supports two-way binding: [(currentPage)] */
  currentPage = model<number>(1);

  /** How many page numbers to show on each side of the current page */
  siblingCount = input<number>(1);

  /** Emits whenever the page changes (mirrors currentPage for convenience) */
  pageChange = output<number>();

  /**
   * Builds a compact list of page numbers + 'ellipsis' markers.
   * Always keeps page 1 and the last page visible, plus a sliding
   * window of `siblingCount` pages around the current one — so a
   * 100-page list still renders as e.g. 1 ... 8 9 [10] 11 12 ... 100
   * instead of 100 buttons.
   */
  pages = computed<PaginationItem[]>(() => {
    const total = this.totalPages();
    const current = this.currentPage();
    const delta = this.siblingCount();

    if (total <= 0) {
      return [];
    }

    const range: number[] = [];
    for (let i = 1; i <= total; i++) {
      if (i === 1 || i === total || (i >= current - delta && i <= current + delta)) {
        range.push(i);
      }
    }

    const items: PaginationItem[] = [];
    let prev = 0;
    for (const page of range) {
      if (prev) {
        if (page - prev === 2) {
          items.push(prev + 1);
        } else if (page - prev > 2) {
          items.push('ellipsis');
        }
      }
      items.push(page);
      prev = page;
    }

    return items;
  });

  isEllipsis(item: PaginationItem): boolean {
    return item === 'ellipsis';
  }

  goTo(page: PaginationItem, event: Event): void {
    event.preventDefault();
    if (this.isEllipsis(page)) return;

    const target = page as number;
    if (target < 1 || target > this.totalPages() || target === this.currentPage()) return;

    this.currentPage.set(target);
    this.pageChange.emit(target);
  }

  prev(event: Event): void {
    event.preventDefault();
    if (this.currentPage() <= 1) return;

    this.currentPage.update(p => p - 1);
    this.pageChange.emit(this.currentPage());
  }

  next(event: Event): void {
    event.preventDefault();
    if (this.currentPage() >= this.totalPages()) return;

    this.currentPage.update(p => p + 1);
    this.pageChange.emit(this.currentPage());
  }
}