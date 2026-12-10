import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, catchError, finalize, of } from 'rxjs';

/** Change to match your environment. */
export const AUTH_API_URL = 'http://localhost:5000/api/auth';
/** Keys your app stores after login. Adjust to match yours. */
const STORAGE_KEYS = ['token', 'user'];

@Injectable({ providedIn: 'root' })
export class AuthLogoutService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  /**
   * Tells the server to end the session, then clears local auth state and
   * goes to /login. Local state is cleared even if the request fails, so the
   * user is never stuck signed in on this device.
   */
  logout(): Observable<unknown> {
    return this.http.post(`${AUTH_API_URL}/logout`, {}, { withCredentials: true }).pipe(
      catchError(() => of(null)),
      finalize(() => {
        STORAGE_KEYS.forEach((key) => localStorage.removeItem(key));
        sessionStorage.clear();
        this.router.navigateByUrl('/login', { replaceUrl: true });
      }),
    );
  }
}
