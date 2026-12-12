import { DatePipe } from '@angular/common';
import { Component, computed, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { SeoService } from '../../../../core/services/seo.service';
import { PortfolioStore } from '../../state/portfolio.store';

@Component({
  selector: 'app-project-detail',
  standalone: true,
  imports: [RouterLink, DatePipe],
  templateUrl: './project-detail.html',
  styleUrl: './project-detail.scss',
})
export class ProjectDetail {
  protected readonly store = inject(PortfolioStore);
  private readonly route = inject(ActivatedRoute);
  private readonly seo = inject(SeoService);

  private readonly slug = toSignal(this.route.paramMap.pipe(map((p) => p.get('slug') ?? '')), {
    initialValue: this.route.snapshot.paramMap.get('slug') ?? '',
  });

  protected readonly project = computed(
    () => this.store.projects().find((p) => p.slug === this.slug()) ?? null,
  );

  /** Previous / next project, so visitors can keep browsing. */
  protected readonly neighbours = computed(() => {
    const list = this.store.projects();
    const index = list.findIndex((p) => p.slug === this.slug());
    return {
      prev: index > 0 ? list[index - 1] : null,
      next: index >= 0 && index < list.length - 1 ? list[index + 1] : null,
    };
  });

  protected readonly images = computed(() => {
    const p = this.project();
    if (!p) return [];
    return [p.thumbnail, ...p.gallery].filter((url): url is string => !!url);
  });

  // Remembers which thumbnail was clicked, tied to the slug so it resets per project.
  private readonly selection = signal<{ slug: string; url: string } | null>(null);

  protected readonly shownImage = computed(() => {
    const picked = this.selection();
    const images = this.images();
    return picked && picked.slug === this.slug() && images.includes(picked.url)
      ? picked.url
      : (images[0] ?? null);
  });

  constructor() {
    effect(() => {
      const p = this.project();
      if (!p) return;

      this.seo.set({
        title: `${p.title} | ${this.store.displayName()}`,
        description: p.description,
        image: p.thumbnail,
        keywords: p.technologies,
      });
    });
  }

  protected pick(url: string): void {
    this.selection.set({ slug: this.slug(), url });
  }
}
