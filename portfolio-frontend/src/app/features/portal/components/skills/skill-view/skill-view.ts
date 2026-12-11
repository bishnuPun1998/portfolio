import { DatePipe } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ToastrService } from '@iqx-limited/ngx-toastr';

import { Skill, SkillService } from '../services/skill-service';

const LIST_ROUTE = '/portal/skills';

const LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];

@Component({
  selector: 'app-skill-view',
  imports: [DatePipe, RouterLink],
  templateUrl: './skill-view.html',
  styleUrl: './skill-view.scss',
})
export class SkillView implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly skillService = inject(SkillService);
  private readonly toastr = inject(ToastrService);

  readonly listRoute = LIST_ROUTE;
  readonly levels = LEVELS;
  readonly skillId = this.route.snapshot.paramMap.get('id');

  readonly skill = signal<Skill | null>(null);
  readonly loading = signal(true);
  readonly deleting = signal(false);
  readonly error = signal<string | null>(null);

  /** 0-based index of the proficiency level (-1 if unknown) */
  readonly levelIndex = computed(() => {
    const s = this.skill();
    return s ? LEVELS.indexOf(s.proficiency) : -1;
  });

  /** progress bar width, e.g. Advanced -> 75% */
  readonly levelPercent = computed(() =>
    this.levelIndex() < 0 ? 0 : ((this.levelIndex() + 1) / LEVELS.length) * 100,
  );

  readonly initial = computed(() => (this.skill()?.name ?? '?').charAt(0).toUpperCase());

  readonly years = computed(() => {
    const y = this.skill()?.yearsOfExperience ?? 0;
    return y === 1 ? '1 year' : `${y} years`;
  });

  ngOnInit(): void {
    if (!this.skillId) {
      this.loading.set(false);
      this.error.set('No skill selected.');
      return;
    }

    this.skillService.getSkill(this.skillId).subscribe({
      next: (res) => {
        this.skill.set(res.data);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Skill loading failed:', err);
        this.error.set(
          err?.status === 404
            ? 'This skill could not be found. It may have been deleted.'
            : (err?.error?.message ?? 'Could not load skill.'),
        );
        this.loading.set(false);
      },
    });
  }

  onDelete(): void {
    const s = this.skill();
    if (!s || !confirm(`Delete skill "${s.name}"?`)) return;

    this.deleting.set(true);
    this.skillService.deleteSkill(s._id).subscribe({
      next: (res) => {
        this.toastr.success(res.message || 'Skill deleted successfully!');
        this.router.navigateByUrl(this.listRoute);
      },
      error: (err) => {
        console.error('Skill delete failed:', err);
        this.error.set(err?.error?.message ?? 'Could not delete skill.');
        this.deleting.set(false);
      },
    });
  }
}
