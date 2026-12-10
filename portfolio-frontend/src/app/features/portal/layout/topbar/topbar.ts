import { Component, EventEmitter, Output } from '@angular/core';
import { NotificationDropdown } from './notifications/notification-dropdown/notification-dropdown';
import { ProfileMenu } from './profile-menu/profile-menu';

@Component({
  selector: 'app-topbar',
  standalone: true,
    imports: [ProfileMenu],
  templateUrl: './topbar.html',
  styleUrl: './topbar.scss'
})
export class Topbar {
  @Output() menuToggle = new EventEmitter<void>();

  toggleMenu(): void {
    this.menuToggle.emit();
  }
}