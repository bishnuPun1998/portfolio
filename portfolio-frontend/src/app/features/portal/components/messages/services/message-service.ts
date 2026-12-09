import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../../../environments/environment';

export type MessageStatus = 'unread' | 'read';

export interface Message {
  _id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: MessageStatus;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
  __v?: number;
}

/** The messages API returns this pagination shape (different from the other modules) */
export interface MessagePagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface MessageQuery {
  page: number;
  limit: number;
  search?: string;
  status?: MessageStatus;
}

export interface MessageListResponse {
  success: boolean;
  data: Message[];
  pagination: MessagePagination;
}

export interface MessageResponse {
  success: boolean;
  message?: string;
  data: Message;
}

export interface DeleteResponse {
  success: boolean;
  message?: string;
}

@Service()
export class MessageService {
  private http = inject(HttpClient);

  private readonly apiUrl = `${environment.apiUrl}/messages`;

  /** GET /messages?page=1&limit=10&search=...&status=unread */
  getMessages(query: MessageQuery): Observable<MessageListResponse> {
    let params = new HttpParams().set('page', query.page).set('limit', query.limit);
    if (query.search) params = params.set('search', query.search);
    if (query.status) params = params.set('status', query.status);

    return this.http.get<MessageListResponse>(this.apiUrl, { params });
  }

  getMessage(id: string): Observable<MessageResponse> {
    return this.http.get<MessageResponse>(`${this.apiUrl}/${id}`);
  }

  /** PATCH /messages/:id/status  { status } */
  updateStatus(id: string, status: MessageStatus): Observable<MessageResponse> {
    return this.http.patch<MessageResponse>(`${this.apiUrl}/${id}/status`, { status });
  }

  deleteMessage(id: string): Observable<DeleteResponse> {
    return this.http.delete<DeleteResponse>(`${this.apiUrl}/${id}`);
  }
}
