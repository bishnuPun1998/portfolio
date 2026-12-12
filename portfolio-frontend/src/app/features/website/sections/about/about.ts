import { Component, computed, input } from '@angular/core';
import { PublicProfile } from '../../models/public-portfolio.model';

@Component({
  selector: 'app-about',
  standalone: true,
  templateUrl: './about.html',
  styleUrl: './about.scss',
})
export class About {
  readonly profile = input.required<PublicProfile>();
  readonly email = input<string>('');

  protected readonly details = computed(() => {
    const p = this.profile();
    const rows = [
      { icon: 'bi-envelope', label: 'Email', value: this.email(), href: this.email() ? `mailto:${this.email()}` : '' },
      { icon: 'bi-telephone', label: 'Phone', value: p.phone, href: p.phone ? `tel:${p.phone.replace(/\s+/g, '')}` : '' },
      { icon: 'bi-geo-alt', label: 'Location', value: p.location, href: '' },
    ];
    return rows.filter((row) => row.value?.trim());
  });
}
