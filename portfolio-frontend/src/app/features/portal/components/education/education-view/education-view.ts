import { DatePipe } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ToastrService } from '@iqx-limited/ngx-toastr';

import { Education, EducationService } from '../services/education-service';

const LIST_ROUTE = '/portal/education';

@Component({
  selector: 'app-education-view',
  imports: [DatePipe, RouterLink],
  templateUrl: './education-view.html',
  styleUrl: './education-view.scss',
})
export class EducationView implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly educationService = inject(EducationService);
  private readonly toastr = inject(ToastrService);

  readonly listRoute = LIST_ROUTE;
  readonly educationId = this.route.snapshot.paramMap.get('id');

  readonly education = signal<Education | null>(null);
  readonly loading = signal(true);
  readonly deleting = signal(false);
  readonly error = signal<string | null>(null);

  /** Still studying? (isCurrent, or no end date) */
  readonly isPresent = computed(() => {
    const e = this.education();
    return !!e && (e.isCurrent || !e.endDate);
  });

  /** e.g. "3 yrs 4 mos" */
  readonly duration = computed(() => {
    const e = this.education();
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
    if (!this.educationId) {
      this.loading.set(false);
      this.error.set('No education selected.');
      return;
    }

    this.educationService.getEducation(this.educationId).subscribe({
      next: (res) => {
        this.education.set(res.data);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Education loading failed:', err);
        this.error.set(
          err?.status === 404
            ? 'This education could not be found. It may have been deleted.'
            : (err?.error?.message ?? 'Could not load education.'),
        );
        this.loading.set(false);
      },
    });
  }

  onDelete(): void {
    const e = this.education();
    if (!e || !confirm(`Delete "${e.degree}" at ${e.institution}?`)) return;

    this.deleting.set(true);
    this.educationService.deleteEducation(e._id).subscribe({
      next: (res) => {
        this.toastr.success(res.message || 'Education deleted successfully!');
        this.router.navigateByUrl(this.listRoute);
      },
      error: (err) => {
        console.error('Education delete failed:', err);
        this.error.set(err?.error?.message ?? 'Could not delete education.');
        this.deleting.set(false);
      },
    });
  }
}
