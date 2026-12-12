import { Routes } from '@angular/router';
import { guestGuard } from './core/guest_guard/guest-guard';
import { authGuard } from './core/guards/auth-guard-guard';

export const routes: Routes = [
  // Public landing page
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./features/marketing/home/home').then((m) => m.Home),
  },

  // Public portfolio website: /u/<username> and /u/<username>/projects/<slug>
  {
    path: 'u/:username',
    loadChildren: () => import('./features/website/website.routes').then((m) => m.WEBSITE_ROUTES),
  },
  {
    path: 'portfolio-not-found',
    loadComponent: () =>
      import('./features/website/pages/not-found/not-found').then((m) => m.PortfolioNotFound),
  },

  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/login/login').then((m) => m.Login),
  },
  {
    path: 'register',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/register/register').then((m) => m.Register),
  },
  {
    path: 'portal',
    canActivate: [authGuard],
    canActivateChild: [authGuard],
    loadComponent: () =>
      import('./features/portal/layout/portal-layout/portal-layout').then((m) => m.PortalLayout),

    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/portal/dashboard/dashboard').then((m) => m.Dashboard),
      },
      {
        path: 'profile',
        loadComponent: () =>
          import('./features/portal/components/profile/profile').then((m) => m.Profile),
      },
      {
        path: 'experience',
        loadChildren: () =>
          import('./features/portal/components/experience/routes/experience.routes').then((m) => m.EXPERIENCE_ROUTES),
      },
      {
        path: 'projects',
        loadChildren: () =>
          import('./features/portal/components/projects/routes/projects.routes').then((m) => m.PROJECT_ROUTES),
      },
      {
        path: 'skills',
        loadChildren: () =>
          import('./features/portal/components/skills/routes/skills.routes').then((m) => m.SKILL_ROUTES),
      },
      {
        path: 'certificates',
        loadChildren: () =>
          import('./features/portal/components/certificates/routes/certificates.routes').then((m) => m.CERTIFICATE_ROUTES),
      },

      {
        path: 'education',
        loadChildren: () =>
          import('./features/portal/components/education/routes/education.routes').then((m) => m.EDUCATION_ROUTES),
      },

      {
        path: 'messages',
        loadChildren: () =>
          import('./features/portal/components/messages/routes/messages.routes').then((m) => m.MESSAGE_ROUTES),
      },
      {
        path: 'settings',
        loadChildren: () =>
          import('./features/portal/components/settings/routes/settings.routes').then((m) => m.SETTINGS_ROUTES),
      },
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
      }
    ],
  },

  {
    path: '**',
    redirectTo: 'login',
  },
];
