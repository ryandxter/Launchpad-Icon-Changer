import { describe, it, expect, beforeEach, vi } from 'vitest';
import { AppCard } from '@/components/Explorer/AppCard';
import { BaseComponent } from '@/components/Common/BaseComponent';
import { InjectionService } from '@/services/injectionService';
import { $selectedAppPaths, deselectAll, setApps } from '@/stores/appStore';
import { $activeView, setActiveView } from '@/stores/uiStore';
import type { MacApp } from '@/types/app';

const mockAppCustomRunning: MacApp = {
  name: 'Visual Studio Code',
  bundle_id: 'com.microsoft.VSCode',
  path: '/Applications/Visual Studio Code.app',
  has_custom_icon: true,
  is_running: true,
  category: 'Development',
};

const mockAppNativeSystem: MacApp = {
  name: 'Terminal',
  bundle_id: 'com.apple.Terminal',
  path: '/System/Applications/Utilities/Terminal.app',
  has_custom_icon: false,
  is_running: false,
  category: 'System',
};

describe('AppCard Component', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    deselectAll();
    setActiveView('explorer');
    setApps([mockAppCustomRunning, mockAppNativeSystem]);

    // Mock electronAPI
    window.electronAPI = {
      platform: 'darwin',
      version: '39.0.0',
      isElectron: true,
      openFileDialog: vi.fn(),
      saveFileDialog: vi.fn(),
      writeImageToClipboard: vi.fn(),
      writeFilesToClipboard: vi.fn(),
      bounceDock: vi.fn(),
      setDockProgress: vi.fn(),
      setDockBadge: vi.fn(),
      getSidecarInfo: vi.fn(),
      showItemInFolder: vi.fn().mockResolvedValue(true),
      getPathForFile: vi.fn(),
    };
  });

  it('should inherit from BaseComponent', () => {
    const card = new AppCard(mockAppCustomRunning, 'grid');
    expect(card).toBeInstanceOf(BaseComponent);
    card.destroy();
  });

  it('should not apply CSS contain: paint layout on card element', () => {
    const card = new AppCard(mockAppCustomRunning, 'grid');
    const el = card.render();
    expect(el.style.contain).not.toContain('paint');
    expect(el.style.contain).not.toContain('layout');
    card.destroy();
  });

  it('should render 80px squircle container and status badges in Grid mode', () => {
    const card = new AppCard(mockAppCustomRunning, 'grid');
    const el = card.render();
    document.body.appendChild(el);

    // 80px squircle container
    const squircle = el.querySelector('.w-20.h-20');
    expect(squircle).not.toBeNull();
    expect(squircle?.classList.contains('rounded-[22.5%]')).toBe(true);

    // Image
    const img = el.querySelector('img');
    expect(img).not.toBeNull();
    expect(img?.alt).toBe('Visual Studio Code');
    expect(img?.getAttribute('loading')).toBe('lazy');

    // Title and Subtitle
    expect(el.querySelector('h4')?.textContent).toBe('Visual Studio Code');
    expect(el.querySelector('p')?.textContent).toBe('com.microsoft.VSCode');

    // Status Badges: Custom + Running
    const textContent = el.textContent || '';
    expect(textContent).toContain('Custom');
    expect(textContent).toContain('Running');

    card.destroy();
  });

  it('should render streamlined 3-button quick action overlay (<=80px) in Grid mode', () => {
    const card = new AppCard(mockAppCustomRunning, 'grid');
    const el = card.render();
    document.body.appendChild(el);

    const squircle = el.querySelector('.w-20.h-20');
    expect(squircle).not.toBeNull();

    const hoverOverlay = squircle?.querySelector('.absolute.inset-0');
    expect(hoverOverlay).not.toBeNull();
    expect(hoverOverlay?.classList.contains('flex-nowrap')).toBe(true);
    expect(hoverOverlay?.classList.contains('shrink-0')).toBe(true);

    const buttons = hoverOverlay?.querySelectorAll('button') || [];
    expect(buttons.length).toBe(3);

    // All buttons should have w-6 h-6 (24px)
    buttons.forEach((btn) => {
      expect(btn.classList.contains('w-6')).toBe(true);
      expect(btn.classList.contains('h-6')).toBe(true);
    });

    const searchBtn = hoverOverlay?.querySelector('button[title="Search macOSIcons"]');
    const restoreBtn = hoverOverlay?.querySelector('button[title="Restore Factory Icon"]');
    const finderBtn = hoverOverlay?.querySelector('button[title="Reveal in Finder"]');

    expect(searchBtn).not.toBeNull();
    expect(restoreBtn).not.toBeNull();
    expect(finderBtn).not.toBeNull();
    expect(restoreBtn?.classList.contains('hidden')).toBe(false);

    card.destroy();
  });

  it('should hide Restore Factory Icon button when app has native icon', () => {
    const card = new AppCard(mockAppNativeSystem, 'grid');
    const el = card.render();
    document.body.appendChild(el);

    const restoreBtn = el.querySelector('button[title="Restore Factory Icon"]');
    expect(restoreBtn).not.toBeNull();
    expect(restoreBtn?.classList.contains('hidden')).toBe(true);

    card.destroy();
  });

  it('should render System and Native badges for system application', () => {
    const card = new AppCard(mockAppNativeSystem, 'grid');
    const el = card.render();
    document.body.appendChild(el);

    const textContent = el.textContent || '';
    expect(textContent).toContain('Native');
    expect(textContent).toContain('System');
    expect(textContent).not.toContain('Running');

    card.destroy();
  });

  it('should render 48px squircle and checkbox in List mode', () => {
    const card = new AppCard(mockAppCustomRunning, 'list');
    const el = card.render();
    document.body.appendChild(el);

    // 48px squircle container
    const squircle = el.querySelector('.w-12.h-12');
    expect(squircle).not.toBeNull();

    // Checkbox
    const checkbox = el.querySelector('input[type="checkbox"]') as HTMLInputElement;
    expect(checkbox).not.toBeNull();
    expect(checkbox.checked).toBe(false);

    card.destroy();
  });

  it('should trigger Finder reveal when clicking Reveal in Finder quick action', () => {
    const card = new AppCard(mockAppCustomRunning, 'grid');
    const el = card.render();
    document.body.appendChild(el);

    const finderBtn = el.querySelector('button[title="Reveal in Finder"]') as HTMLButtonElement;
    expect(finderBtn).not.toBeNull();

    finderBtn.click();
    expect(window.electronAPI?.showItemInFolder).toHaveBeenCalledWith(mockAppCustomRunning.path);

    card.destroy();
  });

  it('should switch to Cloud Gallery view when clicking Search macOSIcons quick action', () => {
    const card = new AppCard(mockAppCustomRunning, 'grid');
    const el = card.render();
    document.body.appendChild(el);

    const cloudBtn = el.querySelector('button[title="Search macOSIcons"]') as HTMLButtonElement;
    expect(cloudBtn).not.toBeNull();

    cloudBtn.click();
    expect($activeView.get()).toBe('gallery');
    expect($selectedAppPaths.get().has(mockAppCustomRunning.path)).toBe(true);

    card.destroy();
  });

  it('should trigger restoreIcon when clicking Restore Factory Icon quick action', async () => {
    const restoreSpy = vi.spyOn(InjectionService, 'restoreIcon').mockResolvedValue({ success: true });

    const card = new AppCard(mockAppCustomRunning, 'grid');
    const el = card.render();
    document.body.appendChild(el);

    const restoreBtn = el.querySelector('button[title="Restore Factory Icon"]') as HTMLButtonElement;
    expect(restoreBtn).not.toBeNull();

    restoreBtn.click();
    expect(restoreSpy).toHaveBeenCalledWith(mockAppCustomRunning.path, mockAppCustomRunning.name, true);

    card.destroy();
    restoreSpy.mockRestore();
  });

  it('should reactively update visual selection state when $selectedAppPaths changes', () => {
    const card = new AppCard(mockAppCustomRunning, 'grid');
    const el = card.render();
    document.body.appendChild(el);

    expect(el.classList.contains('border-white/40')).toBe(false);

    $selectedAppPaths.set(new Set([mockAppCustomRunning.path]));
    expect(el.classList.contains('border-white/40')).toBe(true);

    $selectedAppPaths.set(new Set());
    expect(el.classList.contains('border-white/40')).toBe(false);

    card.destroy();
  });

  it('should toggle .drop-highlight class on dragenter and dragleave', () => {
    const card = new AppCard(mockAppCustomRunning, 'grid');
    const el = card.render();
    document.body.appendChild(el);

    const dragEnterEvent = new Event('dragenter', { bubbles: true, cancelable: true });
    el.dispatchEvent(dragEnterEvent);
    expect(el.classList.contains('drop-highlight')).toBe(true);

    const dragLeaveEvent = new Event('dragleave', { bubbles: true, cancelable: true });
    el.dispatchEvent(dragLeaveEvent);
    expect(el.classList.contains('drop-highlight')).toBe(false);

    card.destroy();
  });

  it('should select app when an .app bundle is dropped', () => {
    const card = new AppCard(mockAppCustomRunning, 'grid');
    const el = card.render();
    document.body.appendChild(el);

    const dropEvent = new Event('drop', { bubbles: true, cancelable: true }) as any;
    dropEvent.dataTransfer = {
      files: [{ name: 'TestApp.app' }],
    };
    el.dispatchEvent(dropEvent);

    expect($selectedAppPaths.get().has(mockAppCustomRunning.path)).toBe(true);
    card.destroy();
  });

  it('should clean up subscriptions, tooltips, and remove DOM node on destroy()', () => {
    const card = new AppCard(mockAppCustomRunning, 'grid');
    const el = card.render();
    document.body.appendChild(el);

    expect(document.body.contains(el)).toBe(true);
    card.destroy();
    expect(document.body.contains(el)).toBe(false);
  });

  it('should reactively reload <img src> with version timestamp when store updates', () => {
    const card = new AppCard(mockAppCustomRunning, 'grid');
    const el = card.render();
    document.body.appendChild(el);

    const img = el.querySelector('img') as HTMLImageElement;
    expect(img).not.toBeNull();
    const initialSrc = img.src;

    // Trigger update in $apps with fresh updatedAt
    const timestamp = 1700000000000;
    setApps([
      {
        ...mockAppCustomRunning,
        updatedAt: timestamp,
        has_custom_icon: true,
      },
      mockAppNativeSystem,
    ]);

    expect(img.src).toContain(`v=${timestamp}`);
    expect(img.src).not.toBe(initialSrc);

    card.destroy();
  });
});
