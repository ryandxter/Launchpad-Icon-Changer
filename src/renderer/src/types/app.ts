import type { MacosiconHit } from '@/api/macosiconsApi';

/**
 * Domain types for macOS applications and icon injection.
 */

export interface MacApp {
  name: string;
  bundle_id: string;
  path: string;
  app_path?: string;
  icon_path?: string;
  icon_url?: string;
  has_custom_icon: boolean;
  is_running?: boolean;
  is_writable?: boolean;
  isWritable?: boolean;
  is_root_owned?: boolean;
  isRootOwned?: boolean;
  category?: string;
  version?: string;
  architecture?: string;
  last_modified?: string;
  icon_source?: string;
  updatedAt?: number;
}

export type AppFilterType = 'all' | 'custom' | 'native' | 'running' | 'system';
export type ExplorerLayoutMode = 'grid' | 'list';
export type ExplorerSortOption = 'name-asc' | 'name-desc' | 'status' | 'custom-first';

export interface BatchInjectItem {
  app_path: string;
  app_name: string;
  icon_url?: string;
  icon_path?: string;
  icon_b64?: string;
}

export interface BatchProgress {
  total: number;
  current: number;
  successCount: number;
  failedCount: number;
  currentAppName: string;
  isProcessing: boolean;
}

export interface InjectionHistoryEntry {
  id: string;
  appPath: string;
  appName: string;
  bundleId: string;
  previousHasCustomIcon: boolean;
  injectedAt: number;
  source: 'manual' | 'drag-drop' | 'cloud' | 'batch';
}

export interface InjectTargetOptions {
  appPath: string;
  appName: string;
  bundleId?: string;
  category?: string;
}

export interface InjectSourceOptions {
  iconB64?: string;
  iconPath?: string;
  iconUrl?: string;
}

export type BatchItemStatus = 'idle' | 'searching' | 'matched' | 'not_found' | 'injected' | 'error' | 'skipped';

export interface BatchCandidateRow {
  app: MacApp;
  matchStatus: BatchItemStatus;
  matchedHit: MacosiconHit | null;
  customIconDataUrl?: string;
  errorMessage?: string;
  isSkipped: boolean;
}
