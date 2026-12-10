import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, catchError, finalize, map, of } from 'rxjs';
import {
  AppNotification,
  NotificationFilter,
  NotificationListResponse,
  NotificationPagination,
} from './notification.model';
import { environment } from '../../../../../../environments/environment';


const EMPTY_PAGINATION: NotificationPagination = { total: 0, page: 0, limit: 10, totalPages: 0 };

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly http = inject(HttpClient);
  private readonly api = `${environment.apiUrl}/notifications`;
  private readonly pageSize = 10;


  // ---- state ----
  private readonly _items = signal<AppNotification[]>([]);
  private readonly _unreadCount = signal(0);
  private readonly _pagination = signal<NotificationPagination>(EMPTY_PAGINATION);
  private readonly _filter = signal<NotificationFilter>('all');
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);
  /** True when the server reports a different unread count than the loaded list knows about. */
  private readonly _stale = signal(true);

  readonly items = this._items.asReadonly();
  readonly unreadCount = this._unreadCount.asReadonly();
  readonly pagination = this._pagination.asReadonly();
  readonly filter = this._filter.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();
  readonly stale = this._stale.asReadonly();
  readonly hasMore = computed(() => this._pagination().page < this._pagination().totalPages);

  // ---- loading / history ----

  /** Loads page 1 (reset) or the next page (append) for the current filter. */
  load(reset = true): void {
    if (this._loading()) return;

    const page = reset ? 1 : this._pagination().page + 1;
    let params = new HttpParams().set('page', page).set('limit', this.pageSize);
    if (this._filter() === 'unread') params = params.set('isRead', 'false');

    this._loading.set(true);
    this._error.set(null);

    this.http
      .get<NotificationListResponse>(this.api, { params })
      .pipe(finalize(() => this._loading.set(false)))
      .subscribe({
        next: (res) => {
          console.log("get not:", res)
          this._items.update((current) => {
            if (reset) return res.data;
            const known = new Set(current.map((n) => n._id));
            return [...current, ...res.data.filter((n) => !known.has(n._id))];
          });
          this._pagination.set(res.pagination);
          this._unreadCount.set(res.unreadCount);
          this._stale.set(false);
        },
        error: () => this._error.set('Notifications didn’t load. Check your connection and try again.'),
      });
  }

  loadMore(): void {
    if (this.hasMore()) this.load(false);
  }

  setFilter(filter: NotificationFilter): void {
    if (this._filter() === filter) return;
    this._filter.set(filter);
    this.load(true);
  }

  /**
   * Cheap poll for the live badge: asks for one record and reads `unreadCount`.
   * Marks the list stale if the count changed so the dropdown can refresh.
   */
  refreshUnreadCount(): Observable<number> {
    const params = new HttpParams().set('page', 1).set('limit', 1);
    return this.http.get<NotificationListResponse>(this.api, { params }).pipe(
      map((res) => res.unreadCount),
      map((count) => {
        if (count !== this._unreadCount()) {
          this._unreadCount.set(count);
          this._stale.set(true);
        }
        return count;
      }),
      catchError(() => of(this._unreadCount())),
    );
  }

  // ---- read / unread ----

  markAsRead(n: AppNotification): void {
    if (n.isRead) return;
    this.setReadState(n, true);
  }

  toggleRead(n: AppNotification): void {
    this.setReadState(n, !n.isRead);
  }

  private setReadState(n: AppNotification, isRead: boolean): void {
    const delta = isRead ? -1 : 1;
    this.patchLocal(n._id, { isRead });
    this._unreadCount.update((c) => Math.max(0, c + delta));

    const endpoint = isRead ? 'read' : 'unread';
    this.http.patch(`${this.api}/${n._id}/${endpoint}`, {}).subscribe({
      error: () => {
        // roll back the optimistic update
        this.patchLocal(n._id, { isRead: !isRead });
        this._unreadCount.update((c) => Math.max(0, c - delta));
        this._error.set('That change didn’t save. Try again.');
      },
    });
  }

  markAllAsRead(): void {
    if (this._unreadCount() === 0) return;

    const snapshot = this._items();
    const previousCount = this._unreadCount();

    this._items.update((list) => list.map((n) => (n.isRead ? n : { ...n, isRead: true })));
    this._unreadCount.set(0);

    this.http.patch(`${this.api}/read-all`, {}).subscribe({
      error: () => {
        this._items.set(snapshot);
        this._unreadCount.set(previousCount);
        this._error.set('Couldn’t mark everything as read. Try again.');
      },
    });
  }

  // ---- delete ----

  remove(n: AppNotification): void {
    const snapshot = this._items();
    const previousPagination = this._pagination();

    this._items.update((list) => list.filter((x) => x._id !== n._id));
    this._pagination.update((p) => ({ ...p, total: Math.max(0, p.total - 1) }));
    if (!n.isRead) this._unreadCount.update((c) => Math.max(0, c - 1));

    this.http.delete(`${this.api}/${n._id}`).subscribe({
      error: () => {
        this._items.set(snapshot);
        this._pagination.set(previousPagination);
        if (!n.isRead) this._unreadCount.update((c) => c + 1);
        this._error.set('That notification wasn’t deleted. Try again.');
      },
    });
  }

  clearError(): void {
    this._error.set(null);
  }

  private patchLocal(id: string, changes: Partial<AppNotification>): void {
    this._items.update((list) => list.map((n) => (n._id === id ? { ...n, ...changes } : n)));
  }
}
