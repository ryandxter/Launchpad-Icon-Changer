import { describe, it, expect, beforeEach } from 'vitest';
import { HeaderBar } from '@/components/Shell/HeaderBar';
import {
  $activeView,
  $isSidebarCollapsed,
  $isInspectorCollapsed,
  $activeModal,
  $isBackendOnline,
  $backendPort,
  setActiveView,
  setSidebarCollapsed,
  setInspectorCollapsed,
  setBackendStatus,
  closeModal,
} from '@/stores/uiStore';
import { $themeMode, setThemeMode } from '@/stores/themeStore';

describe('HeaderBar Component', () => {
  let headerBar: HeaderBar;
  let element: HTMLElement;

  beforeEach(() => {
    document.body.innerHTML = '';
    setActiveView('explorer');
    setSidebarCollapsed(false);
    setInspectorCollapsed(false);
    closeModal();
    setThemeMode('system');
    setBackendStatus(true, 8999);

    headerBar = new HeaderBar();
    element = headerBar.render();
    document.body.appendChild(element);
  });

  it('should render header with 84px traffic light clearance and drag region classes', () => {
    expect(element.id).toBe('app-header-bar');
    expect(element.classList.contains('traffic-light-clearance')).toBe(true);
    expect(element.classList.contains('app-drag-region')).toBe(true);

    const nonDragSections = element.querySelectorAll('.app-no-drag');
    expect(nonDragSections.length).toBeGreaterThanOrEqual(3);
  });

  it('should reactively update breadcrumb label when active view changes', () => {
    const breadcrumbCurrent = element.querySelector('#header-breadcrumb-current') as HTMLElement;
    expect(breadcrumbCurrent.textContent).toBe('App Explorer');

    setActiveView('gallery');
    expect(breadcrumbCurrent.textContent).toBe('macOSIcons Cloud');

    setActiveView('batch');
    expect(breadcrumbCurrent.textContent).toBe('Batch Workbench');

    setActiveView('explorer');
    expect(breadcrumbCurrent.textContent).toBe('App Explorer');
  });

  it('should open doctor modal when doctor button is clicked', () => {
    const doctorBtn = element.querySelector('#header-doctor-btn') as HTMLButtonElement;
    expect(doctorBtn).not.toBeNull();
    expect($activeModal.get()).toBeNull();

    doctorBtn.click();
    expect($activeModal.get()).toBe('system-doctor');
  });

  it('should toggle sidebar when sidebar toggle button is clicked', () => {
    const sidebarToggleBtn = element.querySelector('#btn-toggle-sidebar') as HTMLButtonElement;
    expect(sidebarToggleBtn).not.toBeNull();
    expect($isSidebarCollapsed.get()).toBe(false);

    sidebarToggleBtn.click();
    expect($isSidebarCollapsed.get()).toBe(true);

    sidebarToggleBtn.click();
    expect($isSidebarCollapsed.get()).toBe(false);
  });

  it('should toggle inspector when inspector toggle button is clicked', () => {
    const inspectorToggleBtn = element.querySelector('#btn-toggle-inspector') as HTMLButtonElement;
    expect(inspectorToggleBtn).not.toBeNull();
    expect($isInspectorCollapsed.get()).toBe(false);

    inspectorToggleBtn.click();
    expect($isInspectorCollapsed.get()).toBe(true);

    inspectorToggleBtn.click();
    expect($isInspectorCollapsed.get()).toBe(false);
  });

  it('should cycle theme modes when theme toggle button is clicked', () => {
    const themeBtn = element.querySelector('#header-theme-toggle') as HTMLButtonElement;
    expect(themeBtn).not.toBeNull();
    expect($themeMode.get()).toBe('system');

    themeBtn.click();
    expect($themeMode.get()).toBe('dark');

    themeBtn.click();
    expect($themeMode.get()).toBe('light');

    themeBtn.click();
    expect($themeMode.get()).toBe('system');
  });

  it('should update backend status badge based on backend health state', () => {
    const statusBadge = element.querySelector('#header-backend-status') as HTMLElement;
    expect(statusBadge.textContent).toContain('Online (8999)');

    setBackendStatus(false);
    expect(statusBadge.textContent).toContain('Offline');

    setBackendStatus(true, 9005);
    expect(statusBadge.textContent).toContain('Online (9005)');
  });

  it('should focus search input when search pill is clicked', () => {
    const searchPill = element.querySelector('#header-search-pill') as HTMLButtonElement;
    expect(searchPill).not.toBeNull();

    const mockInput = document.createElement('input');
    mockInput.id = 'app-search-input';
    document.body.appendChild(mockInput);

    searchPill.click();
    expect(document.activeElement).toBe(mockInput);
  });
});
