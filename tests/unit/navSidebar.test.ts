import { describe, it, expect, beforeEach } from 'vitest';
import { NavSidebar } from '@/components/Sidebar/NavSidebar';
import {
  $activeView,
  $isSidebarCollapsed,
  $activeModal,
  setActiveView,
  setSidebarCollapsed,
  closeModal,
} from '@/stores/uiStore';
import {
  $apps,
  $appFilter,
  $selectedAppPaths,
  $selectedCount,
  setApps,
  setAppFilter,
  deselectAll,
} from '@/stores/appStore';
import type { MacApp } from '@/types/app';

describe('NavSidebar Component', () => {
  let navSidebar: NavSidebar;
  let element: HTMLElement;

  const mockApps: MacApp[] = [
    {
      app_path: '/Applications/Safari.app',
      name: 'Safari',
      bundle_id: 'com.apple.Safari',
      version: '17.0',
      icon_url: '/icons/safari.png',
      has_custom_icon: false,
      is_running: true,
      last_modified: '2026-01-01',
    },
    {
      app_path: '/Applications/Figma.app',
      name: 'Figma',
      bundle_id: 'com.figma.Desktop',
      version: '116.0',
      icon_url: '/icons/figma.png',
      has_custom_icon: true,
      is_running: false,
      last_modified: '2026-01-01',
    },
  ];

  beforeEach(() => {
    document.body.innerHTML = '';
    setActiveView('explorer');
    setSidebarCollapsed(false);
    closeModal();
    setApps([]);
    setAppFilter('all');
    deselectAll();

    navSidebar = new NavSidebar();
    element = navSidebar.render();
    document.body.appendChild(element);
  });

  it('should render 4 categorized navigation sections and bottom collapse button', () => {
    const headers = element.querySelectorAll('.sidebar-section-header');
    expect(headers.length).toBe(4);
    const headerTexts = Array.from(headers).map((h) => h.textContent?.trim());
    expect(headerTexts).toEqual(['LIBRARY', 'STUDIO & CREATION', 'CLOUD & AI', 'SYSTEM']);

    const collapseBtn = element.querySelector('#btn-sidebar-collapse-footer');
    expect(collapseBtn).not.toBeNull();
  });

  it('should switch views and set app filters on nav item click', () => {
    const allAppsBtn = element.querySelector('#nav-item-all-apps') as HTMLButtonElement;
    const customIconsBtn = element.querySelector('#nav-item-custom-icons') as HTMLButtonElement;
    const runningAppsBtn = element.querySelector('#nav-item-running-apps') as HTMLButtonElement;
    const squircleStudioBtn = element.querySelector('#nav-item-squircle-canvas') as HTMLButtonElement;
    const batchBtn = element.querySelector('#nav-item-batch-workbench') as HTMLButtonElement;
    const cloudBtn = element.querySelector('#nav-item-cloud-gallery') as HTMLButtonElement;

    squircleStudioBtn.click();
    expect($activeView.get()).toBe('studio');

    cloudBtn.click();
    expect($activeView.get()).toBe('gallery');

    batchBtn.click();
    expect($activeView.get()).toBe('batch');

    customIconsBtn.click();
    expect($activeView.get()).toBe('explorer');
    expect($appFilter.get()).toBe('custom');

    runningAppsBtn.click();
    expect($activeView.get()).toBe('explorer');
    expect($appFilter.get()).toBe('running');

    allAppsBtn.click();
    expect($activeView.get()).toBe('explorer');
    expect($appFilter.get()).toBe('all');
  });

  it('should open system drawers/modals on utility item click', () => {
    const aiBtn = element.querySelector('#nav-item-ai-generator') as HTMLButtonElement;
    const doctorBtn = element.querySelector('#nav-item-launchpad-doctor') as HTMLButtonElement;
    const apiBtn = element.querySelector('#nav-item-api-playground') as HTMLButtonElement;

    aiBtn.click();
    expect($activeModal.get()).toBe('ai-drawer');

    doctorBtn.click();
    expect($activeModal.get()).toBe('system-doctor');

    apiBtn.click();
    expect($activeModal.get()).toBe('api-playground');
  });

  it('should handle sidebar collapsed state transitions', () => {
    expect(element.classList.contains('w-[240px]')).toBe(true);

    setSidebarCollapsed(true);
    expect(element.classList.contains('w-[68px]')).toBe(true);
    expect(element.classList.contains('w-[240px]')).toBe(false);

    const labels = element.querySelectorAll('.sidebar-label');
    labels.forEach((label) => {
      expect(label.classList.contains('hidden')).toBe(true);
    });

    setSidebarCollapsed(false);
    expect(element.classList.contains('w-[240px]')).toBe(true);
  });

  it('should reactively update badge counts when apps store updates', () => {
    setApps(mockApps);

    const allAppsBadge = element.querySelector('#nav-item-all-apps .sidebar-badge-text') as HTMLElement;
    const customBadge = element.querySelector('#nav-item-custom-icons .sidebar-badge-text') as HTMLElement;
    const runningBadge = element.querySelector('#nav-item-running-apps .sidebar-badge-text') as HTMLElement;

    expect(allAppsBadge.textContent).toBe('2');
    expect(customBadge.textContent).toBe('1');
    expect(runningBadge.textContent).toBe('1');

    $selectedAppPaths.set(new Set(['/Applications/Safari.app', '/Applications/Figma.app']));
    const batchBadge = element.querySelector('#nav-item-batch-workbench .sidebar-badge-text') as HTMLElement;
    expect(batchBadge.textContent).toBe('2');
  });
});
