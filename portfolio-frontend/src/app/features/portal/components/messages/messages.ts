import { Component, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { debounceTime, merge } from 'rxjs';

import {
  Message,
  MessageListResponse,
  MessageService,
  MessageStatus,
} from './services/message-service';
import { DataTable, TableColumn } from '../../../../shared/components/data-table/data-table';

@Component({
  selector: 'app-messages',
  imports: [ReactiveFormsModule, DataTable],
  templateUrl: './messages.html',
  styleUrl: './messages.scss',
})
export class Messages implements OnInit {
  private readonly messageService = inject(MessageService);
  private readonly router = inject(Router);

  readonly messages = signal<Message[]>([]);
  readonly api_res = signal<any>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  // Pagination state (sent to the backend)
  readonly page = signal(1);
  readonly limit = signal(10);

  readonly pageSizes = [2, 10, 20, 50, 100];

  // Search + filter
  readonly searchControl = new FormControl('', { nonNullable: true });
  readonly statusControl = new FormControl<'all' | MessageStatus>('all', { nonNullable: true });

  readonly columns: TableColumn<Message>[] = [
    { key: 'status', label: 'Status', type: 'badge' },
    { key: 'name', label: 'From' },
    { key: 'email', label: 'Email' },
    { key: 'subject', label: 'Subject' },
    { key: 'createdAt', label: 'Received', type: 'date' },
  ];

  constructor() {
    // Any filter change -> back to page 1 -> reload from the backend
    merge(this.searchControl.valueChanges.pipe(debounceTime(400)), this.statusControl.valueChanges)
      .pipe(takeUntilDestroyed())
      .subscribe(() => {
        this.page.set(1);
        this.loadMessages();
      });
  }

  ngOnInit(): void {
    this.loadMessages();
  }

  onLimitChange(value: string | number): void {
    this.limit.set(Number(value));
    this.page.set(1);
    this.loadMessages();
  }

  loadMessages(): void {
    this.loading.set(true);
    this.error.set(null);

    const status = this.statusControl.value;

    this.messageService
      .getMessages({
        page: this.page(),
        limit: this.limit(),
        search: this.searchControl.value.trim() || undefined,
        status: status === 'all' ? undefined : status,
      })
      .subscribe({
        next: (res) => {
          this.messages.set(res.data ?? []);
          this.api_res.set(this.normalize(res));
          this.loading.set(false);
        },
        error: (err) => {
          console.error('Message loading failed:', err);
          this.error.set(err?.error?.message ?? 'Could not load messages.');
          this.loading.set(false);
        },
      });
  }

  /**
   * The messages API returns { total, page, limit, totalPages }.
   * The shared table expects the same shape as the other modules
   * ({ totalItems, hasNextPage, hasPrevPage, ... }), so convert it here.
   */
  private normalize(res: MessageListResponse) {
    const p = res.pagination;
    return {
      ...res,
      pagination: {
        page: p.page,
        limit: p.limit,
        totalItems: p.total,
        totalPages: p.totalPages,
        hasNextPage: p.page < p.totalPages,
        hasPrevPage: p.page > 1,
      },
    };
  }

  clearFilters(): void {
    this.searchControl.setValue('', { emitEvent: false });
    this.statusControl.setValue('all', { emitEvent: false });
    this.page.set(1);
    this.loadMessages();
  }

  onView(item: Message): void {
    this.router.navigate(['/portal/messages', item._id]);
  }

  onDelete(item: Message): void {
    if (!confirm(`Delete the message from ${item.name}?`)) return;

    this.messageService.deleteMessage(item._id).subscribe({
      next: () => this.loadMessages(), // reload so paging/totals stay correct
      error: (err) => {
        console.error('Message delete failed:', err);
        this.error.set(err?.error?.message ?? 'Could not delete message.');
      },
    });
  }

  /** Handles a plain page number or an object like { page, limit } */
  on_page(e: any): void {
    this.page.set(typeof e === 'number' ? e : (e?.page ?? 1));
    if (e?.limit) this.limit.set(e.limit);
    this.loadMessages();
  }
}
