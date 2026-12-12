import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';

export interface SeoConfig {
  title: string;
  description?: string;
  image?: string | null;
  keywords?: string[];
  favicon?: string | null;
}

/** Sets the page title and the meta tags that search engines and link previews read. */
@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly doc = inject(DOCUMENT);

  set(config: SeoConfig): void {
    const description = (config.description ?? '').trim().slice(0, 160);

    this.title.setTitle(config.title);

    this.upsert('name', 'description', description);
    this.upsert('name', 'keywords', (config.keywords ?? []).join(', '));

    // Open Graph (Facebook, LinkedIn, WhatsApp, Slack link previews)
    this.upsert('property', 'og:type', 'website');
    this.upsert('property', 'og:title', config.title);
    this.upsert('property', 'og:description', description);
    this.upsert('property', 'og:image', config.image ?? '');

    // Twitter / X
    this.upsert('name', 'twitter:card', config.image ? 'summary_large_image' : 'summary');
    this.upsert('name', 'twitter:title', config.title);
    this.upsert('name', 'twitter:description', description);

    if (config.favicon) this.setFavicon(config.favicon);
  }

  private setFavicon(url: string): void {
    let link = this.doc.querySelector<HTMLLinkElement>("link[rel='icon']");

    if (!link) {
      link = this.doc.createElement('link');
      link.rel = 'icon';
      this.doc.head.appendChild(link);
    }

    link.href = url;
  }

  /** Sets the tag when it has a value and removes a stale one when it does not. */
  private upsert(attr: 'name' | 'property', key: string, content: string): void {
    if (content) {
      this.meta.updateTag({ [attr]: key, content });
    } else {
      this.meta.removeTag(`${attr}='${key}'`);
    }
  }
}
