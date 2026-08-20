import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { IconPreviewModal } from '@/components/Modals/IconPreviewModal';
import { BaseComponent } from '@/components/Common/BaseComponent';
import { $activeModal, $previewIcon, openPreviewModal, closeModal, setActiveView, $activeView } from '@/stores/uiStore';
import { $apps, $selectedAppPaths, setApps, setSelectedAppPaths } from '@/stores/appStore';
import { $canvasState } from '@/stores/canvasStore';
import { InjectionService } from '@/services/injectionService';
import type { MacosiconHit } from '@/api/macosiconsApi';

const MOCK_ICON: MacosiconHit = {
  id: 'test_hit_1',
  appName: 'Figma Pro Emerald',
  author: 'DesignStudio',
  downloads: 4500,
  previewUrl: 'data:image/svg+xml;utf8,<svg></svg>',
  icnsUrl: 'https://macosicons.com/download/figma.icns',
  category: 'Creative',
  tags: ['Design', 'Vector'],
  sourceResolution: '1024x1024',
};

describe('IconPreviewModal Component (CLOD-01, D-01)', () => {
  let modal: IconPreviewModal;
  let element: HTMLElement;

  beforeEach(() => {
    document.body.innerHTML = '';
    closeModal();
    $previewIcon.set(null);
    setApps([
      {
        name: 'Figma',
        path: '/Applications/Figma.app',
        bundle_id: 'com.figma.Desktop',
        has_custom_icon: false,
        is_running: false,
      },
    ]);
    setSelectedAppPaths(new Set());

    modal = new IconPreviewModal();
    element = modal.render();
    document.body.appendChild(element);
  });

  afterEach(() => {
    modal.destroy();
    document.body.innerHTML = '';
    vi.restoreAllMocks();
  });

  it('should inherit from BaseComponent', () => {
    expect(modal).toBeInstanceOf(BaseComponent);
  });

  it('should be hidden initially and open reactively when openPreviewModal is called', () => {
    expect(element.classList.contains('opacity-0')).toBe(true);

    openPreviewModal(MOCK_ICON);

    expect($activeModal.get()).toBe('icon-preview');
    expect(element.classList.contains('opacity-100')).toBe(true);
    expect(element.textContent).toContain('Figma Pro Emerald');
    expect(element.textContent).toContain('DesignStudio');
  });

  it('should render Master 1024px canvas and 6 scale ladder tiers (total 7 native tiers)', () => {
    openPreviewModal(MOCK_ICON);

    const master = element.querySelector('#preview-master-1024');
    expect(master).not.toBeNull();

    const ladderTiers = element.querySelectorAll('[data-tier-size]');
    expect(ladderTiers.length).toBe(6); // 512, 256, 128, 64, 32, 16

    const sizes = Array.from(ladderTiers).map((el) => el.getAttribute('data-tier-size'));
    expect(sizes).toEqual(['512', '256', '128', '64', '32', '16']);
  });

  it('should load artwork to Studio Canvas and close modal when Send to Studio is clicked', () => {
    openPreviewModal(MOCK_ICON);

    const studioBtn = element.querySelector('#btn-send-to-studio-canvas') as HTMLButtonElement;
    expect(studioBtn).not.toBeNull();

    studioBtn.click();

    expect($activeView.get()).toBe('studio');
    expect($canvasState.get().solidColor).toBe('#19261c');
    expect($activeModal.get()).toBeNull();
  });

  it('should call InjectionService when 1-Click Apply is clicked with selected app', async () => {
    const injectSpy = vi.spyOn(InjectionService, 'injectIcon').mockResolvedValue({ success: true });
    setSelectedAppPaths(new Set(['/Applications/Figma.app']));

    openPreviewModal(MOCK_ICON);

    const applyBtn = element.querySelector('#btn-apply-preview-icon') as HTMLButtonElement;
    expect(applyBtn).not.toBeNull();

    applyBtn.click();
    await new Promise((r) => setTimeout(r, 50));

    expect(injectSpy).toHaveBeenCalled();
  });

  it('should show app picker modal when 1-Click Apply is clicked without pre-selected app', () => {
    setSelectedAppPaths(new Set());
    openPreviewModal(MOCK_ICON);

    const applyBtn = element.querySelector('#btn-apply-preview-icon') as HTMLButtonElement;
    applyBtn.click();

    const picker = document.body.querySelector('.app-list-container');
    expect(picker).not.toBeNull();
    expect(picker?.textContent).toContain('Figma');
  });

  it('should dismiss modal when close button or backdrop is clicked', () => {
    openPreviewModal(MOCK_ICON);
    expect(element.classList.contains('opacity-100')).toBe(true);

    const closeBtn = element.querySelector('#btn-close-icon-preview') as HTMLButtonElement;
    closeBtn.click();

    expect($activeModal.get()).toBeNull();
    expect(element.classList.contains('opacity-0')).toBe(true);
  });

  it('should clean up on destroy', () => {
    modal.destroy();
    expect(document.body.contains(element)).toBe(false);
  });
});
