/**
 * Type definitions for DailySync Journal
 */

export interface Activity {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  imageBase64?: string;
  isSynced: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface SyncResponse {
  synced: number;
  failed: number;
  message: string;
}

export interface AppSettings {
  autoSync: boolean;
  syncInterval: number; // in minutes
  theme: 'light' | 'dark' | 'auto';
}
