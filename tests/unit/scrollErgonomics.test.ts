import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { ScrollToTopButton } from '@/components/Common/ScrollToTopButton';
import { AppExplorerView } from '@/components/Views/AppExplorerView';
import { MacosiconsGallery } from '@/components/Gallery/MacosiconsGallery';
import { BatchWorkbenchView } from '@/components/Views/BatchWorkbenchView';
import { DoctorModal } from '@/components/Modals/DoctorModal';
import { IconPreviewModal } from '@/components/Modals/IconPreviewModal';
import { NavSidebar } from '@/components/Sidebar/NavSidebar';
import { RightInspector } from '@/components/Inspector/RightInspector';
import { HeaderBar } from '@/components/Shell/HeaderBar';
import { $apps, $selectedAppPaths } from '@/stores/appStore';

describe('Desktop Accessibility & Native Momentum Scroll Ergonomics', () => {
  describe('ScrollToTopButton Component', () => {
    let container: HTMLDivElement;
    let buttonComponent: ScrollToTopButton;

    beforeEach(() => {
      container = document.createElement('div');
      container.style.height = '300px';
      container.style.overflowY = 'auto';
      document.body.appendChild(container);

      // Create scrollable content
      const inner = document.createElement('div');
      inner.style.height = '2000px';
      container.appendChild(inner);

      buttonComponent = new ScrollToTopButton(container, 400);
      document.body.appendChild(buttonComponent.render());
    });

    afterEach(() => {
      buttonComponent.destroy();
      if (container.parentNode) {
        container.parentNode.removeChild(container);
      }
    });

    it('should initialize hidden with opacity-0 and pointer-events-none', () => {
      const btn = buttonComponent.getButtonElement();
      expect(btn).toBeDefined();
      expect(btn?.classList.contains('opacity-0')).toBe(true);
      expect(btn?.classList.contains('pointer-events-none')).toBe(true);
      expect(btn?.getAttribute('tabindex')).toBe('0');
      expect(btn?.getAttribute('aria-label')).toBe('Scroll to top of view');
    });

    it('should become visible when container scrollTop exceeds threshold', async () => {
      const btn = buttonComponent.getButtonElement();
      expect(btn).toBeDefined();

      container.scrollTop = 500;
      container.dispatchEvent(new Event('scroll'));

      // Wait for requestAnimationFrame
      await new Promise((resolve) => requestAnimationFrame(resolve));

      expect(btn?.classList.contains('opacity-100')).toBe(true);
      expect(btn?.classList.contains('pointer-events-auto')).toBe(true);
      expect(btn?.classList.contains('opacity-0')).toBe(false);
    });

    it('should hide again when scrolled back above threshold', async () => {
      const btn = buttonComponent.getButtonElement();
      expect(btn).toBeDefined();

      container.scrollTop = 600;
      container.dispatchEvent(new Event('scroll'));
      await new Promise((resolve) => requestAnimationFrame(resolve));
      expect(btn?.classList.contains('opacity-100')).toBe(true);

      container.scrollTop = 100;
      container.dispatchEvent(new Event('scroll'));
      await new Promise((resolve) => requestAnimationFrame(resolve));

      expect(btn?.classList.contains('opacity-0')).toBe(true);
      expect(btn?.classList.contains('pointer-events-none')).toBe(true);
    });

    it('should invoke scrollTo on container when clicked', () => {
      const scrollToSpy = vi.spyOn(container, 'scrollTo').mockImplementation(() => {});

      const btn = buttonComponent.getButtonElement();
      btn?.click();

      expect(scrollToSpy).toHaveBeenCalledWith({
        top: 0,
        behavior: expect.stringMatching(/smooth|auto/),
      });

      scrollToSpy.mockRestore();
    });
  });

  describe('Viewport Geometry, Scrollbar Classes & Accessibility Attributes', () => {
    it('AppExplorerView has custom-scrollbar, overscroll-contain, min-h-0, and tabindex="0"', () => {
      const explorer = new AppExplorerView();
      const el = explorer.render();

      const viewport = el.querySelector('#app-explorer-viewport');
      expect(viewport).not.toBeNull();
      expect(viewport?.classList.contains('custom-scrollbar')).toBe(true);
      expect(viewport?.classList.contains('overscroll-contain')).toBe(true);
      expect(viewport?.classList.contains('min-h-0')).toBe(true);
      expect(viewport?.classList.contains('overflow-y-auto')).toBe(true);
      expect(viewport?.getAttribute('tabindex')).toBe('0');
      expect(viewport?.getAttribute('aria-label')).toBe('Application Explorer Catalog');

      explorer.destroy();
    });

    it('MacosiconsGallery has custom-scrollbar, overscroll-contain, min-h-0, and tabindex="0"', () => {
      const gallery = new MacosiconsGallery();
      const el = gallery.render();

      expect(el.id).toBe('macosicons-gallery-section');
      expect(el.classList.contains('custom-scrollbar')).toBe(true);
      expect(el.classList.contains('overscroll-contain')).toBe(true);
      expect(el.classList.contains('min-h-0')).toBe(true);
      expect(el.classList.contains('overflow-y-auto')).toBe(true);
      expect(el.getAttribute('tabindex')).toBe('0');
      expect(el.getAttribute('aria-label')).toBe('macOSIcons Community Cloud Gallery');

      gallery.destroy();
    });

    it('BatchWorkbenchView table container has custom-scrollbar, overscroll-contain, min-h-0, and tabindex="0"', () => {
      // Mock app store state with 1 selected app
      $apps.set([
        {
          name: 'Finder',
          path: '/System/Library/CoreServices/Finder.app',
          bundle_id: 'com.apple.finder',
          category: 'System',
          has_custom_icon: false,
          is_running: true,
          icon_source: 'system',
        },
      ]);
      $selectedAppPaths.set(new Set(['/System/Library/CoreServices/Finder.app']));

      const workbench = new BatchWorkbenchView();
      const el = workbench.render();

      const tableContainer = el.querySelector('#batch-table-container');
      expect(tableContainer).not.toBeNull();
      expect(tableContainer?.classList.contains('custom-scrollbar')).toBe(true);
      expect(tableContainer?.classList.contains('overscroll-contain')).toBe(true);
      expect(tableContainer?.classList.contains('min-h-0')).toBe(true);
      expect(tableContainer?.classList.contains('overflow-y-auto')).toBe(true);
      expect(tableContainer?.getAttribute('tabindex')).toBe('0');
      expect(tableContainer?.getAttribute('aria-label')).toBe('Batch Applications Queue');

      workbench.destroy();
      $selectedAppPaths.set(new Set());
    });

    it('DoctorModal card has custom-scrollbar, overscroll-contain, min-h-0, and tabindex="0"', () => {
      const modal = new DoctorModal();
      const el = modal.render();

      const card = el.querySelector('#doctor-modal-card');
      expect(card).not.toBeNull();
      expect(card?.classList.contains('custom-scrollbar')).toBe(true);
      expect(card?.classList.contains('overscroll-contain')).toBe(true);
      expect(card?.classList.contains('min-h-0')).toBe(true);
      expect(card?.classList.contains('overflow-y-auto')).toBe(true);
      expect(card?.getAttribute('tabindex')).toBe('0');

      const anomalyList = el.querySelector('#doctor-anomaly-list');
      expect(anomalyList?.classList.contains('custom-scrollbar')).toBe(true);
      expect(anomalyList?.classList.contains('overscroll-contain')).toBe(true);
      expect(anomalyList?.classList.contains('min-h-0')).toBe(true);

      modal.destroy();
    });

    it('IconPreviewModal card has custom-scrollbar, overscroll-contain, min-h-0, and tabindex="0"', () => {
      const modal = new IconPreviewModal();
      const el = modal.render();

      const card = el.querySelector('#icon-preview-modal-card');
      expect(card).not.toBeNull();
      expect(card?.classList.contains('custom-scrollbar')).toBe(true);
      expect(card?.classList.contains('overscroll-contain')).toBe(true);
      expect(card?.classList.contains('min-h-0')).toBe(true);
      expect(card?.classList.contains('overflow-y-auto')).toBe(true);
      expect(card?.getAttribute('tabindex')).toBe('0');

      modal.destroy();
    });

    it('NavSidebar and RightInspector aside panels have custom-scrollbar, overscroll-contain, and min-h-0', () => {
      const sidebar = new NavSidebar();
      const sidebarEl = sidebar.render();
      expect(sidebarEl.classList.contains('custom-scrollbar')).toBe(true);
      expect(sidebarEl.classList.contains('overscroll-contain')).toBe(true);
      expect(sidebarEl.classList.contains('min-h-0')).toBe(true);

      const inspector = new RightInspector();
      const inspectorEl = inspector.render();
      expect(inspectorEl.classList.contains('custom-scrollbar')).toBe(true);
      expect(inspectorEl.classList.contains('overscroll-contain')).toBe(true);
      expect(inspectorEl.classList.contains('min-h-0')).toBe(true);

      sidebar.destroy();
      inspector.destroy();
    });
  });

  describe('Window Drag Region Isolation', () => {
    it('HeaderBar root has app-drag-region and interactive control sections have app-no-drag', () => {
      const header = new HeaderBar();
      const el = header.render();

      expect(el.classList.contains('app-drag-region')).toBe(true);

      // Check left, center, right sections have app-no-drag
      const noDragSections = el.querySelectorAll('.app-no-drag');
      expect(noDragSections.length).toBeGreaterThanOrEqual(3);

      const toggleSidebarBtn = el.querySelector('#btn-toggle-sidebar');
      const searchPill = el.querySelector('#header-search-pill');
      const themeToggle = el.querySelector('#header-theme-toggle');
      const refreshDockBtn = el.querySelector('#header-refresh-dock');
      const toggleInspectorBtn = el.querySelector('#btn-toggle-inspector');

      expect(toggleSidebarBtn?.closest('.app-no-drag')).not.toBeNull();
      expect(searchPill?.closest('.app-no-drag')).not.toBeNull();
      expect(themeToggle?.closest('.app-no-drag')).not.toBeNull();
      expect(refreshDockBtn?.closest('.app-no-drag')).not.toBeNull();
      expect(toggleInspectorBtn?.closest('.app-no-drag')).not.toBeNull();

      header.destroy();
    });

    it('Viewports contain zero app-drag-region elements', () => {
      const explorer = new AppExplorerView();
      const explorerEl = explorer.render();
      expect(explorerEl.classList.contains('app-drag-region')).toBe(false);
      expect(explorerEl.querySelectorAll('.app-drag-region').length).toBe(0);
      explorer.destroy();

      const gallery = new MacosiconsGallery();
      const galleryEl = gallery.render();
      expect(galleryEl.classList.contains('app-drag-region')).toBe(false);
      expect(galleryEl.querySelectorAll('.app-drag-region').length).toBe(0);
      gallery.destroy();

      const workbench = new BatchWorkbenchView();
      const workbenchEl = workbench.render();
      expect(workbenchEl.classList.contains('app-drag-region')).toBe(false);
      expect(workbenchEl.querySelectorAll('.app-drag-region').length).toBe(0);
      workbench.destroy();
    });
  });
});
