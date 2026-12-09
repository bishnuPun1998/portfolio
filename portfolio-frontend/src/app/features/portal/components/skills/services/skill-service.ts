import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../../../environments/environment';
import { Pagination } from '../../../../../shared/components/models/api-response.model';

export type SkillProficiency = 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';

export interface Skill {
  _id: string;
  name: string;
  category: string;
  proficiency: SkillProficiency;
  yearsOfExperience: number;
  description: string;
  icon: string;
  isFeatured: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
  __v?: number;
}

/** What POST / PUT send. displayOrder is optional. */
export type SkillPayload = Omit<
  Skill,
  '_id' | 'displayOrder' | 'createdAt' | 'updatedAt' | '__v'
> & { displayOrder?: number };

export type FilterOperator = 'contains' | 'matches';

export interface SearchField {
  field: string;
  operator: FilterOperator;
  value: string;
}

export interface SkillSearchPayload {
  page: number;
  limit: number;
  sort?: 'ASC' | 'DESC';
  sort_field?: string;
  fields?: SearchField[];
}

export interface SkillListResponse {
  success: boolean;
  data: Skill[];
  pagination: Pagination;
}

export interface SkillResponse {
  success: boolean;
  message?: string;
  data: Skill;
}

export interface DeleteResponse {
  success: boolean;
  message?: string;
}

@Service()
export class SkillService {
  private http = inject(HttpClient);

  private readonly apiUrl = `${environment.apiUrl}/skills`;

  getSkills(): Observable<SkillListResponse> {
    return this.http.get<SkillListResponse>(this.apiUrl);
  }

  /** POST /skills/search  (paging + sorting + filters in the body) */
  searchSkills(payload: SkillSearchPayload): Observable<SkillListResponse> {
    return this.http.post<SkillListResponse>(`${this.apiUrl}`, payload);
  }

  getSkill(id: string): Observable<SkillResponse> {
    return this.http.get<SkillResponse>(`${this.apiUrl}/${id}`);
  }

  createSkill(payload: SkillPayload): Observable<SkillResponse> {
    return this.http.post<SkillResponse>(this.apiUrl, payload);
  }

  updateSkill(id: string, payload: SkillPayload): Observable<SkillResponse> {
    return this.http.put<SkillResponse>(`${this.apiUrl}/${id}`, payload);
  }

  deleteSkill(id: string): Observable<DeleteResponse> {
    return this.http.delete<DeleteResponse>(`${this.apiUrl}/${id}`);
  }
}
