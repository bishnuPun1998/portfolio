import { Routes } from '@angular/router';

export const MESSAGE_ROUTES: Routes = [
  {
    path: '',
    title: 'Messages',
    loadComponent: () => import('../messages').then((m) => m.Messages),
  },
  {
    path: ':id',
    title: 'Message',
    loadComponent: () => import('../message-view/message-view').then((m) => m.MessageView),
  },
];
