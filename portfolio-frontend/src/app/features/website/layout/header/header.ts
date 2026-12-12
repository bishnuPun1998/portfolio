import { Component, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ThemeService } from '../../../../core/services/theme.service';
import { NavLink } from '../../models/public-portfolio.model';

@Component({
  selector: 'app-website-header',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './header.html',
  styleUrl: './header.scss',
})
export class WebsiteHeader {
  readonly name = input.required<string>();
  readonly username = input.required<string>();
  readonly links = input.required<NavLink[]>();

  protected readonly theme = inject(ThemeService);
  protected readonly menuOpen = signal(false);

  protected initial(): string {
    return this.name().trim().charAt(0).toUpperCase() || '?';
  }

  protected toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  protected closeMenu(): void {
    this.menuOpen.set(false);
  }
}
