import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../../../environments/environment';
import { Pagination } from '../../../../../shared/components/models/api-response.model';

export type ProjectStatus = 'Planned' | 'In Progress' | 'Completed' | 'On Hold';

export interface Project {
  _id: string;
  title: string;
  slug: string;
  description: string;
  fullDescription: string;
  category: string;
  technologies: string[];
  features: string[];
  liveUrl: string;
  githubUrl: string;
  thumbnail: string | null;
  gallery: string[];
  startDate: string;
  completionDate: string | null;
  status: ProjectStatus;
  isFeatured: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
  __v?: number;
}

/** What POST / PUT send. displayOrder is optional (the create payload doesn't need it). */
export type ProjectPayload = Omit<
  Project,
  '_id' | 'displayOrder' | 'createdAt' | 'updatedAt' | '__v'
> & { displayOrder?: number };

export type FilterOperator = 'contains' | 'matches';

export interface SearchField {
  field: string;
  operator: FilterOperator;
  value: string;
}

export interface ProjectSearchPayload {
  page: number;
  limit: number;
  sort?: 'ASC' | 'DESC';
  sort_field?: string;
  fields?: SearchField[];
}

export interface ProjectListResponse {
  success: boolean;
  data: Project[];
  pagination: Pagination;
}

export interface ProjectResponse {
  success: boolean;
  message?: string;
  data: Project;
}

export interface DeleteResponse {
  success: boolean;
  message?: string;
}

@Service()
export class ProjectService {
  private http = inject(HttpClient);

  private readonly apiUrl = `${environment.apiUrl}/projects`;

  getProjects(): Observable<ProjectListResponse> {
    return this.http.get<ProjectListResponse>(this.apiUrl);
  }

  /** POST /projects/search  (paging + sorting + filters in the body) */
  searchProjects(payload: ProjectSearchPayload): Observable<ProjectListResponse> {
    return this.http.post<ProjectListResponse>(`${this.apiUrl}`, payload);
  }

  getProject(id: string): Observable<ProjectResponse> {
    return this.http.get<ProjectResponse>(`${this.apiUrl}/${id}`);
  }

  createProject(payload: ProjectPayload): Observable<ProjectResponse> {
    return this.http.post<ProjectResponse>(this.apiUrl, payload);
  }

  updateProject(id: string, payload: ProjectPayload): Observable<ProjectResponse> {
    return this.http.put<ProjectResponse>(`${this.apiUrl}/${id}`, payload);
  }

  deleteProject(id: string): Observable<DeleteResponse> {
    return this.http.delete<DeleteResponse>(`${this.apiUrl}/${id}`);
  }
}
