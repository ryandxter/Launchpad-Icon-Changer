import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { MacosiconsGallery } from '@/components/Gallery/MacosiconsGallery';
import { BaseComponent } from '@/components/Common/BaseComponent';
import { $activeView, $activeModal, $previewIcon, setActiveView, closeModal } from '@/stores/uiStore';
import { $apps, $selectedAppPaths, setApps, setSelectedAppPaths } from '@/stores/appStore';
import { InjectionService } from '@/services/injectionService';
import { LruCacheService } from '@/services/lruCacheService';

describe('MacosiconsGallery Component (CLOD-01, D-01, D-02)', () => {
  let gallery: MacosiconsGallery;
  let element: HTMLElement;

  beforeEach(() => {
    document.body.innerHTML = '';
    closeModal();
    setActiveView('gallery');
    $previewIcon.set(null);
    LruCacheService.resetInstance();
    setApps([
      {
        name: 'Visual Studio Code',
        path: '/Applications/Visual Studio Code.app',
        bundle_id: 'com.microsoft.VSCode',
        has_custom_icon: false,
        is_running: false,
      },
      {
        name: 'Figma',
        path: '/Applications/Figma.app',
        bundle_id: 'com.figma.Desktop',
        has_custom_icon: false,
        is_running: false,
      },
    ]);
    setSelectedAppPaths(new Set());

    gallery = new MacosiconsGallery();
    element = gallery.render();
    document.body.appendChild(element);
  });

  afterEach(() => {
    gallery.destroy();
    document.body.innerHTML = '';
    vi.restoreAllMocks();
  });

  it('should inherit from BaseComponent', () => {
    expect(gallery).toBeInstanceOf(BaseComponent);
  });

  it('should render search header, 3 discovery tabs, search input, category chips, and results grid', () => {
    expect(element.id).toBe('macosicons-gallery-section');
    expect(element.querySelector('#macosicons-search-input')).not.toBeNull();
    expect(element.querySelector('#gallery-results-grid')).not.toBeNull();
    expect(element.querySelectorAll('[data-gallery-tab]').length).toBe(3);
    expect(element.querySelectorAll('[data-category-chip]').length).toBeGreaterThanOrEqual(8);
  });

  it('should switch between All Icons, Popular, and Recent discovery tabs', async () => {
    const popularTab = element.querySelector('[data-gallery-tab="popular"]') as HTMLButtonElement;
    expect(popularTab).not.toBeNull();

    popularTab.click();
    await new Promise((r) => setTimeout(r, 50));
    expect(popularTab.classList.contains('bg-primary')).toBe(true);

    const recentTab = element.querySelector('[data-gallery-tab="recent"]') as HTMLButtonElement;
    expect(recentTab).not.toBeNull();
    recentTab.click();
    await new Promise((r) => setTimeout(r, 50));
    expect(recentTab.classList.contains('bg-primary')).toBe(true);
  });

  it('should perform cloud search on query input and render gallery cards', async () => {
    await gallery.searchCloud('Figma');

    const grid = element.querySelector('#gallery-results-grid');
    const cards = grid?.querySelectorAll('.gallery-card');
    expect(cards?.length).toBeGreaterThan(0);

    const firstCard = cards?.[0];
    expect(firstCard?.querySelector('img')).not.toBeNull();
    expect(firstCard?.textContent).toContain('by ');
    expect(firstCard?.textContent).toContain('dl');
  });

  it('should filter items when category chip is clicked', async () => {
    const devChip = element.querySelector('[data-category-chip="Developer"]') as HTMLButtonElement;
    expect(devChip).not.toBeNull();

    devChip.click();
    await new Promise((r) => setTimeout(r, 100));

    expect(devChip.classList.contains('bg-primary-container')).toBe(true);
    const searchInput = element.querySelector('#macosicons-search-input') as HTMLInputElement;
    expect(searchInput.value).toBe('Developer');
  });

  it('should cache thumbnails in LruCacheService when rendering results', async () => {
    const lru = LruCacheService.getInstance();
    await gallery.searchCloud('VS Code');

    expect(lru.getStats().itemCount).toBeGreaterThan(0);
  });

  it('should open multi-res preview modal when preview/inspect button or card image is clicked', async () => {
    await gallery.searchCloud('Slack');

    const firstCard = element.querySelector('.gallery-card');
    const imgBox = firstCard?.querySelector('div');
    expect(imgBox).not.toBeNull();

    imgBox?.dispatchEvent(new MouseEvent('click', { bubbles: true }));

    expect($activeModal.get()).toBe('icon-preview');
    expect($previewIcon.get()).not.toBeNull();
  });

  it('should inject directly if target app is selected in appStore', async () => {
    const injectSpy = vi.spyOn(InjectionService, 'injectIcon').mockResolvedValue({ success: true });
    setSelectedAppPaths(new Set(['/Applications/Visual Studio Code.app']));

    await gallery.searchCloud('VS Code');

    const injectBtn = element.querySelector('.btn-gallery-inject') as HTMLButtonElement;
    expect(injectBtn).not.toBeNull();

    injectBtn.click();

    expect(injectSpy).toHaveBeenCalled();
  });

  it('should show app picker modal if no app is pre-selected upon inject click', async () => {
    setSelectedAppPaths(new Set());
    await gallery.searchCloud('Xcode');

    const injectBtn = element.querySelector('.btn-gallery-inject') as HTMLButtonElement;
    injectBtn?.click();

    const pickerModal = document.body.querySelector('.app-list-container');
    expect(pickerModal).not.toBeNull();
    expect(pickerModal?.textContent).toContain('Visual Studio Code');
  });

  it('should clean up on destroy', () => {
    gallery.destroy();
    expect(document.body.contains(element)).toBe(false);
  });
});
