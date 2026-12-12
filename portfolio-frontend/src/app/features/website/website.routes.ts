import { Routes } from '@angular/router';
import { portfolioResolver } from './resolvers/portfolio.resolver';

/** Mounted at /u/:username (see app.routes.ts). */
export const WEBSITE_ROUTES: Routes = [
  {
    path: '',
    resolve: { portfolio: portfolioResolver },
    loadComponent: () =>
      import('./layout/website-layout/website-layout').then((m) => m.WebsiteLayout),
    children: [
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () =>
          import('./pages/portfolio-page/portfolio-page').then((m) => m.PortfolioPage),
      },
      {
        path: 'projects/:slug',
        loadComponent: () =>
          import('./pages/project-detail/project-detail').then((m) => m.ProjectDetail),
      },
      { path: '**', redirectTo: '' },
    ],
  },
];
