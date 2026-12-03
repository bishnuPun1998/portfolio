
import { Component, inject } from '@angular/core';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { finalize } from 'rxjs';

import { LoginService } from './services/login-service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.scss'
})
export class Login {

  private fb = inject(FormBuilder);

  private loginService = inject(LoginService);

  showPassword = false;

  isLoading = false;

  errorMessage = '';

  successMessage = '';

  loginForm = this.fb.nonNullable.group({

    email: ['', [
      Validators.required,
      Validators.email
    ]],

    password: ['', [
      Validators.required
    ]],

    rememberMe: [false]

  });

  onSubmit(): void {

    this.errorMessage = '';
    this.successMessage = '';

    // Validate form
    if (this.loginForm.invalid) {

      this.loginForm.markAllAsTouched();

      return;
    }

    this.isLoading = true;

    const { email, password } =
      this.loginForm.getRawValue();

    // Call Login API
    this.loginService.login({
      email,
      password
    })
    .pipe(
      finalize(() => {
        this.isLoading = false;
      })
    )
    .subscribe({

      next: (response) => {

        this.successMessage =
          response.message || 'Login successful';

        console.log('Logged-in user:', response.data.user);

      },

      error: (error) => {

        this.errorMessage =
          error.error?.message ||
          'Unable to login. Please try again.';

        console.error('Login error:', error);

      }

    });

  }

}
