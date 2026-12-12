import { Component, EventEmitter, inject, OnInit, Output, PLATFORM_ID, signal } from '@angular/core';
import { NotificationDropdown } from './notifications/notification-dropdown/notification-dropdown';
import { ProfileMenu } from './profile-menu/profile-menu';
import { isPlatformBrowser } from '@angular/common';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

@Component({
  selector: 'app-topbar',
  standalone: true,
  imports: [ProfileMenu,NotificationDropdown],
  templateUrl: './topbar.html',
  styleUrl: './topbar.scss'
})
export class Topbar implements OnInit {
  @Output() menuToggle = new EventEmitter<void>();

  readonly name = signal('');
  readonly email = signal('');
  readonly role = signal('');
  private readonly platformId = inject(PLATFORM_ID);

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {

      const user_data = sessionStorage.getItem('auth_user');

      if (user_data) {
        try {
          const user: AuthUser = JSON.parse(user_data);

          this.name.set(user.name);
          this.email.set(user.email);
          this.role.set(user.role);

        } catch (error) {
          console.error('Failed to parse auth user:', error);
        }
      }
    }
  }

  toggleMenu(): void {
    this.menuToggle.emit();
  }
}