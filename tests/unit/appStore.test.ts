import { describe, it, expect, beforeEach } from 'vitest';
import {
  $apps,
  $filteredApps,
  $selectedAppPaths,
  $selectedCount,
  $explorerLayout,
  setApps,
  setAppFilter,
  setAppSearch,
  setExplorerLayout,
  selectSingleApp,
  toggleAppSelection,
  selectAppRange,
  selectAllFiltered,
  deselectAll,
  updateAppIconState,
} from '@/stores/appStore';
import type { MacApp } from '@/types/app';

const mockApps: MacApp[] = [
  {
    name: 'Visual Studio Code',
    bundle_id: 'com.microsoft.VSCode',
    path: '/Applications/Visual Studio Code.app',
    has_custom_icon: true,
    is_running: true,
    category: 'Development',
  },
  {
    name: 'Safari',
    bundle_id: 'com.apple.Safari',
    path: '/Applications/Safari.app',
    has_custom_icon: false,
    is_running: false,
    category: 'Productivity',
  },
  {
    name: 'Spotify',
    bundle_id: 'com.spotify.client',
    path: '/Applications/Spotify.app',
    has_custom_icon: true,
    is_running: false,
    category: 'Media',
  },
  {
    name: 'Terminal',
    bundle_id: 'com.apple.Terminal',
    path: '/System/Applications/Utilities/Terminal.app',
    has_custom_icon: false,
    is_running: false,
    category: 'Utilities',
  },
];

describe('appStore', () => {
  beforeEach(() => {
    setApps(mockApps);
    setAppFilter('all');
    setAppSearch('');
    setExplorerLayout('grid');
    deselectAll();
  });

  it('should initialize with all apps', () => {
    expect($apps.get()).toHaveLength(4);
    expect($filteredApps.get()).toHaveLength(4);
  });

  it('should filter apps by search query', () => {
    setAppSearch('safari');
    expect($filteredApps.get()).toHaveLength(1);
    expect($filteredApps.get()[0]?.name).toBe('Safari');

    setAppSearch('com.microsoft');
    expect($filteredApps.get()).toHaveLength(1);
    expect($filteredApps.get()[0]?.name).toBe('Visual Studio Code');
  });

  it('should filter apps by custom and native status', () => {
    setAppFilter('custom');
    expect($filteredApps.get()).toHaveLength(2);

    setAppFilter('native');
    expect($filteredApps.get()).toHaveLength(2);
    expect($filteredApps.get().map((a) => a.name)).toEqual(['Safari', 'Terminal']);
  });

  it('should filter apps by running status', () => {
    setAppFilter('running');
    expect($filteredApps.get()).toHaveLength(1);
    expect($filteredApps.get()[0]?.name).toBe('Visual Studio Code');
  });

  it('should filter apps by system category and path', () => {
    setAppFilter('system');
    expect($filteredApps.get()).toHaveLength(1);
    expect($filteredApps.get()[0]?.name).toBe('Terminal');
  });

  it('should update layout mode in $explorerLayout', () => {
    expect($explorerLayout.get()).toBe('grid');
    setExplorerLayout('list');
    expect($explorerLayout.get()).toBe('list');
    setExplorerLayout('grid');
    expect($explorerLayout.get()).toBe('grid');
  });

  it('should handle selectSingleApp toggling', () => {
    selectSingleApp('/Applications/Safari.app');
    expect($selectedCount.get()).toBe(1);
    expect($selectedAppPaths.get().has('/Applications/Safari.app')).toBe(true);

    // Clicking the same single item again deselects it
    selectSingleApp('/Applications/Safari.app');
    expect($selectedCount.get()).toBe(0);

    // Selecting a different app replaces selection
    selectSingleApp('/Applications/Safari.app');
    selectSingleApp('/Applications/Spotify.app');
    expect($selectedCount.get()).toBe(1);
    expect($selectedAppPaths.get().has('/Applications/Spotify.app')).toBe(true);
    expect($selectedAppPaths.get().has('/Applications/Safari.app')).toBe(false);
  });

  it('should toggle selection and compute selected count', () => {
    toggleAppSelection('/Applications/Safari.app');
    expect($selectedCount.get()).toBe(1);
    expect($selectedAppPaths.get().has('/Applications/Safari.app')).toBe(true);

    toggleAppSelection('/Applications/Safari.app');
    expect($selectedCount.get()).toBe(0);
  });

  it('should select range of apps in filtered list', () => {
    // Indexes 0 (VSCode) to 2 (Spotify)
    selectAppRange(0, 2);
    expect($selectedCount.get()).toBe(3);
    expect($selectedAppPaths.get().has('/Applications/Visual Studio Code.app')).toBe(true);
    expect($selectedAppPaths.get().has('/Applications/Safari.app')).toBe(true);
    expect($selectedAppPaths.get().has('/Applications/Spotify.app')).toBe(true);
  });

  it('should select all filtered apps and deselect all', () => {
    setAppFilter('custom');
    selectAllFiltered();
    expect($selectedCount.get()).toBe(2);

    deselectAll();
    expect($selectedCount.get()).toBe(0);
  });

  it('should update app custom icon status and timestamp with updateAppIconState', () => {
    const before = Date.now();
    updateAppIconState('/Applications/Safari.app', true);
    const updatedSafari = $apps.get().find((a) => a.path === '/Applications/Safari.app');
    expect(updatedSafari?.has_custom_icon).toBe(true);
    expect(updatedSafari?.updatedAt).toBeGreaterThanOrEqual(before);

    updateAppIconState('/Applications/Safari.app', false);
    const restoredSafari = $apps.get().find((a) => a.path === '/Applications/Safari.app');
    expect(restoredSafari?.has_custom_icon).toBe(false);
    expect(restoredSafari?.updatedAt).toBeGreaterThanOrEqual(before);
  });
});
