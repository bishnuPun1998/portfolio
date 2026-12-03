import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../../../environments/environment.development';

// Login request interface
export interface LoginRequest {
  email: string;
  password: string;
}

// User interface
export interface LoginUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

// Login response interface
export interface LoginResponse {
  success: boolean;
  message: string;
  data: {
    token: string;
    user: LoginUser;
  };
}

@Injectable({
  providedIn: 'root',
})
export class LoginService {
  private http = inject(HttpClient);

  private readonly apiUrl = environment.apiUrl;

  // Login API
  login(credentials: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/auth/login`, credentials).pipe(
      tap((response) => {
        // Store JWT token after successful login
        sessionStorage.setItem('auth_token', response.data.token);

        // Store logged-in user information
        sessionStorage.setItem('auth_user', JSON.stringify(response.data.user));
      }),
    );
  }
}
