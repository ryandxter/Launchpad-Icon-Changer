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
    is_writable: item.is_writable !== undefined ? Boolean(item.is_writable) : (item.isWritable !== undefined ? Boolean(item.isWritable) : true),
    isWritable: item.isWritable !== undefined ? Boolean(item.isWritable) : (item.is_writable !== undefined ? Boolean(item.is_writable) : true),
    is_root_owned: Boolean(item.is_root_owned || item.isRootOwned),
    isRootOwned: Boolean(item.is_root_owned || item.isRootOwned),
    category: String(item.category || 'Application'),
    icon_path: item.icon_path ? String(item.icon_path) : undefined,
  }));
}

/**
 * Prompts native macOS admin authorization to unlock root-owned application permissions.
 */
export async function elevateAppApi(appPath: string): Promise<{ success: boolean; message?: string; error?: string }> {
  return request<{ success: boolean; message?: string; error?: string }>('/api/apps/elevate', {
    method: 'POST',
    body: JSON.stringify({ app_path: appPath }),
    timeoutMs: 60000,
  });
}

/**
 * Prompts native macOS admin authorization to unlock root-owned application permissions for multiple apps in a single prompt.
 */
export async function elevateBatchAppsApi(appPaths: string[]): Promise<{ success: boolean; message?: string; error?: string }> {
  return request<{ success: boolean; message?: string; error?: string }>('/api/apps/elevate', {
    method: 'POST',
    body: JSON.stringify({ app_paths: appPaths }),
    timeoutMs: 90000,
  });
}

/**
 * Constructs the URL for fetching an application's native icon PNG with auth token and optional cache-busting version.
 */
export function getAppIconUrl(appPath: string, version?: number): string {
  if (!appPath) return '';
  const vParam = version !== undefined ? `&v=${version || Date.now()}` : '';
  return resolveApiUrl(`/api/icon?path=${encodeURIComponent(appPath)}${vParam}`);
}


