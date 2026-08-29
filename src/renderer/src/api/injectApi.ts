import { request } from './client';
import type { ApiResponse, InjectPayload, RestorePayload } from '@/types/api';

/**
 * Injects a new icon (via Base64, disk path, or macOSIcons URL) into target application(s).
 */
export async function injectIconApi(payload: InjectPayload): Promise<ApiResponse> {
  return request<ApiResponse>('/api/inject', {
    method: 'POST',
    body: JSON.stringify(payload),
    timeoutMs: 60000,
  });
}

/**
 * Executes batch auto-fetch from macosicons.com for a list of applications.
 */
export async function batchAutoFetchApi(
  apps: Array<{ app_path: string; app_name: string }>,
  refresh: boolean = true
): Promise<ApiResponse> {
  return request<ApiResponse>('/api/inject', {
    method: 'POST',
    body: JSON.stringify({
      apps,
      auto_fetch: true,
      refresh,
    }),
    timeoutMs: 60000,
  });
}

/**
 * Restores an application's original factory default icon.
 */
export async function restoreIconApi(appPath: string, refresh: boolean = true): Promise<ApiResponse> {
  const payload: RestorePayload = {
    app_path: appPath,
    refresh,
  };
  return request<ApiResponse>('/api/restore', {
    method: 'POST',
    body: JSON.stringify(payload),
    timeoutMs: 60000,
  });
}

/**
 * Forces an atomic macOS Dock & Finder icon cache refresh.
 */
export async function refreshDockApi(): Promise<ApiResponse> {
  return request<ApiResponse>('/api/refresh-dock', {
    method: 'POST',
    body: JSON.stringify({}),
  });
}
