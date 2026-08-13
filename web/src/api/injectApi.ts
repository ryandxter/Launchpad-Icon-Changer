import { request } from './client';
import type { ApiResponse, InjectPayload, RestorePayload } from '@/types/api';

/**
 * Injects a new icon (via Base64, disk path, or macOSIcons URL) into target application(s).
 */
export async function injectIconApi(payload: InjectPayload): Promise<ApiResponse> {
  return request<ApiResponse>('/api/inject', {
    method: 'POST',
    body: JSON.stringify(payload),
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
