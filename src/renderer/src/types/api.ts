/**
 * REST API response and payload contracts.
 */

export interface ApiResponse<T = unknown> {
  success?: boolean;
  error?: string;
  message?: string;
  data?: T;
  removed_count?: number;
  removedCount?: number;
  deleted_count?: number;
  deletedCount?: number;
  corrupt_icon_count?: number;
  corruptIconCount?: number;
  healed_count?: number;
  healedCount?: number;
  cleaned_tables?: string[];
  cleanedTables?: string[];
}

export interface HealthStatus {
  status: 'ok' | 'degraded' | 'offline';
  port: number;
  appsCount?: number;
  timestamp: number;
}

export interface InjectPayload {
  app_path: string;
  app_name: string;
  icon_b64?: string;
  icon_path?: string;
  icon_url?: string;
  auto_fetch?: boolean;
  refresh?: boolean;
  apps?: Array<{
    app_path: string;
    app_name: string;
    icon_b64?: string;
    icon_path?: string;
    icon_url?: string;
  }>;
}

export interface RestorePayload {
  app_path: string;
  refresh?: boolean;
}

export interface CleanLaunchpadPayload {
  target?: string;
  orphaned_only?: boolean;
  orphanedOnly?: boolean;
  refresh?: boolean;
  rebuild?: boolean;
  backup?: boolean;
  apps?: Array<{ name: string; bundle_id?: string; path?: string }>;
}
