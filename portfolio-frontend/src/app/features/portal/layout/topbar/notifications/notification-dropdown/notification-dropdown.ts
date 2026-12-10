import { DatePipe } from '@angular/common';
import { Component, DestroyRef, ElementRef, computed, effect, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { filter, interval, startWith, switchMap } from 'rxjs';
import { AppNotification, NotificationFilter, NotificationType } from '../notification.model';
import { NotificationService } from '../notification.service';

const POLL_INTERVAL_MS = 30_000;

const TYPE_ICONS: Record<NotificationType, string> = {
  success: 'bi-check-circle-fill',
  info: 'bi-info-circle-fill',
  warning: 'bi-exclamation-triangle-fill',
  error: 'bi-x-octagon-fill',
};

@Component({
  selector: 'app-notification-dropdown',
  standalone: true,
  imports: [DatePipe],
  templateUrl: './notification-dropdown.html',
  styleUrl: './notification-dropdown.scss',
  host: {
    '(document:click)': 'onDocumentClick($event)',
    '(document:keydown.escape)': 'close()',
  },
})
export class NotificationDropdown {
  private readonly service = inject(NotificationService);
  private readonly router = inject(Router);
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly destroyRef = inject(DestroyRef);

  readonly open = signal(false);
  private readonly now = signal(Date.now());

  readonly items = this.service.items;
  readonly unreadCount = this.service.unreadCount;
  readonly pagination = this.service.pagination;
  readonly filter = this.service.filter;
  readonly loading = this.service.loading;
  readonly error = this.service.error;
  readonly hasMore = this.service.hasMore;

  readonly badgeText = computed(() => (this.unreadCount() > 99 ? '99+' : String(this.unreadCount())));
  readonly bellLabel = computed(() =>
    this.unreadCount() > 0 ? `Notifications, ${this.unreadCount()} unread` : 'Notifications',
  );

  constructor() {
    // Live unread badge: poll while the tab is visible.
    interval(POLL_INTERVAL_MS)
      .pipe(
        startWith(0),
        filter(() => document.visibilityState === 'visible'),
        switchMap(() => this.service.refreshUnreadCount()),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe();

    // Keep "5m ago" labels fresh.
    interval(60_000)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.now.set(Date.now()));

    // If new notifications arrive while the panel is open, reload page 1.
    effect(() => {
      if (this.open() && this.service.stale() && !this.loading()) {
        this.service.load(true);
      }
    });
  }

  toggle(): void {
    this.open.update((v) => !v);
    if (this.open()) this.service.clearError();
  }

  close(): void {
    this.open.set(false);
  }

  onDocumentClick(event: MouseEvent): void {
    // composedPath() still includes elements removed during this click (e.g. a deleted row).
    if (!event.composedPath().includes(this.host.nativeElement)) this.close();
  }

  setFilter(value: NotificationFilter): void {
    this.service.setFilter(value);
  }

  openNotification(n: AppNotification): void {
    this.service.markAsRead(n);
    if (n.link) {
      this.close();
      this.router.navigateByUrl(n.link);
    }
  }

  toggleRead(n: AppNotification, event: Event): void {
    event.stopPropagation();
    this.service.toggleRead(n);
  }

  remove(n: AppNotification, event: Event): void {
    event.stopPropagation();
    this.service.remove(n);
  }

  markAllAsRead(): void {
    this.service.markAllAsRead();
  }

  loadMore(): void {
    this.service.loadMore();
  }

  retry(): void {
    this.service.load(true);
  }

  icon(type: NotificationType): string {
    return TYPE_ICONS[type] ?? TYPE_ICONS.info;
  }

  timeAgo(iso: string): string {
    const seconds = Math.max(0, Math.floor((this.now() - new Date(iso).getTime()) / 1000));
    if (seconds < 60) return 'Just now';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days < 7) return `${days}d ago`;
    return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  }
}
