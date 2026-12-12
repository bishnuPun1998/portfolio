import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SocialLink } from '../../utils/social-links';

@Component({
  selector: 'app-website-footer',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './footer.html',
  styleUrl: './footer.scss',
})
export class WebsiteFooter {
  readonly name = input.required<string>();
  readonly username = input.required<string>();
  readonly social = input<SocialLink[]>([]);

  protected readonly year = new Date().getFullYear();
}
