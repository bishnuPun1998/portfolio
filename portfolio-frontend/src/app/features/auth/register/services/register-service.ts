import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../../../environments/environment';

export interface RegisterRequest {
  name: string;
  username: string;
  email: string;
  password: string;
}

export interface RegisteredUser {
  id: string;
  name: string;
  username: string;
  email: string;
  role: string;
}

export interface RegisterResponse {
  success: boolean;
  message: string;
  data: {
    token?: string;          // present when the backend auto-logs the user in
    user: RegisteredUser;
  };
}

/** Error body the backend sends for field-level problems (409 / 400). */
export interface RegisterErrorBody {
  success: false;
  message: string;
  field?: 'name' | 'username' | 'email' | 'password';
}

@Injectable({ providedIn: 'root' })
export class RegisterService {
  private http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/auth`;

  register(payload: RegisterRequest): Observable<RegisterResponse> {
    return this.http.post<RegisterResponse>(`${this.apiUrl}/register`, payload).pipe(
      tap((response) => {
        if (!response.success) {
          throw new Error(response.message || 'Registration failed');
        }

        // Auto-login: same storage keys the LoginService and guards use.
        if (response.data?.token) {
          sessionStorage.setItem('auth_token', response.data.token);
          sessionStorage.setItem('auth_user', JSON.stringify(response.data.user));
        }
      }),
    );
  }

  /** Optional: live username check (GET /auth/username-available?username=xyz). */
  isUsernameAvailable(username: string): Observable<{ success: boolean; data: { available: boolean } }> {
    return this.http.get<{ success: boolean; data: { available: boolean } }>(
      `${this.apiUrl}/username-available`,
      { params: { username } },
    );
  }
}
