import { DatePipe, isPlatformBrowser } from '@angular/common';
import { Component, OnInit, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { catchError, finalize, forkJoin, map, of } from 'rxjs';

import { CertificateService } from '../components/certificates/services/certificate-service';
import { EducationService } from '../components/education/services/education-service';
import { ExperienceService } from '../components/experience/services/experience-service';
import { Profile, ProfileService } from '../components/profile/services/profile-service';
import { Project, ProjectService, ProjectStatus } from '../components/projects/services/project-service';
import { Skill, SkillProficiency, SkillService } from '../components/skills/services/skill-service';
import { Message, MessageService } from '../components/messages/services/message-service';

interface AuthUser {
  id: string;
  name: string;
  username?: string;
  email: string;
  role: string;
}

interface StatCard {
  label: string;
  count: number;
  icon: string;
  link: string;
  tone: 'blue' | 'violet' | 'green' | 'amber' | 'rose' | 'teal';
  hint?: string;
}

interface BreakdownRow {
  label: string;
  count: number;
  percent: number;
}

interface ChecklistItem {
  label: string;
  done: boolean;
  link: string;
}

interface DashboardData {
  profile: Profile | null;
  educationCount: number;
  experienceCount: number;
  certificateCount: number;
  projects: Project[];
  skills: Skill[];
  // stats: MessageStats;
  recentMessages: Message[];
}

// const EMPTY_STATS: MessageStats = { total: 0, unread: 0, read: 0, archived: 0 };
const PROJECT_STATUSES: ProjectStatus[] = ['Completed', 'In Progress', 'Planned', 'On Hold'];
const PROFICIENCIES: SkillProficiency[] = ['Expert', 'Advanced', 'Intermediate', 'Beginner'];

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink, DatePipe],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard implements OnInit {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly profileService = inject(ProfileService);
  private readonly educationService = inject(EducationService);
  private readonly experienceService = inject(ExperienceService);
  private readonly projectService = inject(ProjectService);
  private readonly skillService = inject(SkillService);
  private readonly certificateService = inject(CertificateService);
  private readonly messageService = inject(MessageService);

  // Signals keep the view in sync in a zoneless app (async HTTP callbacks).
  readonly loading = signal(true);
  readonly warning = signal('');
  readonly user = signal<AuthUser | null>(null);
  readonly data = signal<DashboardData | null>(null);

  readonly firstName = computed(() => (this.user()?.name ?? '').trim().split(' ')[0] || 'there');

  readonly greeting = computed(() => {
    const hour = new Date().getHours();
    return hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  });

  readonly stats = computed<StatCard[]>(() => {
    const d = this.data();
    if (!d) return [];
    return [
      {
        label: 'Projects', count: d.projects.length, icon: 'bi-code-slash', link: '/portal/projects', tone: 'blue',
        hint: `${d.projects.filter((p) => p.isFeatured).length} featured`
      },
      {
        label: 'Skills', count: d.skills.length, icon: 'bi-lightning', link: '/portal/skills', tone: 'violet',
        hint: `${new Set(d.skills.map((s) => s.category)).size} categories`
      },
      { label: 'Experience', count: d.experienceCount, icon: 'bi-briefcase', link: '/portal/experience', tone: 'green' },
      { label: 'Education', count: d.educationCount, icon: 'bi-building', link: '/portal/education', tone: 'amber' },
      { label: 'Certificates', count: d.certificateCount, icon: 'bi-award', link: '/portal/certificates', tone: 'rose' },
      // {
      //   label: 'Unread messages', count: d.stats.unread, icon: 'bi-chat-dots', link: '/portal/messages', tone: 'teal',
      //   hint: `${d.stats.total} in total`
      // },
    ];
  });

  /** Profile fields that count towards completeness. */
  private readonly profileFields = computed(() => {
    const p = this.data()?.profile;
    return [
      { label: 'Name', done: !!p?.name?.trim() },
      { label: 'Professional title', done: !!p?.title?.trim() },
      { label: 'Tagline', done: !!p?.tagline?.trim() },
      { label: 'About you', done: !!p?.about?.trim() },
      { label: 'Contact email', done: !!p?.email?.trim() },
      { label: 'Phone', done: !!p?.phone?.trim() },
      { label: 'Location', done: !!p?.location?.trim() },
      { label: 'Profile photo', done: !!p?.profileImage?.trim() },
      { label: 'Resume link', done: !!p?.resumeUrl?.trim() },
      { label: 'GitHub or LinkedIn', done: !!(p?.socialLinks?.github?.trim() || p?.socialLinks?.linkedin?.trim()) },
    ];
  });

  readonly profilePercent = computed(() => {
    const fields = this.profileFields();
    return Math.round((fields.filter((f) => f.done).length / fields.length) * 100);
  });

  readonly missingProfileFields = computed(() =>
    this.profileFields().filter((f) => !f.done).map((f) => f.label),
  );

  readonly checklist = computed<ChecklistItem[]>(() => {
    const d = this.data();
    if (!d) return [];
    return [
      { label: 'Complete your profile', done: this.profilePercent() >= 80, link: '/portal/profile' },
      { label: 'Add your education', done: d.educationCount > 0, link: '/portal/education/add' },
      { label: 'Add work experience', done: d.experienceCount > 0, link: '/portal/experience/add' },
      { label: 'Publish a project', done: d.projects.length > 0, link: '/portal/projects/add' },
      { label: 'List your skills', done: d.skills.length > 0, link: '/portal/skills/add' },
      { label: 'Add a certificate', done: d.certificateCount > 0, link: '/portal/certificates/add' },
    ];
  });

  readonly checklistDone = computed(() => this.checklist().filter((c) => c.done).length);

  readonly projectStatus = computed<BreakdownRow[]>(() => {
    const projects = this.data()?.projects ?? [];
    return PROJECT_STATUSES.map((label) => {
      const count = projects.filter((p) => p.status === label).length;
      return { label, count, percent: projects.length ? Math.round((count / projects.length) * 100) : 0 };
    });
  });

  readonly skillLevels = computed<BreakdownRow[]>(() => {
    const skills = this.data()?.skills ?? [];
    return PROFICIENCIES.map((label) => {
      const count = skills.filter((s) => s.proficiency === label).length;
      return { label, count, percent: skills.length ? Math.round((count / skills.length) * 100) : 0 };
    });
  });

  readonly topCategories = computed<BreakdownRow[]>(() => {
    const skills = this.data()?.skills ?? [];
    const counts = new Map<string, number>();
    skills.forEach((s) => counts.set(s.category, (counts.get(s.category) ?? 0) + 1));

    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([label, count]) => ({ label, count, percent: Math.round((count / skills.length) * 100) }));
  });

  readonly recentProjects = computed(() =>
    [...(this.data()?.projects ?? [])]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5),
  );

  readonly quickActions = [
    { label: 'Add project', icon: 'bi-code-slash', link: '/portal/projects/add' },
    { label: 'Add skill', icon: 'bi-lightning', link: '/portal/skills/add' },
    { label: 'Add experience', icon: 'bi-briefcase', link: '/portal/experience/add' },
    { label: 'Add education', icon: 'bi-building', link: '/portal/education/add' },
    { label: 'Add certificate', icon: 'bi-award', link: '/portal/certificates/add' },
  ];

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    try {
      const stored = sessionStorage.getItem('auth_user');
      if (stored) this.user.set(JSON.parse(stored) as AuthUser);
    } catch {
      // ignore a corrupted value: the greeting falls back to "there"
    }

    this.load();
  }

  /** Loads everything in parallel. One failing request never blanks the whole page. */
  load(): void {
    this.loading.set(true);
    this.warning.set('');

    let failed = 0;
    const safe = <T>(fallback: T) =>
      catchError(() => {
        failed++;
        return of(fallback);
      });

    forkJoin({
      // 404 just means "no profile yet", so it is not counted as a failure
      profile: this.profileService.getProfile().pipe(
        map((res: any) => res.data),
        catchError(() => of(null)),
      ),
      educationCount: this.educationService.getEducations().pipe(map((res: any) => res.data.length), safe(0)),
      experienceCount: this.experienceService.getExperiences().pipe(map((res: any) => res.data.length), safe(0)),
      certificateCount: this.certificateService.getCertificates().pipe(map((res: any) => res.data.length), safe(0)),
      projects: this.projectService.getProjects().pipe(map((res: any) => res.data), safe<Project[]>([])),
      skills: this.skillService.getSkills().pipe(map((res: any) => res.data), safe<Skill[]>([])),
      // stats: this.messageService.getStats().pipe(map((res: any) => res.data), safe<MessageStats>(EMPTY_STATS)),
      recentMessages: this.messageService
        .getMessages({ page: 1, limit: 5 })
        .pipe(map((res: any) => res.data), safe<Message[]>([])),
    })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe((result: any) => {
        this.data.set(result);
        if (failed > 0) {
          this.warning.set('Some numbers could not be loaded. Check your connection and refresh.');
        }
      });
  }
}
