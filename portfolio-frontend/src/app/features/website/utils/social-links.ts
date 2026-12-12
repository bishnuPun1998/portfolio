import { PublicProfile } from '../models/public-portfolio.model';

export interface SocialLink {
  label: string;
  icon: string; // Bootstrap Icons class
  url: string;
}

/** Turns the profile's socialLinks object into a list of the links that are filled in. */
export function toSocialLinks(social: PublicProfile['socialLinks'] | null | undefined): SocialLink[] {
  if (!social) return [];

  const all: SocialLink[] = [
    { label: 'GitHub', icon: 'bi-github', url: social.github ?? '' },
    { label: 'LinkedIn', icon: 'bi-linkedin', url: social.linkedin ?? '' },
    { label: 'Twitter', icon: 'bi-twitter-x', url: social.twitter ?? '' },
    { label: 'Website', icon: 'bi-globe2', url: social.portfolio ?? '' },
  ];

  return all.filter((link) => link.url.trim().length > 0);
}
