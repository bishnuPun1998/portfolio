import { Routes } from '@angular/router';

export const EXPERIENCE_ROUTES: Routes = [
  {
    path: '',
    title: 'Experience',
    loadComponent: () => import('../experience').then((m) => m.Experience),
  },
  {
    path: 'add',
    title: 'Add Experience',
    loadComponent: () =>
      import('../experience-form/experience-form').then((m) => m.ExperienceForm),
  },
  {
    path: 'edit/:id',
    title: 'Edit Experience',
    loadComponent: () =>
      import('../experience-form/experience-form').then((m) => m.ExperienceForm),
  },
//   {
//     // keep this LAST, otherwise ":id" would match "add"
//     path: ':id',
//     title: 'Experience Details',
//     loadComponent: () =>
//       import('../experience-view/experience-view').then((m) => m.ExperienceView),
//   },
];