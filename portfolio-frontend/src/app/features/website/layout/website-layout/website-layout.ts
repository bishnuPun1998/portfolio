import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ThemeService } from '../../../../core/services/theme.service';
import { toSocialLinks } from '../../utils/social-links';
import { PortfolioStore } from '../../state/portfolio.store';
import { WebsiteFooter } from '../footer/footer';
import { WebsiteHeader } from '../header/header';

@Component({
  selector: 'app-website-layout',
  standalone: true,
  imports: [RouterOutlet, WebsiteHeader, WebsiteFooter],
  templateUrl: './website-layout.html',
  styleUrl: './website-layout.scss',
  // The theme lives on the host element, so every child inherits the CSS variables.
  host: { '[attr.data-theme]': 'theme.theme()' },
})
export class WebsiteLayout {
  protected readonly store = inject(PortfolioStore);
  protected readonly theme = inject(ThemeService);

  protected readonly social = () => toSocialLinks(this.store.profile()?.socialLinks);

  constructor() {
    // The resolver has already loaded the portfolio, so the owner's default theme is known.
    this.theme.init(this.store.data()?.settings?.appearance?.theme);
  }
}
