import { Routes } from '@angular/router';

export const EDUCATION_ROUTES: Routes = [
  {
    path: '',
    title: 'Education',
    loadComponent: () => import('../education').then((m) => m.Education),
  },
  {
    path: 'add',
    title: 'Add Education',
    loadComponent: () =>
      import('../education-form/education-form').then((m) => m.EducationForm),
  },
  {
    path: 'edit/:id',
    title: 'Edit Education',
    loadComponent: () =>
      import('../education-form/education-form').then((m) => m.EducationForm),
  },
  {
    // keep this LAST, otherwise ":id" would match "add"
    path: ':id',
    title: 'Education Details',
    loadComponent: () =>
      import('../education-view/education-view').then((m) => m.EducationView),
  },
];
