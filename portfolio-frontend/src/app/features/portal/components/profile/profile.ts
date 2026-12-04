import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProfileResponse, ProfileService } from './services/profile-service';
import { CommonModule, KeyValuePipe } from '@angular/common';

type ProfileTab = 'personal' | 'professional' | 'social';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [FormsModule, CommonModule, KeyValuePipe],
  templateUrl: './profile.html',
  styleUrl: './profile.scss',
})
export class Profile implements OnInit {
  private profileService = inject(ProfileService);
  activeTab: ProfileTab = 'personal';
  profile = signal<any | null>(null);

  ngOnInit(): void {
    this.loadProfile();
  }
  loadProfile(): void {
    this.profileService.getProfile().subscribe({
      next: (response) => {
        console.log('Profile API Response:', response);

        if (response.success) {
          this.profile.set(response.data);
        }
      },
      error: (error) => {
        console.error('Profile loading failed:', error);
      },
    });
  }

  originalProfile = structuredClone(this.profile());

  setTab(tab: ProfileTab): void {
    this.activeTab = tab;
  }

  resetForm(): void {
    this.profile.set(structuredClone(this.originalProfile));
  }

  saveProfile(): void {
    console.log('Profile data:', this.profile());
    alert('Profile saved successfully!');
  }

  getSocialLabel(key: string | number | symbol): string {
    return String(key);
  }
}
