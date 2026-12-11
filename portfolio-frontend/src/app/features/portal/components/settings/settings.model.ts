export type ThemePreference = 'light' | 'dark' | 'system';

export interface GeneralSettings {
  websiteName: string;
  websiteTitle: string;
  description: string;
  contactEmail: string;
  contactPhone: string;
}

export interface SeoSettings {
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  faviconUrl: string;
}

export interface AppearanceSettings {
  theme: ThemePreference;
}

export interface NotificationSettings {
  newMessage: boolean;
  emailNotification: boolean;
}

export interface Settings {
  _id?: string;
  general: GeneralSettings;
  seo: SeoSettings;
  appearance: AppearanceSettings;
  notifications: NotificationSettings;
  createdAt?: string;
  updatedAt?: string;
}

export type SettingsSection = 'general' | 'seo' | 'appearance' | 'notifications';
