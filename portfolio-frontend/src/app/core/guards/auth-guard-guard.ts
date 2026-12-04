import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const authGuardGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  // const token = sessionStorage.getItem('auth_token');
  console.log('access tokeqqq');
  const token = localStorage.getItem('auth_token');
  console.log('access toke', token);

  if (token) {
    return router.createUrlTree(['/dashboard']);
  }
  return true;
};
