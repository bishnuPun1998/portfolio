import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';

export type ThemePreference = 'light' | 'dark' | 'system';

const STORAGE_KEY = 'website_theme';

/**
 * Light / dark mode for the public website.
 * Order of priority: the visitor's own choice, then the owner's Settings > Appearance, then the OS.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly platformId = inject(PLATFORM_ID);

  private readonly preference = signal<ThemePreference>('system');
  private readonly systemDark = signal(false);
  private listening = false;

  /** The theme to apply right now. */
  readonly theme = computed<'light' | 'dark'>(() => {
    const pref = this.preference();
    return pref === 'system' ? (this.systemDark() ? 'dark' : 'light') : pref;
  });

  init(ownerDefault: string | null | undefined): void {
    const owner: ThemePreference =
      ownerDefault === 'light' || ownerDefault === 'dark' ? ownerDefault : 'system';

    this.preference.set(owner);

    // The server has no localStorage or matchMedia: it renders the owner's choice.
    if (!isPlatformBrowser(this.platformId)) return;

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'light' || saved === 'dark') this.preference.set(saved);
    } catch {
      // storage blocked (private mode): ignore
    }

    if (!this.listening) {
      const query = window.matchMedia('(prefers-color-scheme: dark)');
      this.systemDark.set(query.matches);
      query.addEventListener('change', (event) => this.systemDark.set(event.matches));
      this.listening = true;
    }
  }

  toggle(): void {
    const next = this.theme() === 'dark' ? 'light' : 'dark';
    this.preference.set(next);

    if (isPlatformBrowser(this.platformId)) {
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // ignore
      }
    }
  }
}
