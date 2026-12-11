import { isPlatformBrowser } from '@angular/common';
import { inject, PLATFORM_ID } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const authGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const platformId = inject(PLATFORM_ID);

  // Prevent sessionStorage access during SSR
  if (!isPlatformBrowser(platformId)) {
    return router.createUrlTree(['/login']);
  }

  const token = sessionStorage.getItem('auth_token');
  console.log('access toke', token);

  // if (token) {
  //   return router.createUrlTree(['/dashboard']);
  // }
  // return true;

  return token
    ? true
    : router.createUrlTree(['/login']);
};
