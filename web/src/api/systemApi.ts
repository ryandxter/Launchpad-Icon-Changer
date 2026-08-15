import { request } from './client';
import type { ApiResponse, CleanLaunchpadPayload } from '@/types/api';

/**
 * Executes SQLite Launchpad database cleanup to purge ghost and orphaned icon records.
 */
export async function cleanLaunchpadApi(payload: CleanLaunchpadPayload = {}): Promise<ApiResponse> {
  return request<ApiResponse>('/api/clean-launchpad', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

/**
 * Triggers full macOS icon cache database flush and restart.
 */
export async function refreshSystemCacheApi(): Promise<ApiResponse> {
  return request<ApiResponse>('/api/refresh', {
    method: 'POST',
    body: JSON.stringify({}),
  });
}

/**
 * Cleanly terminates the background macOS Icon Studio Python server and tray process.
 */
export async function shutdownServerApi(): Promise<ApiResponse> {
  return request<ApiResponse>('/api/shutdown', {
    method: 'POST',
    body: JSON.stringify({}),
  });
}
