export type NotificationType = 'success' | 'info' | 'warning' | 'error';
export type NotificationFilter = 'all' | 'unread';

export interface AppNotification {
  _id: string;
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  link?: string | null;
  relatedModel?: string | null;
  relatedId?: string | null;
  isRead: boolean;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface NotificationListResponse {
  success: boolean;
  message: string;
  data: AppNotification[];
  pagination: NotificationPagination;
  unreadCount: number;
}
