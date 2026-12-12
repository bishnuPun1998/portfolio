import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PublicProfile } from '../../models/public-portfolio.model';
import { toSocialLinks } from '../../utils/social-links';

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './hero.html',
  styleUrl: './hero.scss',
})
export class Hero {
  readonly name = input.required<string>();
  readonly username = input.required<string>();
  readonly profile = input<PublicProfile | null>(null);

  protected readonly initial = computed(() => this.name().trim().charAt(0).toUpperCase() || '?');
  protected readonly social = computed(() => toSocialLinks(this.profile()?.socialLinks));
}
