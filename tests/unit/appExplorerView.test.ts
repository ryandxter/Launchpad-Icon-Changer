import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { AppExplorerView } from '@/components/Views/AppExplorerView';
import { BaseComponent } from '@/components/Common/BaseComponent';
import {
  $apps,
  $filteredApps,
  $appFilter,
  $appSearch,
  $selectedAppPaths,
  $explorerLayout,
  setApps,
  setAppFilter,
  setAppSearch,
  setExplorerLayout,
  deselectAll,
} from '@/stores/appStore';
import { $activeView, setActiveView } from '@/stores/uiStore';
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
    category: 'System',
  },
];

describe('AppExplorerView Component', () => {
  let explorerView: AppExplorerView;
  let element: HTMLElement;

  beforeEach(() => {
    vi.useFakeTimers();
    document.body.innerHTML = '';
    deselectAll();
    setActiveView('explorer');
    setAppFilter('all');
    setAppSearch('');
    setExplorerLayout('grid');
    setApps(mockApps);

    explorerView = new AppExplorerView();
    element = explorerView.render();
    document.body.appendChild(element);
  });

  afterEach(() => {
    explorerView.destroy();
    vi.useRealTimers();
  });

  it('should inherit from BaseComponent and render Toolbar, Viewport, and FloatingBatchBar', () => {
    expect(explorerView).toBeInstanceOf(BaseComponent);
    expect(element.id).toBe('view-app-explorer');

    const toolbar = element.querySelector('#explorer-toolbar');
    const viewport = element.querySelector('#app-explorer-viewport');
    const batchBar = element.querySelector('#floating-batch-bar');

    expect(toolbar).not.toBeNull();
    expect(viewport).not.toBeNull();
    expect(batchBar).not.toBeNull();
  });

  it('should debounce search input (150ms) and filter applications', () => {
    const input = element.querySelector('#app-search-input') as HTMLInputElement;
    expect(input).not.toBeNull();

    input.value = 'Spotify';
    input.dispatchEvent(new Event('input'));

    // Before 150ms debounce
    expect($appSearch.get()).toBe('');

    // Advance timer past 150ms
    vi.advanceTimersByTime(160);
    expect($appSearch.get()).toBe('Spotify');
    expect($filteredApps.get()).toHaveLength(1);
    expect($filteredApps.get()[0]?.name).toBe('Spotify');

    // Clear button should be visible
    const clearBtn = element.querySelector('#search-clear-btn') as HTMLButtonElement;
    expect(clearBtn.classList.contains('hidden')).toBe(false);

    // Instant clear
    clearBtn.click();
    expect(input.value).toBe('');
    expect($appSearch.get()).toBe('');
    expect($filteredApps.get()).toHaveLength(4);
  });

  it('should switch category filter chips and update active pill styling', () => {
    const customChip = element.querySelector('button[data-filter="custom"]') as HTMLButtonElement;
    expect(customChip).not.toBeNull();

    customChip.click();
    expect($appFilter.get()).toBe('custom');
    expect($filteredApps.get()).toHaveLength(2);
    expect(customChip.classList.contains('bg-white')).toBe(true);

    const systemChip = element.querySelector('button[data-filter="system"]') as HTMLButtonElement;
    systemChip.click();
    expect($appFilter.get()).toBe('system');
    expect($filteredApps.get()).toHaveLength(1);
    expect($filteredApps.get()[0]?.name).toBe('Terminal');
  });

  it('should toggle between Grid and List view layouts', () => {
    const viewportContent = element.querySelector('#app-viewport-content') as HTMLElement;
    expect(viewportContent.className).toContain('grid');

    const btnList = element.querySelector('#btn-layout-list') as HTMLButtonElement;
    btnList.click();
    expect($explorerLayout.get()).toBe('list');
    expect(viewportContent.className).toContain('flex-col');

    const btnGrid = element.querySelector('#btn-layout-grid') as HTMLButtonElement;
    btnGrid.click();
    expect($explorerLayout.get()).toBe('grid');
    expect(viewportContent.className).toContain('grid');
  });

  it('should support Shift+Click range selection across cards', () => {
    const cardEls = element.querySelectorAll('[data-app-path]');
    expect(cardEls).toHaveLength(4);

    // 1. Click first card (index 0: VS Code)
    (cardEls[0] as HTMLElement).dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect($selectedAppPaths.get().size).toBe(1);
    expect($selectedAppPaths.get().has(mockApps[0]!.path)).toBe(true);

    // 2. Shift+Click third card (index 2: Spotify)
    (cardEls[2] as HTMLElement).dispatchEvent(
      new MouseEvent('click', { bubbles: true, shiftKey: true })
    );

    expect($selectedAppPaths.get().size).toBe(3);
    expect($selectedAppPaths.get().has(mockApps[0]!.path)).toBe(true);
    expect($selectedAppPaths.get().has(mockApps[1]!.path)).toBe(true);
    expect($selectedAppPaths.get().has(mockApps[2]!.path)).toBe(true);
  });

  it('should support ⌘+Click / Ctrl+Click multi-selection toggle', () => {
    const cardEls = element.querySelectorAll('[data-app-path]');

    // Click card 0
    (cardEls[0] as HTMLElement).dispatchEvent(new MouseEvent('click', { bubbles: true, metaKey: true }));
    expect($selectedAppPaths.get().size).toBe(1);

    // ⌘+Click card 2
    (cardEls[2] as HTMLElement).dispatchEvent(new MouseEvent('click', { bubbles: true, metaKey: true }));
    expect($selectedAppPaths.get().size).toBe(2);

    // ⌘+Click card 0 again to toggle off
    (cardEls[0] as HTMLElement).dispatchEvent(new MouseEvent('click', { bubbles: true, metaKey: true }));
    expect($selectedAppPaths.get().size).toBe(1);
    expect($selectedAppPaths.get().has(mockApps[2]!.path)).toBe(true);
  });

  it('should render Sleek Glass Empty State when 0 apps match and clear filters on click', () => {
    setAppSearch('NonExistentAppXYZ');
    vi.advanceTimersByTime(160);

    const emptyState = element.querySelector('#explorer-empty-state');
    expect(emptyState).not.toBeNull();
    expect(emptyState?.textContent).toContain('No Applications Found');
    expect(emptyState?.textContent).toContain('NonExistentAppXYZ');

    const btnClearFilters = element.querySelector('#btn-empty-clear-filters') as HTMLButtonElement;
    expect(btnClearFilters).not.toBeNull();

    btnClearFilters.click();
    expect($appSearch.get()).toBe('');
    expect($appFilter.get()).toBe('all');
    expect(element.querySelector('#explorer-empty-state')).toBeNull();
    expect(element.querySelectorAll('[data-app-path]')).toHaveLength(4);
  });

  it('should handle ⌘K, ⌘A, and Escape keyboard shortcuts', () => {
    const input = explorerView.getSearchInput();
    expect(input).not.toBeNull();

    // 1. ⌘K focus shortcut
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', metaKey: true }));
    expect(document.activeElement).toBe(input);

    // 2. ⌘A select all shortcut (when input not focused)
    input?.blur();
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', metaKey: true }));
    expect($selectedAppPaths.get().size).toBe(4);

    // 3. Escape to deselect all
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect($selectedAppPaths.get().size).toBe(0);

    // 4. Escape when search input is focused clears query
    if (input) {
      input.value = 'test query';
      setAppSearch('test query');
      input.focus();
    }
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(input?.value).toBe('');
    expect($appSearch.get()).toBe('');
  });
});
