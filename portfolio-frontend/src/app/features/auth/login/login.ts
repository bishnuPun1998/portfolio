
import { Component, inject } from '@angular/core';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { finalize } from 'rxjs';

import { LoginService } from './services/login-service';
import { Router } from '@angular/router';
import { ToastrService } from '@iqx-limited/ngx-toastr';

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
  private router = inject(Router);
  private toastr = inject(ToastrService);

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

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;

    const { email, password } =
      this.loginForm.getRawValue();

    this.loginService.login({ email, password })
      .pipe(
        finalize(() => {
          this.isLoading = false;
        })
      )
      .subscribe({

        next: (response) => {
          this.isLoading = false;
          this.toastr.success(
            response.message || 'Login successful!',
            'Welcome1'
          );

          this.router.navigateByUrl('/portal/dashboard');

        },

        error: (error) => {

          const message =
            error.error?.message ||
            error.message ||
            'Something went wrong. Please try again.';

          this.toastr.error(
            message,
            'Login Failed'
          );

        }

      });

  }

}
