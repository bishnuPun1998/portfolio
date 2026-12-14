import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../../../../environments/environment';

export interface ProfileImage {
  fileName: string;
  mimeType: string;
  size: number;
}
export interface Profile {
  _id: string;
  name: string;
  title: string;
  tagline: string;
  about: string;

  email: string;
  phone: string;
  location: string;

  profileImage: any;
  //profileImage?: ProfileImage;   // was: string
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
export type UpdateProfilePayload = Omit<
  Profile,
  '_id' | 'createdAt' | 'updatedAt' | '__v' | 'socialLinks'
> & {
  socialLinks: Record<string, string>;
};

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
  updateProfile(profile: UpdateProfilePayload): Observable<ProfileResponse> {
    return this.http.put<ProfileResponse>(this.apiUrl, profile);
  }
}
