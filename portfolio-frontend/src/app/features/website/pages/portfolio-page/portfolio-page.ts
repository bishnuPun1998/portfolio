import { Component, computed, effect, inject } from '@angular/core';
import { SeoService } from '../../../../core/services/seo.service';
import { About } from '../../sections/about/about';
import { Certificates } from '../../sections/certificates/certificates';
import { ContactForm } from '../../sections/contact-form/contact-form';
import { Education } from '../../sections/education/education';
import { ExperienceTimeline } from '../../sections/experience-timeline/experience-timeline';
import { Hero } from '../../sections/hero/hero';
import { ProjectsGrid } from '../../sections/projects-grid/projects-grid';
import { Skills } from '../../sections/skills/skills';
import { PortfolioStore } from '../../state/portfolio.store';

/** The one-page portfolio. Each section only renders when the owner has added content for it. */
@Component({
  selector: 'app-portfolio-page',
  standalone: true,
  imports: [Hero, About, Skills, ProjectsGrid, ExperienceTimeline, Education, Certificates, ContactForm],
  templateUrl: './portfolio-page.html',
  styleUrl: './portfolio-page.scss',
})
export class PortfolioPage {
  protected readonly store = inject(PortfolioStore);
  private readonly seo = inject(SeoService);

  protected readonly isEmpty = computed(
    () =>
      !this.store.profile()?.about &&
      !this.store.skills().length &&
      !this.store.projects().length &&
      !this.store.experience().length &&
      !this.store.education().length &&
      !this.store.certificates().length,
  );

  constructor() {
    effect(() => {
      const data = this.store.data();
      if (!data) return;

      const name = this.store.displayName();
      const title = this.store.title();
      const profile = data.profile;
      const seo = data.settings?.seo;

      this.seo.set({
        title: seo?.metaTitle?.trim() || (title ? `${name} | ${title}` : name),
        description:
          seo?.metaDescription?.trim() ||
          data.settings?.general?.description?.trim() ||
          profile?.tagline?.trim() ||
          profile?.about?.trim() ||
          `Portfolio of ${name}`,
        image: profile?.profileImage,
        keywords: seo?.keywords,
        favicon: seo?.faviconUrl,
      });
    });
  }
}
