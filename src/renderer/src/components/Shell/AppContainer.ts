import {
  closeModal,
  openModal,
  $activeModal,
  setActiveView,
  toggleSidebar,
  toggleInspector,
} from '@/stores/uiStore';
import { refreshDockApi } from '@/api/injectApi';
import { loadApps } from '@/stores/appStore';
import { undoInjection, $injectionHistory } from '@/stores/injectionHistoryStore';
import { initGlobalDragGuard } from '@/utils/dragGuard';

/**
 * AppContainer Component
 * Manages global keyboard shortcuts, root frame hotkeys, and window-level navigation events.
 */
export class AppContainer {
  private boundKeyHandler: ((e: KeyboardEvent) => void) | null = null;
  private cleanupDragGuard: (() => void) | null = null;

  public initGlobalShortcuts(): void {
    if (this.boundKeyHandler) {
      window.removeEventListener('keydown', this.boundKeyHandler);
    }

    if (!this.cleanupDragGuard) {
      this.cleanupDragGuard = initGlobalDragGuard();
    }

    this.boundKeyHandler = (e: KeyboardEvent) => {
      const isCmdOrCtrl = e.metaKey || e.ctrlKey;
      const target = e.target as HTMLElement | null;
      const isInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);

      // Escape key: Close active modal / drawer
      if (e.key === 'Escape') {
        if ($activeModal.get() !== null) {
          e.preventDefault();
          closeModal();
          return;
        }
      }

      // If actively typing inside an input and no Cmd/Ctrl is pressed, ignore
      if (isInput && !isCmdOrCtrl) {
        return;
      }

      if (isCmdOrCtrl) {
        const key = e.key.toLowerCase();

        // ⌘1: Explorer View
        if (key === '1') {
          e.preventDefault();
          setActiveView('explorer');
          return;
        }

        // ⌘2: Batch Workbench View
        if (key === '2') {
          e.preventDefault();
          setActiveView('batch');
          return;
        }

        // ⌘3: Cloud Gallery View
        if (key === '3') {
          e.preventDefault();
          setActiveView('gallery');
          return;
        }

        // ⌘D: Launchpad Doctor Modal
        if (key === 'd') {
          e.preventDefault();
          openModal('system-doctor');
          return;
        }

        // ⌘/: Shortcuts Help Modal
        if (key === '/' || key === '?') {
          e.preventDefault();
          openModal('shortcuts');
          return;
        }

        // ⌘S: Toggle Sidebar
        if (key === 's' && !e.shiftKey) {
          e.preventDefault();
          toggleSidebar();
          return;
        }

        // ⌘I: Toggle Right Inspector
        if (key === 'i') {
          e.preventDefault();
          toggleInspector();
          return;
        }

        // ⌘F / ⌘K: Focus Search Input
        if (key === 'k' || key === 'f') {
          const searchInput = (document.getElementById('app-search-input') ||
            document.getElementById('macosicons-search-input') ||
            document.getElementById('search-box')) as HTMLInputElement | null;
          if (searchInput) {
            e.preventDefault();
            searchInput.focus();
            searchInput.select();
          }
          return;
        }

        // ⌘Z: Undo Last Injection
        if (key === 'z' && !e.shiftKey) {
          e.preventDefault();
          const history = $injectionHistory.get();
          if (history.length > 0 && history[0]) {
            undoInjection(history[0].appPath);
          }
          return;
        }

        // ⌥⌘R (Alt + Cmd + R): Refresh macOS Dock
        if (e.altKey && key === 'r') {
          e.preventDefault();
          refreshDockApi().catch(console.error);
          return;
        }

        // ⌘R (Cmd + R without Alt): Reload Applications List
        if (!e.altKey && !e.shiftKey && key === 'r') {
          e.preventDefault();
          loadApps().catch(console.error);
          return;
        }
      }
    };

    window.addEventListener('keydown', this.boundKeyHandler);
  }

  public destroy(): void {
    if (this.boundKeyHandler) {
      window.removeEventListener('keydown', this.boundKeyHandler);
      this.boundKeyHandler = null;
    }
    if (this.cleanupDragGuard) {
      this.cleanupDragGuard();
      this.cleanupDragGuard = null;
    }
  }
}
