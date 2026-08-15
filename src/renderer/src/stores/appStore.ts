import { atom, computed } from 'nanostores';
import type { MacApp, AppFilterType, BatchProgress } from '@/types/app';
import { fetchAppsApi } from '@/api/appsApi';

// Atoms
export const $apps = atom<MacApp[]>([]);
export const $selectedAppPaths = atom<Set<string>>(new Set());
export const $appFilter = atom<AppFilterType>('all');
export const $appSearch = atom<string>('');
export const $isLoadingApps = atom<boolean>(false);
export const $appsError = atom<string | null>(null);

export const $batchProgress = atom<BatchProgress>({
  total: 0,
  current: 0,
  successCount: 0,
  failedCount: 0,
  currentAppName: '',
  isProcessing: false,
});

// Computeds
export const $filteredApps = computed(
  [$apps, $appFilter, $appSearch],
  (apps, filter, search) => {
    const query = search.trim().toLowerCase();

    return apps.filter((app) => {
      // Filter by type
      if (filter === 'custom' && !app.has_custom_icon) return false;
      if (filter === 'native' && app.has_custom_icon) return false;
      if (filter === 'running' && !app.is_running) return false;

      // Filter by search query
      if (!query) return true;
      const matchName = (app.name || '').toLowerCase().includes(query);
      const matchBundle = app.bundle_id ? app.bundle_id.toLowerCase().includes(query) : false;
      const matchCategory = app.category ? app.category.toLowerCase().includes(query) : false;

      return matchName || matchBundle || matchCategory;
    });
  }
);

export const $selectedCount = computed([$selectedAppPaths], (paths) => paths.size);

// Actions
export function setApps(newApps: MacApp[]): void {
  $apps.set(newApps);
}

export async function loadApps(): Promise<MacApp[]> {
  $isLoadingApps.set(true);
  $appsError.set(null);
  try {
    const apps = await fetchAppsApi();
    $apps.set(apps);
    return apps;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to fetch application list';
    $appsError.set(msg);
    return [];
  } finally {
    $isLoadingApps.set(false);
  }
}

export function setAppFilter(filter: AppFilterType): void {
  $appFilter.set(filter);
}

export function setAppSearch(query: string): void {
  $appSearch.set(query);
}

export function toggleAppSelection(path: string): void {
  const current = new Set($selectedAppPaths.get());
  if (current.has(path)) {
    current.delete(path);
  } else {
    current.add(path);
  }
  $selectedAppPaths.set(current);
}

export function selectAllFiltered(): void {
  const filtered = $filteredApps.get();
  const current = new Set($selectedAppPaths.get());
  for (const app of filtered) {
    current.add(app.path);
  }
  $selectedAppPaths.set(current);
}

export function deselectAll(): void {
  $selectedAppPaths.set(new Set());
}

export function updateBatchProgress(progress: Partial<BatchProgress>): void {
  $batchProgress.set({
    ...$batchProgress.get(),
    ...progress,
  });
}
