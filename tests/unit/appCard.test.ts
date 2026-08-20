import { describe, it, expect, beforeEach, vi } from 'vitest';
import { AppCard } from '@/components/Explorer/AppCard';
import { BaseComponent } from '@/components/Common/BaseComponent';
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

  it('should trigger Finder reveal when clicking folder_open quick action', () => {
    const card = new AppCard(mockAppCustomRunning, 'grid');
    const el = card.render();
    document.body.appendChild(el);

    const finderBtn = el.querySelector('button[title="Reveal in Finder"]') as HTMLButtonElement;
    expect(finderBtn).not.toBeNull();

    finderBtn.click();
    expect(window.electronAPI?.showItemInFolder).toHaveBeenCalledWith(mockAppCustomRunning.path);

    card.destroy();
  });

  it('should switch to Canvas Studio view when clicking Edit in Studio quick action', () => {
    const card = new AppCard(mockAppCustomRunning, 'grid');
    const el = card.render();
    document.body.appendChild(el);

    const studioBtn = el.querySelector('button[title="Edit in Studio"]') as HTMLButtonElement;
    expect(studioBtn).not.toBeNull();

    studioBtn.click();
    expect($activeView.get()).toBe('studio');
    expect($selectedAppPaths.get().has(mockAppCustomRunning.path)).toBe(true);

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

  it('should clean up subscriptions and remove DOM node on destroy()', () => {
    const card = new AppCard(mockAppCustomRunning, 'grid');
    const el = card.render();
    document.body.appendChild(el);

    expect(document.body.contains(el)).toBe(true);
    card.destroy();
    expect(document.body.contains(el)).toBe(false);
  });
});
