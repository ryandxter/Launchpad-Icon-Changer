import { describe, it, expect, beforeEach } from 'vitest';
import { MacShell } from '@/components/Shell/MacShell';
import { $isSidebarCollapsed, setSidebarCollapsed } from '@/stores/uiStore';

describe('MacShell Root Layout Component', () => {
  let shell: MacShell;
  let element: HTMLElement;

  beforeEach(() => {
    document.body.innerHTML = '';
    // Set default wide desktop window size
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 1440,
    });
    setSidebarCollapsed(false);

    shell = new MacShell();
    element = shell.render();
    document.body.appendChild(element);
  });

  it('should assemble the full macOS Sequoia 3-pane desktop layout and modals', () => {
    expect(element.id).toBe('mac-shell-root');
    expect(element.querySelector('#app-header-bar')).not.toBeNull();
    expect(element.querySelector('#mac-shell-viewport')).not.toBeNull();
    expect(element.querySelector('#app-nav-sidebar')).not.toBeNull();
    expect(element.querySelector('#main-viewport-router')).not.toBeNull();
    expect(element.querySelector('#app-right-inspector')).not.toBeNull();

    // Modals
    expect(element.querySelector('#shortcuts-modal-backdrop')).not.toBeNull();
    expect(element.querySelector('#doctor-modal-backdrop')).not.toBeNull();
    expect(element.querySelector('#icon-preview-backdrop')).not.toBeNull();

    expect(shell.getShortcutsModal()).not.toBeNull();
    expect(shell.getDoctorModal()).not.toBeNull();
    expect(shell.getIconPreviewModal()).not.toBeNull();
    expect(shell.getHeaderBar()).not.toBeNull();
    expect(shell.getNavSidebar()).not.toBeNull();
    expect(shell.getRouter()).not.toBeNull();
    expect(shell.getRightInspector()).not.toBeNull();
  });

  it('should auto-collapse sidebar when window width is less than 1100px on resize', () => {
    expect($isSidebarCollapsed.get()).toBe(false);

    // Mock window resize to compact screen width (< 1100px)
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 1024,
    });

    window.dispatchEvent(new Event('resize'));
    expect($isSidebarCollapsed.get()).toBe(true);
  });

  it('should listen to modal open custom events', () => {
    const playgroundBackdrop = element.querySelector('#api-playground-backdrop');
    expect(playgroundBackdrop).not.toBeNull();

    window.dispatchEvent(new CustomEvent('open-api-playground'));
    expect(playgroundBackdrop?.classList.contains('opacity-100')).toBe(true);

    const maintenanceBackdrop = element.querySelector('#maintenance-hub-backdrop');
    expect(maintenanceBackdrop).not.toBeNull();

    window.dispatchEvent(new CustomEvent('open-maintenance-hub'));
    expect(maintenanceBackdrop?.classList.contains('opacity-100')).toBe(true);
  });

  it('should clean up child components and remove container on destroy', () => {
    shell.destroy();
    expect(document.body.contains(element)).toBe(false);
  });
});
