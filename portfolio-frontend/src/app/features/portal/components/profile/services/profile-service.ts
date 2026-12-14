import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../../../../environments/environment';

export interface ProfileImage {
  fileName: string;
  mimeType: string;
  size: number;
}
export interface ProfileResume {
  fileName: string;
  originalName: string;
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

  profileImage?: any; // saved image info from the API
  resume?: ProfileResume; // saved resume (PDF) info from the API
  resumeUrl?: string; // legacy link to a resume hosted elsewhere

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

  // PUT: Update profile. `body` is a FormData with the text fields + optional profileImage / resume files.
  // Do NOT set Content-Type yourself - the browser adds the multipart boundary.
  updateProfile(body: FormData): Observable<ProfileResponse> {
    return this.http.put<ProfileResponse>(this.apiUrl, body);
  }
}
