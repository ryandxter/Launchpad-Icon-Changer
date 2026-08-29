import { request } from './client';
import type { ApiResponse } from '@/types/api';

/**
 * Diagnostic scan query evaluating Launchpad SQLite tables and icon cache status.
 */
export async function runDoctorScanApi(): Promise<ApiResponse> {
  return request<ApiResponse>('/api/clean-launchpad', {
    method: 'POST',
    body: JSON.stringify({
      orphaned_only: true,
      refresh: false,
    }),
  });
}

/**
 * Deep purges macOS icon caches and restarts Dock & Finder.
 */
export async function purgeIconCacheApi(): Promise<ApiResponse> {
  return request<ApiResponse>('/api/refresh-dock', {
    method: 'POST',
    body: JSON.stringify({}),
  });
}

/**
 * Purges dead bundle IDs and orphaned application records from SQLite.
 */
export async function cleanGhostRecordsApi(bundleId?: string): Promise<ApiResponse> {
  return request<ApiResponse>('/api/clean-launchpad', {
    method: 'POST',
    body: JSON.stringify({
      target: 'all',
      bundle_id: bundleId,
      orphaned_only: true,
      refresh: false,
    }),
  });
}

/**
 * Resets the Launchpad layout to macOS system default grid order.
 */
export async function resetLaunchpadLayoutApi(): Promise<ApiResponse> {
  return request<ApiResponse>('/api/clean-launchpad', {
    method: 'POST',
    body: JSON.stringify({
      target: 'layout',
      rebuild: true,
      refresh: false,
    }),
  });
}

/**
 * Executes deep transactional SQLite clean, ghost reset, and icon cache purge in one atomic pass.
 */
export async function executeFullDoctorRepairApi(): Promise<ApiResponse> {
  return request<ApiResponse>('/api/clean-launchpad', {
    method: 'POST',
    body: JSON.stringify({
      target: 'all',
      rebuild: false,
      refresh: false,
    }),
  });
}

/**
 * Auto-heals 0-byte or corrupted Icon\r custom icon files and broken FinderInfo/ResourceFork extended attributes.
 */
export async function healCorruptIconsApi(appPath?: string): Promise<ApiResponse> {
  return request<ApiResponse>('/api/clean-launchpad', {
    method: 'POST',
    body: JSON.stringify({
      target: 'heal',
      app_path: appPath,
      refresh: true,
    }),
    timeoutMs: 60000,
  });
}
