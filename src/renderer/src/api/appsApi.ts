import { request, resolveApiUrl } from './client';
import type { MacApp } from '@/types/app';

/**
 * Fetches all scanned applications from the macOS system.
 */
export async function fetchAppsApi(): Promise<MacApp[]> {
  const raw = await request<Array<Record<string, unknown>>>('/api/apps');
  return raw.map((item) => ({
    name: String(item.name || ''),
    bundle_id: String(item.bundle_id || item.bundleId || item.name || ''),
    path: String(item.path || ''),
    has_custom_icon: Boolean(item.has_custom_icon || item.hasCustomIcon),
    is_running: Boolean(item.is_running || item.isRunning),
    category: String(item.category || 'Application'),
    icon_path: item.icon_path ? String(item.icon_path) : undefined,
  }));
}

/**
 * Constructs the URL for fetching an application's native icon PNG with auth token.
 */
export function getAppIconUrl(appPath: string): string {
  if (!appPath) return '';
  return resolveApiUrl(`/api/icon?path=${encodeURIComponent(appPath)}`);
}

