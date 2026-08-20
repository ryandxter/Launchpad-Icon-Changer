import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { AppContainer } from '@/components/Shell/AppContainer';
import {
  $activeView,
  $isSidebarCollapsed,
  $isInspectorCollapsed,
  $activeModal,
  setActiveView,
  setSidebarCollapsed,
  setInspectorCollapsed,
  openModal,
} from '@/stores/uiStore';
import * as injectApi from '@/api/injectApi';

describe('Global Keyboard Shortcuts Engine', () => {
  let appContainer: AppContainer;

  beforeEach(() => {
    document.body.innerHTML = '';
    setActiveView('explorer');
    setSidebarCollapsed(false);
    setInspectorCollapsed(false);
    $activeModal.set(null);

    appContainer = new AppContainer();
    appContainer.initGlobalShortcuts();
  });

  afterEach(() => {
    appContainer.destroy();
  });

  it('should switch views on ⌘1, ⌘2, and ⌘3', () => {
    // ⌘2 -> Batch Workbench
    window.dispatchEvent(new KeyboardEvent('keydown', { key: '2', metaKey: true, bubbles: true }));
    expect($activeView.get()).toBe('batch');

    // ⌘3 -> Gallery
    window.dispatchEvent(new KeyboardEvent('keydown', { key: '3', metaKey: true, bubbles: true }));
    expect($activeView.get()).toBe('gallery');

    // ⌘1 -> Explorer
    window.dispatchEvent(new KeyboardEvent('keydown', { key: '1', metaKey: true, bubbles: true }));
    expect($activeView.get()).toBe('explorer');
  });

  it('should open doctor modal on ⌘D', () => {
    expect($activeModal.get()).toBeNull();
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'd', metaKey: true, bubbles: true }));
    expect($activeModal.get()).toBe('system-doctor');
  });

  it('should open shortcuts help modal on ⌘/', () => {
    expect($activeModal.get()).toBeNull();
    window.dispatchEvent(new KeyboardEvent('keydown', { key: '/', metaKey: true, bubbles: true }));
    expect($activeModal.get()).toBe('shortcuts');
  });

  it('should toggle sidebar on ⌘S', () => {
    expect($isSidebarCollapsed.get()).toBe(false);

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 's', metaKey: true, bubbles: true }));
    expect($isSidebarCollapsed.get()).toBe(true);

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 's', metaKey: true, bubbles: true }));
    expect($isSidebarCollapsed.get()).toBe(false);
  });

  it('should toggle right inspector on ⌘I', () => {
    expect($isInspectorCollapsed.get()).toBe(false);

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'i', metaKey: true, bubbles: true }));
    expect($isInspectorCollapsed.get()).toBe(true);

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'i', metaKey: true, bubbles: true }));
    expect($isInspectorCollapsed.get()).toBe(false);
  });

  it('should focus search input on ⌘K and ⌘F', () => {
    const input = document.createElement('input');
    input.id = 'app-search-input';
    document.body.appendChild(input);

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', metaKey: true, bubbles: true }));
    expect(document.activeElement).toBe(input);

    input.blur();
    expect(document.activeElement).not.toBe(input);

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'f', metaKey: true, bubbles: true }));
    expect(document.activeElement).toBe(input);
  });

  it('should dismiss modal on Escape', () => {
    openModal('system-doctor');
    expect($activeModal.get()).toBe('system-doctor');

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect($activeModal.get()).toBeNull();
  });

  it('should refresh Dock on ⌥⌘R', async () => {
    const refreshSpy = vi.spyOn(injectApi, 'refreshDockApi').mockResolvedValue({
      success: true,
      message: 'Dock refreshed',
    });

    window.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'r', metaKey: true, altKey: true, bubbles: true })
    );

    expect(refreshSpy).toHaveBeenCalled();
  });

  it('should clean up listeners when destroyed', () => {
    appContainer.destroy();

    window.dispatchEvent(new KeyboardEvent('keydown', { key: '2', metaKey: true, bubbles: true }));
    expect($activeView.get()).toBe('explorer'); // unchanged
  });
});
