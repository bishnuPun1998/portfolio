import { DatePipe } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ToastrService } from '@iqx-limited/ngx-toastr';

import { Experience, ExperienceService } from '../services/experience-service';

const LIST_ROUTE = '/portal/experience';

@Component({
  selector: 'app-experience-view',
  imports: [DatePipe, RouterLink],
  templateUrl: './experience-view.html',
  styleUrl: './experience-view.scss',
})
export class ExperienceView implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly experienceService = inject(ExperienceService);
  private readonly toastr = inject(ToastrService);

  readonly listRoute = LIST_ROUTE;
  readonly experienceId = this.route.snapshot.paramMap.get('id');

  readonly experience = signal<Experience | null>(null);
  readonly loading = signal(true);
  readonly deleting = signal(false);
  readonly error = signal<string | null>(null);

  /** Still working there? (isCurrent, or no end date) */
  readonly isPresent = computed(() => {
    const e = this.experience();
    return !!e && (e.isCurrent || !e.endDate);
  });

  /** e.g. "1 yr 3 mos" */
  readonly duration = computed(() => {
    const e = this.experience();
    if (!e?.startDate) return '';

    const start = new Date(e.startDate);
    const end = this.isPresent() ? new Date() : new Date(e.endDate!);

    let months =
      (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth());
    if (end.getDate() >= start.getDate()) months += 1; // count the current month
    if (months < 1) return 'Less than a month';

    const years = Math.floor(months / 12);
    const rest = months % 12;
    const parts: string[] = [];
    if (years) parts.push(`${years} ${years === 1 ? 'yr' : 'yrs'}`);
    if (rest) parts.push(`${rest} ${rest === 1 ? 'mo' : 'mos'}`);
    return parts.join(' ');
  });

  ngOnInit(): void {
    if (!this.experienceId) {
      this.loading.set(false);
      this.error.set('No experience selected.');
      return;
    }

    this.experienceService.getExperience(this.experienceId).subscribe({
      next: (res) => {
        this.experience.set(res.data);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Experience loading failed:', err);
        this.error.set(
          err?.status === 404
            ? 'This experience could not be found. It may have been deleted.'
            : (err?.error?.message ?? 'Could not load experience.'),
        );
        this.loading.set(false);
      },
    });
  }

  onDelete(): void {
    const e = this.experience();
    if (!e || !confirm(`Delete "${e.position}" at ${e.company}?`)) return;

    this.deleting.set(true);
    this.experienceService.deleteExperience(e._id).subscribe({
      next: (res) => {
        this.toastr.success(res.message || 'Experience deleted successfully!');
        this.router.navigateByUrl(this.listRoute);
      },
      error: (err) => {
        console.error('Experience delete failed:', err);
        this.error.set(err?.error?.message ?? 'Could not delete experience.');
        this.deleting.set(false);
      },
    });
  }
}
