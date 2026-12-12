import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { ContactService } from '../../services/contact.service';

@Component({
  selector: 'app-contact-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './contact-form.html',
  styleUrl: './contact-form.scss',
})
export class ContactForm {
  private readonly fb = inject(FormBuilder);
  private readonly contactService = inject(ContactService);

  readonly username = input.required<string>();
  readonly ownerName = input.required<string>();

  // Signals keep the view in sync in a zoneless app (async HTTP callbacks).
  protected readonly sending = signal(false);
  protected readonly sent = signal(false);
  protected readonly error = signal('');

  protected readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(150)]],
    subject: ['', [Validators.required, Validators.maxLength(200)]],
    message: ['', [Validators.required, Validators.maxLength(5000)]],
    // Honeypot: hidden from people, filled in by bots
    company: [''],
  });

  protected get f() {
    return this.form.controls;
  }

  protected invalid(name: 'name' | 'email' | 'subject' | 'message'): boolean {
    const control = this.f[name];
    return control.touched && control.invalid;
  }

  protected send(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { company, ...payload } = this.form.getRawValue();

    // A bot filled the hidden field: pretend it worked and send nothing.
    if (company) {
      this.sent.set(true);
      return;
    }

    this.sending.set(true);
    this.error.set('');

    this.contactService
      .send(this.username(), {
        name: payload.name.trim(),
        email: payload.email.trim(),
        subject: payload.subject.trim(),
        message: payload.message.trim(),
      })
      .pipe(finalize(() => this.sending.set(false)))
      .subscribe({
        next: () => {
          this.sent.set(true);
          this.form.reset();
        },
        error: (err: HttpErrorResponse) => {
          const details: string[] | undefined = err.error?.errors;
          this.error.set(
            details?.join('. ') ||
              err.error?.message ||
              (err.status === 0
                ? 'Cannot reach the server. Check your connection and try again.'
                : 'Something went wrong. Please try again.'),
          );
        },
      });
  }

  protected sendAnother(): void {
    this.sent.set(false);
  }
}
