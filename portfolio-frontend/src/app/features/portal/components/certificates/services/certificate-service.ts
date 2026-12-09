import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../../../environments/environment';
import { Pagination } from '../../../../../shared/components/models/api-response.model';

export interface Certificate {
  _id: string;
  title: string;
  issuer: string;
  credentialId: string;
  credentialUrl: string;
  issueDate: string;
  expiryDate: string | null;
  doesNotExpire: boolean;
  description: string;
  skills: string[];
  certificateImage: string | null;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
  __v?: number;
}

/** What POST / PUT send. displayOrder is optional. */
export type CertificatePayload = Omit<
  Certificate,
  '_id' | 'displayOrder' | 'createdAt' | 'updatedAt' | '__v'
> & { displayOrder?: number };

export type FilterOperator = 'contains' | 'matches';

export interface SearchField {
  field: string;
  operator: FilterOperator;
  value: string;
}

export interface CertificateSearchPayload {
  page: number;
  limit: number;
  sort?: 'ASC' | 'DESC';
  sort_field?: string;
  fields?: SearchField[];
}

export interface CertificateListResponse {
  success: boolean;
  data: Certificate[];
  pagination: Pagination;
}

export interface CertificateResponse {
  success: boolean;
  message?: string;
  data: Certificate;
}

export interface DeleteResponse {
  success: boolean;
  message?: string;
}

@Service()
export class CertificateService {
  private http = inject(HttpClient);

  private readonly apiUrl = `${environment.apiUrl}/certificates`;

  getCertificates(): Observable<CertificateListResponse> {
    return this.http.get<CertificateListResponse>(this.apiUrl);
  }

  /** POST /certificates/search  (paging + sorting + filters in the body) */
  searchCertificates(payload: CertificateSearchPayload): Observable<CertificateListResponse> {
    return this.http.post<CertificateListResponse>(`${this.apiUrl}`, payload);
  }

  getCertificate(id: string): Observable<CertificateResponse> {
    return this.http.get<CertificateResponse>(`${this.apiUrl}/${id}`);
  }

  createCertificate(payload: CertificatePayload): Observable<CertificateResponse> {
    return this.http.post<CertificateResponse>(this.apiUrl, payload);
  }

  updateCertificate(id: string, payload: CertificatePayload): Observable<CertificateResponse> {
    return this.http.put<CertificateResponse>(`${this.apiUrl}/${id}`, payload);
  }

  deleteCertificate(id: string): Observable<DeleteResponse> {
    return this.http.delete<DeleteResponse>(`${this.apiUrl}/${id}`);
  }
}
