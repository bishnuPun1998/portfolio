import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../../../environments/environment';

export interface Experience {
  _id: string;
  company: string;
  position: string;
  employmentType: string;
  location: string;
  startDate: string;
  endDate: string | null;
  isCurrent: boolean;
  description: string;
  responsibilities: string[];
  technologies: string[];
  companyWebsite: string;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
  __v?: number;
}

export type ExperiencePayload = Omit<Experience, '_id' | 'createdAt' | 'updatedAt' | '__v'>;

export type FilterOperator = 'contains' | 'matches';

export interface SearchField {
  field: string;
  operator: FilterOperator;
  value: string;
}

export interface ExperienceSearchPayload {
  page: number;
  limit: number;
  sort?: 'ASC' | 'DESC';
  sort_field?: string;
  fields?: SearchField[];
}

export interface Pagination {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface ExperienceListResponse {
  success: boolean;
  data: Experience[];
  pagination: Pagination;
}

export interface ExperienceResponse {
  success: boolean;
  message?: string;
  data: Experience;
}

export interface DeleteResponse {
  success: boolean;
  message?: string;
}

@Service()
export class ExperienceService {
  private http = inject(HttpClient);

  private readonly apiUrl = `${environment.apiUrl}/experiences`;

  getExperiences(): Observable<ExperienceListResponse> {
    return this.http.get<ExperienceListResponse>(this.apiUrl);
  }

  searchExperiences(payload: ExperienceSearchPayload): Observable<ExperienceListResponse> {
    return this.http.post<ExperienceListResponse>(`${this.apiUrl}`, payload);
  }

  getExperience(id: string): Observable<ExperienceResponse> {
    return this.http.get<ExperienceResponse>(`${this.apiUrl}/${id}`);
  }

  createExperience(payload: ExperiencePayload): Observable<ExperienceResponse> {
    return this.http.post<ExperienceResponse>(this.apiUrl, payload);
  }

  updateExperience(id: string, payload: ExperiencePayload): Observable<ExperienceResponse> {
    return this.http.put<ExperienceResponse>(`${this.apiUrl}/${id}`, payload);
  }

  deleteExperience(id: string): Observable<DeleteResponse> {
    return this.http.delete<DeleteResponse>(`${this.apiUrl}/${id}`);
  }
}
