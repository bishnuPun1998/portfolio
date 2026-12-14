import { Component, computed, input, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PublicProfile } from '../../models/public-portfolio.model';
import { toSocialLinks } from '../../utils/social-links';
import { environment } from '../../../../../environments/environment';

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './hero.html',
  styleUrl: './hero.scss',
})
export class Hero implements OnInit {
  readonly name = input.required<string>();
  readonly username = input.required<string>();
  readonly profile = input<PublicProfile | null>(null);

  protected readonly initial = computed(() => this.name().trim().charAt(0).toUpperCase() || '?');
  protected readonly social = computed(() => toSocialLinks(this.profile()?.socialLinks));

  ngOnInit(): void {
    console.log("pd::", this.profile())
  }

  imageSetting(image: any) {
    const profileImage = image?.fileName
      ? `${environment.imagePath}${image?.fileName}`
      : null;
    return profileImage;
  }

  resumeSetting(file: any) {
    const resumeFile = file?.fileName
      ? `${environment.resumePath}${file?.fileName}`
      : null;
    console.log(":::", resumeFile)
    return resumeFile;
  }
}
