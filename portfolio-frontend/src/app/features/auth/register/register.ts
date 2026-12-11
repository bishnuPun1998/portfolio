import { Component, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs';
import { ToastrService } from '@iqx-limited/ngx-toastr';

import { RegisterErrorBody, RegisterService } from './services/register-service';

/** confirmPassword must equal password (group-level validator). */
const passwordsMatch: ValidatorFn = (group: AbstractControl): ValidationErrors | null => {
  const password = group.get('password')?.value;
  const confirm = group.get('confirmPassword')?.value;
  return password && confirm && password !== confirm ? { passwordMismatch: true } : null;
};

/** At least one letter and one number (length is checked separately). */
const passwordComplexity: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const value: string = control.value || '';
  if (!value) return null;
  return /[A-Za-z]/.test(value) && /\d/.test(value) ? null : { weakPassword: true };
};

type ServerField = 'name' | 'username' | 'email' | 'password';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './register.html',
  // Reuse the login page's layout so both screens look the same.
  styleUrls: ['../login/login.scss', './register.scss'],
})
export class Register {
  private fb = inject(FormBuilder);
  private registerService = inject(RegisterService);
  private router = inject(Router);
  private toastr = inject(ToastrService);

  // Signals keep the view in sync in a zoneless app (async HTTP callbacks).
  readonly isLoading = signal(false);
  readonly showPassword = signal(false);
  readonly serverErrors = signal<Partial<Record<ServerField, string>>>({});
  readonly formError = signal('');

  readonly usernamePattern = /^[a-z0-9](?:[a-z0-9-]{1,28}[a-z0-9])$/;

  registerForm = this.fb.nonNullable.group(
    {
      name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(60)]],
      username: ['', [Validators.required, Validators.pattern(this.usernamePattern)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8), passwordComplexity]],
      confirmPassword: ['', [Validators.required]],
      acceptTerms: [false, [Validators.requiredTrue]],
    },
    { validators: passwordsMatch },
  );

  get f() {
    return this.registerForm.controls;
  }

  /** True when the control has been touched and is invalid (or has a server error). */
  showError(name: keyof Register['registerForm']['controls']): boolean {
    const control = this.f[name];
    return (control.touched && control.invalid) || !!this.serverErrors()[name as ServerField];
  }

  /** 0–4 score for the strength bar. */
  get passwordStrength(): number {
    const value = this.f.password.value;
    if (!value) return 0;
    let score = 0;
    if (value.length >= 8) score++;
    if (/[a-z]/.test(value) && /[A-Z]/.test(value)) score++;
    if (/\d/.test(value)) score++;
    if (/[^A-Za-z0-9]/.test(value) || value.length >= 12) score++;
    return score;
  }

  get passwordStrengthLabel(): string {
    return ['', 'Weak', 'Fair', 'Good', 'Strong'][this.passwordStrength];
  }

  /** Lowercase the username as the user types and clear its server error. */
  onUsernameInput(): void {
    const control = this.f.username;
    const cleaned = control.value.toLowerCase().replace(/\s+/g, '-');
    if (cleaned !== control.value) {
      control.setValue(cleaned, { emitEvent: false });
    }
    this.clearServerError('username');
  }

  clearServerError(field: ServerField): void {
    if (this.serverErrors()[field]) {
      const { [field]: _removed, ...rest } = this.serverErrors();
      this.serverErrors.set(rest);
    }
    this.formError.set('');
  }

  onSubmit(): void {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    this.serverErrors.set({});
    this.formError.set('');

    const { name, username, email, password } = this.registerForm.getRawValue();

    this.registerService
      .register({ name: name.trim(), username, email: email.trim(), password })
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: (response) => {
          if (response.data?.token) {
            this.toastr.success('Your account is ready.', 'Account created');
            this.router.navigateByUrl('/portal/profile');
          } else {
            this.toastr.success('Sign in with your new account.', 'Account created');
            this.router.navigate(['/login'], { queryParams: { email } });
          }
        },
        error: (error: HttpErrorResponse) => {
          const body = error.error as RegisterErrorBody | undefined;
          const message =
            body?.message ||
            (error.status === 0 ? 'Cannot reach the server. Check your connection and try again.' : '') ||
            'Registration failed. Try again.';

          if (body?.field) {
            this.serverErrors.set({ [body.field]: message });
            this.f[body.field].markAsTouched();
          } else {
            this.formError.set(message);
          }

          this.toastr.error(message, 'Registration failed');
        },
      });
  }
}
