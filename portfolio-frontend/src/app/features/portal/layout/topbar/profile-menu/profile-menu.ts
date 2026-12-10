import { Component, ElementRef, computed, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthLogoutService } from './auth-logout.service';

@Component({
  selector: 'app-profile-menu',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './profile-menu.html',
  styleUrl: './profile-menu.scss',
  host: {
    '(document:click)': 'onDocumentClick($event)',
    '(document:keydown.escape)': 'close()',
  },
})
export class ProfileMenu {
  private readonly auth = inject(AuthLogoutService);
  private readonly host = inject(ElementRef<HTMLElement>);

  readonly name = input('Bishnu');
  readonly role = input('Administrator');
  readonly email = input<string | null>(null);
  private readonly router = inject(Router);


  readonly open = signal(false);
  readonly signingOut = signal(false);

  readonly initial = computed(() => this.name().trim().charAt(0).toUpperCase() || '?');

  toggle(): void {
    this.open.update((v) => !v);
  }

  close(): void {
    this.open.set(false);
  }

  onDocumentClick(event: MouseEvent): void {
    if (!event.composedPath().includes(this.host.nativeElement)) this.close();
  }

  logout(): void {
    if (this.signingOut()) return;
    this.signingOut.set(true);
    sessionStorage.clear();
    localStorage.clear();
    this.signingOut.set(false);
    this.router.navigateByUrl('/login', { replaceUrl: true });
    // this.auth.logout().subscribe({
    //   complete: () => {
    //     this.signingOut.set(false);
    //     this.close();
    //   },
    // });
  }
}
