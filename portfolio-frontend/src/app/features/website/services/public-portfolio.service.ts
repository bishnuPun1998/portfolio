import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { PublicPortfolio, PublicPortfolioResponse } from '../models/public-portfolio.model';

@Injectable({ providedIn: 'root' })
export class PublicPortfolioService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/public`;

  /** GET /api/public/:username  (no login needed) */
  getPortfolio(username: string): Observable<PublicPortfolio> {
    return this.http
      .get<PublicPortfolioResponse>(`${this.apiUrl}/${encodeURIComponent(username)}`)
      .pipe(map((res) => res.data));
  }
}
