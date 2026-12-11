import { DatePipe } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ToastrService } from '@iqx-limited/ngx-toastr';

import { Project, ProjectService } from '../services/project-service';

const LIST_ROUTE = '/portal/projects';

@Component({
  selector: 'app-project-view',
  imports: [DatePipe, RouterLink],
  templateUrl: './project-view.html',
  styleUrl: './project-view.scss',
})
export class ProjectView implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly projectService = inject(ProjectService);
  private readonly toastr = inject(ToastrService);

  readonly listRoute = LIST_ROUTE;
  readonly projectId = this.route.snapshot.paramMap.get('id');

  readonly project = signal<Project | null>(null);
  readonly loading = signal(true);
  readonly deleting = signal(false);
  readonly error = signal<string | null>(null);

  /** image shown larger when a gallery thumbnail is clicked */
  readonly activeImage = signal<string | null>(null);

  /** CSS modifier for the status badge */
  readonly statusClass = computed(() => {
    switch (this.project()?.status) {
      case 'Completed':
        return 'badge-done';
      case 'In Progress':
        return 'badge-progress';
      case 'On Hold':
        return 'badge-hold';
      default:
        return 'badge-planned';
    }
  });

  /** e.g. "2 mos" — start to completion (or to today while still ongoing) */
  readonly duration = computed(() => {
    const p = this.project();
    if (!p?.startDate) return '';

    const start = new Date(p.startDate);
    const end = p.completionDate ? new Date(p.completionDate) : new Date();

    let months =
      (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth());
    if (end.getDate() >= start.getDate()) months += 1;
    if (months < 1) return 'Less than a month';

    const years = Math.floor(months / 12);
    const rest = months % 12;
    const parts: string[] = [];
    if (years) parts.push(`${years} ${years === 1 ? 'yr' : 'yrs'}`);
    if (rest) parts.push(`${rest} ${rest === 1 ? 'mo' : 'mos'}`);
    return parts.join(' ');
  });

  ngOnInit(): void {
    if (!this.projectId) {
      this.loading.set(false);
      this.error.set('No project selected.');
      return;
    }

    this.projectService.getProject(this.projectId).subscribe({
      next: (res) => {
        this.project.set(res.data);
        this.activeImage.set(res.data.thumbnail ?? res.data.gallery?.[0] ?? null);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Project loading failed:', err);
        this.error.set(
          err?.status === 404
            ? 'This project could not be found. It may have been deleted.'
            : (err?.error?.message ?? 'Could not load project.'),
        );
        this.loading.set(false);
      },
    });
  }

  onDelete(): void {
    const p = this.project();
    if (!p || !confirm(`Delete project "${p.title}"?`)) return;

    this.deleting.set(true);
    this.projectService.deleteProject(p._id).subscribe({
      next: (res) => {
        this.toastr.success(res.message || 'Project deleted successfully!');
        this.router.navigateByUrl(this.listRoute);
      },
      error: (err) => {
        console.error('Project delete failed:', err);
        this.error.set(err?.error?.message ?? 'Could not delete project.');
        this.deleting.set(false);
      },
    });
  }
}
