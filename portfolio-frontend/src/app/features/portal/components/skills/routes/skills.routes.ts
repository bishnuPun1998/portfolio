import { Routes } from '@angular/router';

export const SKILL_ROUTES: Routes = [
  {
    path: '',
    title: 'Skills',
    loadComponent: () => import('../skills').then((m) => m.Skills),
  },
  {
    path: 'add',
    title: 'Add Skill',
    loadComponent: () => import('../skill-form/skill-form').then((m) => m.SkillForm),
  },
  {
    path: 'edit/:id',
    title: 'Edit Skill',
    loadComponent: () => import('../skill-form/skill-form').then((m) => m.SkillForm),
  },
  {
    // keep this LAST, otherwise ":id" would match "add"
    path: ':id',
    title: 'Skill Details',
    loadComponent: () => import('../skill-view/skill-view').then((m) => m.SkillView),
  },
];
