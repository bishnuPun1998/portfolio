import { Routes } from '@angular/router';

export const CERTIFICATE_ROUTES: Routes = [
  {
    path: '',
    title: 'Certificates',
    loadComponent: () => import('../certificates').then((m) => m.Certificates),
  },
  {
    path: 'add',
    title: 'Add Certificate',
    loadComponent: () =>
      import('../certificate-form/certificate-form').then((m) => m.CertificateForm),
  },
  {
    path: 'edit/:id',
    title: 'Edit Certificate',
    loadComponent: () =>
      import('../certificate-form/certificate-form').then((m) => m.CertificateForm),
  },
  {
    // keep this LAST, otherwise ":id" would match "add"
    path: ':id',
    title: 'Certificate Details',
    loadComponent: () =>
      import('../certificate-view/certificate-view').then((m) => m.CertificateView),
  },
];
