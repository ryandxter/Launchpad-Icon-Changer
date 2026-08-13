import { request } from './client';
import type { MacApp } from '@/types/app';

/**
 * Fetches all scanned applications from the macOS system.
 */
export async function fetchAppsApi(): Promise<MacApp[]> {
  return request<MacApp[]>('/api/apps');
}

/**
 * Constructs the relative URL for fetching an application's native icon PNG.
 */
export function getAppIconUrl(appPath: string): string {
  if (!appPath) return '';
  return `/api/icon?path=${encodeURIComponent(appPath)}`;
}
