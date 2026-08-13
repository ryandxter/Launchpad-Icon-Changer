import { describe, it, expect, beforeEach } from 'vitest';
import {
  $apps,
  $filteredApps,
  $selectedAppPaths,
  $selectedCount,
  setApps,
  setAppFilter,
  setAppSearch,
  toggleAppSelection,
  selectAllFiltered,
  deselectAll,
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
];

describe('appStore', () => {
  beforeEach(() => {
    setApps(mockApps);
    setAppFilter('all');
    setAppSearch('');
    deselectAll();
  });

  it('should initialize with all apps', () => {
    expect($apps.get()).toHaveLength(3);
    expect($filteredApps.get()).toHaveLength(3);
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
    expect($filteredApps.get()).toHaveLength(1);
    expect($filteredApps.get()[0]?.name).toBe('Safari');
  });

  it('should filter apps by running status', () => {
    setAppFilter('running');
    expect($filteredApps.get()).toHaveLength(1);
    expect($filteredApps.get()[0]?.name).toBe('Visual Studio Code');
  });

  it('should toggle selection and compute selected count', () => {
    toggleAppSelection('/Applications/Safari.app');
    expect($selectedCount.get()).toBe(1);
    expect($selectedAppPaths.get().has('/Applications/Safari.app')).toBe(true);

    toggleAppSelection('/Applications/Safari.app');
    expect($selectedCount.get()).toBe(0);
  });

  it('should select all filtered apps and deselect all', () => {
    setAppFilter('custom');
    selectAllFiltered();
    expect($selectedCount.get()).toBe(2);

    deselectAll();
    expect($selectedCount.get()).toBe(0);
  });
});
