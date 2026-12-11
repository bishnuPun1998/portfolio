import { DatePipe } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ToastrService } from '@iqx-limited/ngx-toastr';

import { Message, MessageService, MessageStatus } from '../services/message-service';

const LIST_ROUTE = '/portal/messages';

@Component({
  selector: 'app-message-view',
  imports: [DatePipe, RouterLink],
  templateUrl: './message-view.html',
  styleUrl: './message-view.scss',
})
export class MessageView implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly messageService = inject(MessageService);
  private readonly toastr = inject(ToastrService);

  readonly listRoute = LIST_ROUTE;
  readonly messageId = this.route.snapshot.paramMap.get('id');

  readonly message = signal<Message | null>(null);
  readonly loading = signal(true);
  readonly updating = signal(false);
  readonly deleting = signal(false);
  readonly error = signal<string | null>(null);

  readonly initial = computed(() => (this.message()?.name ?? '?').charAt(0).toUpperCase());

  /** mailto: link that opens the user's mail app with the reply prefilled */
  readonly replyLink = computed(() => {
    const m = this.message();
    if (!m) return '';
    const subject = encodeURIComponent(`Re: ${m.subject}`);
    return `mailto:${m.email}?subject=${subject}`;
  });

  ngOnInit(): void {
    if (!this.messageId) {
      this.loading.set(false);
      this.error.set('No message selected.');
      return;
    }

    this.messageService.getMessage(this.messageId).subscribe({
      next: (res) => {
        this.message.set(res.data);
        this.loading.set(false);

        // opening an unread message marks it as read
        if (res.data.status === 'unread') {
          this.setStatus('read', true);
        }
      },
      error: (err) => {
        console.error('Message loading failed:', err);
        this.error.set(
          err?.status === 404
            ? 'This message could not be found. It may have been deleted.'
            : (err?.error?.message ?? 'Could not load message.'),
        );
        this.loading.set(false);
      },
    });
  }

  toggleStatus(): void {
    const next: MessageStatus = this.message()?.status === 'read' ? 'unread' : 'read';
    this.setStatus(next, false);
  }

  private setStatus(status: MessageStatus, silent: boolean): void {
    const m = this.message();
    if (!m) return;

    this.updating.set(true);
    this.messageService.updateStatus(m._id, status).subscribe({
      next: () => {
        this.message.set({ ...m, status });
        this.updating.set(false);
        if (!silent) this.toastr.success(`Marked as ${status}.`);
      },
      error: (err) => {
        console.error('Message status update failed:', err);
        this.updating.set(false);
        if (!silent) this.error.set(err?.error?.message ?? 'Could not update the message.');
      },
    });
  }

  onDelete(): void {
    const m = this.message();
    if (!m || !confirm(`Delete the message from ${m.name}?`)) return;

    this.deleting.set(true);
    this.messageService.deleteMessage(m._id).subscribe({
      next: (res) => {
        this.toastr.success(res.message || 'Message deleted successfully!');
        this.router.navigateByUrl(this.listRoute);
      },
      error: (err) => {
        console.error('Message delete failed:', err);
        this.error.set(err?.error?.message ?? 'Could not delete message.');
        this.deleting.set(false);
      },
    });
  }
}
