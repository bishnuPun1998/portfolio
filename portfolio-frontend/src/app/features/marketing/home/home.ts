import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

interface Feature {
  icon: string;
  title: string;
  text: string;
}

/** Public landing page at "/" that explains the platform and sends people to sign up. */
@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  protected readonly year = new Date().getFullYear();

  protected readonly features: Feature[] = [
    {
      icon: 'bi-person-badge',
      title: 'One place for everything',
      text: 'Keep your profile, projects, skills, experience, education and certificates together.',
    },
    {
      icon: 'bi-globe2',
      title: 'Your own public website',
      text: 'Everything you add appears on a clean portfolio page at your own link, ready to share.',
    },
    {
      icon: 'bi-chat-dots',
      title: 'Messages that reach you',
      text: 'Visitors can contact you from your site, and you get notified in your dashboard.',
    },
    {
      icon: 'bi-palette',
      title: 'Light and dark themes',
      text: 'Set your look and SEO details once. Your site adapts to every screen.',
    },
  ];

  protected readonly steps = [
    { title: 'Create an account', text: 'Pick a username. It becomes your portfolio link.' },
    { title: 'Add your work', text: 'Fill in your profile, projects, skills and experience.' },
    { title: 'Share your link', text: 'Send your portfolio to recruiters, clients and friends.' },
  ];
}
