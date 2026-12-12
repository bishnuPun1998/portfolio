import { inject } from '@angular/core';
import { RedirectCommand, ResolveFn, Router } from '@angular/router';
import { catchError, of } from 'rxjs';
import { PublicPortfolio } from '../models/public-portfolio.model';
import { PortfolioStore } from '../state/portfolio.store';

/**
 * Loads the portfolio BEFORE the page renders, so server-side rendering outputs the
 * full HTML. Unknown usernames are sent to the "portfolio not found" page.
 */
export const portfolioResolver: ResolveFn<PublicPortfolio | RedirectCommand> = (route) => {
  const store = inject(PortfolioStore);
  const router = inject(Router);

  const username = route.paramMap.get('username') ?? '';

  return store
    .load(username)
    .pipe(catchError(() => of(new RedirectCommand(router.parseUrl('/portfolio-not-found')))));
};
