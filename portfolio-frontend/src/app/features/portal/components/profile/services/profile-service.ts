import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../../../../environments/environment';

// export interface Profile {
//   _id: string;

//   name: string;
//   title: string;
//   tagline: string;
//   about: string;

//   email: string;
//   phone: string;
//   location: string;

//   profileImage: string;
//   resumeUrl: string;

//   socialLinks: {
//     github: string;
//     linkedin: string;
//     portfolio: string;
//     twitter: string;
//   };

//   createdAt: string;
//   updatedAt: string;
// }

export interface Profile {
  _id: string;
  name: string;
  title: string;
  tagline: string;
  about: string;

  email: string;
  phone: string;
  location: string;

  profileImage: string;
  resumeUrl: string;

  socialLinks: {
    github: string;
    linkedin: string;
    portfolio: string;
    twitter: string;
  };

  createdAt: string;
  updatedAt: string;
  __v?: number;
}
export interface ProfileResponse {
  success: boolean;
  message: string;
  data: Profile;
}

@Service()
export class ProfileService {
  private http = inject(HttpClient);

  private readonly apiUrl = `${environment.apiUrl}/profile`;

  // GET: Retrieve profile
  getProfile(): Observable<ProfileResponse> {
    return this.http.get<ProfileResponse>(this.apiUrl);
  }

  // POST: Create profile
  createProfile(profile: Profile): Observable<ProfileResponse> {
    return this.http.post<ProfileResponse>(this.apiUrl, profile);
  }

  // PUT: Update profile
  updateProfile(profile: Partial<Profile>): Observable<ProfileResponse> {
    return this.http.put<ProfileResponse>(this.apiUrl, profile);
  }
}
