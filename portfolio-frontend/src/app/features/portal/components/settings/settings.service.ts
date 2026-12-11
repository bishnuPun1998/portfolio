import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Settings, SettingsSection } from './settings.model';
import { environment } from '../../../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class SettingsService {
  private readonly http = inject(HttpClient);
  // Adjust this one line if your environment property is named differently.
  private readonly baseUrl = `${environment.apiUrl}/settings`;

  getSettings(): Observable<{ success: boolean; data: Settings }> {
    return this.http.get<{ success: boolean; data: Settings }>(this.baseUrl);
  }

  updateSection<T>(
    section: SettingsSection,
    payload: Partial<T>
  ): Observable<{ success: boolean; message: string; data: T }> {
    return this.http.patch<{ success: boolean; message: string; data: T }>(
      `${this.baseUrl}/${section}`,
      payload
    );
  }
}
