export type ThemeMode = 'dark' | 'light';

export interface UserPreferences {
  theme: ThemeMode;
  sidebarCollapsed: boolean;
  reducedMotionOverride?: boolean;
}

export interface RecentAccessItem {
  uid: string;
  accessedAt: number;
}

export interface ProgressState {
  completed: string[];
  saved: string[];
  completedTimestamps?: Record<string, number>;
  completedTombstones?: Record<string, number>;
  savedTimestamps?: Record<string, number>;
  savedTombstones?: Record<string, number>;
  recent: RecentAccessItem[];
  observationDrafts: Record<string, string[][]>;
  updatedAt: number;
}

export type SyncStatus = 'local-only' | 'synced' | 'syncing' | 'offline' | 'error';

export interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  mode: 'guest' | 'authenticated';
}

export interface AuthConfigStatus {
  configured: boolean;
  providerName: string;
}
