import { Routes } from '@angular/router';

export const PROJECT_ROUTES: Routes = [
  {
    path: '',
    title: 'Projects',
    loadComponent: () => import('../projects').then((m) => m.Projects),
  },
  {
    path: 'add',
    title: 'Add Project',
    loadComponent: () => import('../project-form/project-form').then((m) => m.ProjectForm),
  },
  {
    path: 'edit/:id',
    title: 'Edit Project',
    loadComponent: () => import('../project-form/project-form').then((m) => m.ProjectForm),
  },
  {
    // keep this LAST, otherwise ":id" would match "add"
    path: ':id',
    title: 'Project Details',
    loadComponent: () => import('../project-view/project-view').then((m) => m.ProjectView),
  },
];
