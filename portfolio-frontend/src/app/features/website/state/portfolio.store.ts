import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, of, tap } from 'rxjs';
import { NavLink, PublicPortfolio, PublicSkill } from '../models/public-portfolio.model';
import { PublicPortfolioService } from '../services/public-portfolio.service';

export interface SkillGroup {
  category: string;
  skills: PublicSkill[];
}

/**
 * Loads a portfolio once and shares it with every section and page.
 * Navigating between the main page and a project page never refetches.
 */
@Injectable({ providedIn: 'root' })
export class PortfolioStore {
  private readonly api = inject(PublicPortfolioService);

  private readonly _data = signal<PublicPortfolio | null>(null);
  readonly data = this._data.asReadonly();

  readonly username = computed(() => this._data()?.owner.username ?? '');
  readonly profile = computed(() => this._data()?.profile ?? null);

  readonly displayName = computed(
    () =>
      this.profile()?.name?.trim() ||
      this._data()?.settings?.general?.websiteName?.trim() ||
      this._data()?.owner.name ||
      '',
  );

  readonly title = computed(() => this.profile()?.title?.trim() ?? '');

  readonly email = computed(
    () => this.profile()?.email?.trim() || this._data()?.settings?.general?.contactEmail?.trim() || '',
  );

  readonly education = computed(() => this._data()?.education ?? []);
  readonly experience = computed(() => this._data()?.experience ?? []);
  readonly projects = computed(() => this._data()?.projects ?? []);
  readonly skills = computed(() => this._data()?.skills ?? []);
  readonly certificates = computed(() => this._data()?.certificates ?? []);

  readonly skillGroups = computed<SkillGroup[]>(() => {
    const groups = new Map<string, PublicSkill[]>();
    this.skills().forEach((skill) => {
      const list = groups.get(skill.category) ?? [];
      list.push(skill);
      groups.set(skill.category, list);
    });
    return [...groups.entries()].map(([category, skills]) => ({ category, skills }));
  });

  /** Header links: only sections that actually have content. */
  readonly navLinks = computed<NavLink[]>(() => {
    const links: NavLink[] = [];
    if (this.profile()?.about?.trim()) links.push({ id: 'about', label: 'About' });
    if (this.skills().length) links.push({ id: 'skills', label: 'Skills' });
    if (this.projects().length) links.push({ id: 'projects', label: 'Projects' });
    if (this.experience().length) links.push({ id: 'experience', label: 'Experience' });
    if (this.education().length) links.push({ id: 'education', label: 'Education' });
    if (this.certificates().length) links.push({ id: 'certificates', label: 'Certificates' });
    links.push({ id: 'contact', label: 'Contact' });
    return links;
  });

  /** Returns the cached portfolio when it is the same user, otherwise fetches it. */
  load(username: string): Observable<PublicPortfolio> {
    const current = this._data();
    if (current && current.owner.username === username.toLowerCase().trim()) {
      return of(current);
    }
    return this.api.getPortfolio(username).pipe(tap((data) => this._data.set(data)));
  }
}
