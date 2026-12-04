import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProfileService } from './services/profile-service';

type ProfileTab = 'personal' | 'professional' | 'social';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './profile.html',
  styleUrl: './profile.scss',
})
export class Profile implements OnInit {
  private profileService = inject(ProfileService);
  activeTab: ProfileTab = 'personal';

  profile = {
    fullName: 'Bishnu',
    designation: 'Full Stack Developer',
    email: 'bishnu@example.com',
    phone: '+977 9801234567',
    location: 'Kathmandu, Nepal',
    bio: 'Passionate developer interested in building modern web applications.',

    website: '',
    experience: '2+ Years',
    skills: 'Angular, Node.js, Express, MongoDB',

    github: '',
    linkedin: '',
    facebook: '',
    instagram: '',
  };

  ngOnInit(): void {
    this.loadProfile();
  }
  loadProfile(): void {
    this.profileService.getProfile().subscribe({
      next: (response) => {
        console.log(response.data);
      },
      error: (error) => {
        console.error('Profile loading failed:', error);
      },
    });
  }

  originalProfile = structuredClone(this.profile);

  setTab(tab: ProfileTab): void {
    this.activeTab = tab;
  }

  resetForm(): void {
    this.profile = structuredClone(this.originalProfile);
  }

  saveProfile(): void {
    console.log('Profile data:', this.profile);
    alert('Profile saved successfully!');
  }
}
