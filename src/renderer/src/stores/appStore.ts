import { atom, computed } from 'nanostores';
import type { MacApp, AppFilterType, ExplorerLayoutMode, ExplorerSortOption, BatchProgress } from '@/types/app';
import { fetchAppsApi } from '@/api/appsApi';
import { fuzzySearchEngine } from '@/services/fuzzySearch';

// Atoms
export const $apps = atom<MacApp[]>([]);
export const $selectedAppPaths = atom<Set<string>>(new Set());
export const $appFilter = atom<AppFilterType>('all');
export const $appSearch = atom<string>('');
export const $explorerLayout = atom<ExplorerLayoutMode>('grid');
export const $explorerSort = atom<ExplorerSortOption>('name-asc');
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
    let result = apps;
    const query = search.trim();
    if (query) {
      result = fuzzySearchEngine.search(query);
    }

    return result.filter((app) => {
      switch (filter) {
        case 'custom':
          return app.has_custom_icon === true;
        case 'native':
          return app.has_custom_icon === false;
        case 'running':
          return Boolean(app.is_running);
        case 'system':
          return app.path.startsWith('/System/') || app.category?.toLowerCase() === 'system';
        case 'all':
        default:
          return true;
      }
    });
  }
);

export const $selectedCount = computed([$selectedAppPaths], (paths) => paths.size);

// Actions
export function setApps(newApps: MacApp[]): void {
  $apps.set(newApps);
  fuzzySearchEngine.indexApps(newApps);
}

export function setSelectedAppPaths(paths: Set<string>): void {
  $selectedAppPaths.set(paths);
}

export async function loadApps(): Promise<MacApp[]> {
  $isLoadingApps.set(true);
  $appsError.set(null);
  try {
    const apps = await fetchAppsApi();
    setApps(apps);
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

export function setExplorerLayout(layout: ExplorerLayoutMode): void {
  $explorerLayout.set(layout);
}

export function setExplorerSort(sort: ExplorerSortOption): void {
  $explorerSort.set(sort);
}

export function selectSingleApp(path: string): void {
  const current = $selectedAppPaths.get();
  if (current.size === 1 && current.has(path)) {
    $selectedAppPaths.set(new Set());
  } else {
    $selectedAppPaths.set(new Set([path]));
  }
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

export function selectAppRange(fromIndex: number, toIndex: number): void {
  const filtered = $filteredApps.get();
  const start = Math.min(fromIndex, toIndex);
  const end = Math.max(fromIndex, toIndex);
  const current = new Set($selectedAppPaths.get());

  for (let i = start; i <= end; i++) {
    const app = filtered[i];
    if (app) {
      current.add(app.path);
    }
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

export function updateAppIconState(appPath: string, hasCustomIcon: boolean): void {
  const now = Date.now();
  const currentApps = $apps.get();
  const updated = currentApps.map((app) => {
    if (app.path === appPath || app.app_path === appPath) {
      return {
        ...app,
        has_custom_icon: hasCustomIcon,
        updatedAt: now,
      };
    }
    return app;
  });
  setApps(updated);
}
