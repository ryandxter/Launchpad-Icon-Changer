/**
 * Domain types for macOS applications and icon injection.
 */

export interface MacApp {
  name: string;
  bundle_id: string;
  path: string;
  icon_path?: string;
  has_custom_icon: boolean;
  is_running?: boolean;
  category?: string;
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
