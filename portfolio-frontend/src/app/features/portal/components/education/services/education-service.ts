import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../../../environments/environment';
import { Pagination } from '../../../../../shared/components/models/api-response.model';

export interface Education {
  _id: string;
  institution: string;
  degree: string;
  fieldOfStudy: string;
  location: string;
  startDate: string;
  endDate: string | null;
  isCurrent: boolean;
  grade: string;
  description: string;
  achievements: string[];
  institutionWebsite: string;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
  __v?: number;
}

/** What POST / PUT send. displayOrder is optional. */
export type EducationPayload = Omit<
  Education,
  '_id' | 'displayOrder' | 'createdAt' | 'updatedAt' | '__v'
> & { displayOrder?: number };

export type FilterOperator = 'contains' | 'matches';

export interface SearchField {
  field: string;
  operator: FilterOperator;
  value: string;
}

export interface EducationSearchPayload {
  page: number;
  limit: number;
  sort?: 'ASC' | 'DESC';
  sort_field?: string;
  fields?: SearchField[];
}

export interface EducationListResponse {
  success: boolean;
  data: Education[];
  pagination: Pagination;
}

export interface EducationResponse {
  success: boolean;
  message?: string;
  data: Education;
}

export interface DeleteResponse {
  success: boolean;
  message?: string;
}

@Service()
export class EducationService {
  private http = inject(HttpClient);

  private readonly apiUrl = `${environment.apiUrl}/education`;

  getEducations(): Observable<EducationListResponse> {
    return this.http.get<EducationListResponse>(this.apiUrl);
  }

  /** POST /education/search  (paging + sorting + filters in the body) */
  searchEducations(payload: EducationSearchPayload): Observable<EducationListResponse> {
    return this.http.post<EducationListResponse>(`${this.apiUrl}`, payload);
  }

  getEducation(id: string): Observable<EducationResponse> {
    return this.http.get<EducationResponse>(`${this.apiUrl}/${id}`);
  }

  createEducation(payload: EducationPayload): Observable<EducationResponse> {
    return this.http.post<EducationResponse>(this.apiUrl, payload);
  }

  updateEducation(id: string, payload: EducationPayload): Observable<EducationResponse> {
    return this.http.put<EducationResponse>(`${this.apiUrl}/${id}`, payload);
  }

  deleteEducation(id: string): Observable<DeleteResponse> {
    return this.http.delete<DeleteResponse>(`${this.apiUrl}/${id}`);
  }
}
