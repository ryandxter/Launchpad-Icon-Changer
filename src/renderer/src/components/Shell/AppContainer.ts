import { closeModal, $activeModal } from '@/stores/uiStore';
import { refreshDockApi } from '@/api/injectApi';

/**
 * AppContainer Component
 * Manages global keyboard shortcuts, root frame layout, and window-level events.
 */
export class AppContainer {
  private boundKeyHandler: ((e: KeyboardEvent) => void) | null = null;

  public initGlobalShortcuts(): void {
    if (this.boundKeyHandler) {
      window.removeEventListener('keydown', this.boundKeyHandler);
    }

    this.boundKeyHandler = (e: KeyboardEvent) => {
      const isCmdOrCtrl = e.metaKey || e.ctrlKey;

      // Escape key: Close active modal
      if (e.key === 'Escape') {
        if ($activeModal.get() !== null) {
          e.preventDefault();
          closeModal();
        }
      }

      // Cmd+K: Focus search input
      if (isCmdOrCtrl && e.key.toLowerCase() === 'k') {
        const searchInput = (document.getElementById('app-search-input') ||
          document.getElementById('macosicons-search-input') ||
          document.getElementById('search-box')) as HTMLInputElement | null;
        if (searchInput) {
          e.preventDefault();
          searchInput.focus();
          searchInput.select();
        }
      }

      // Cmd+Shift+R or Alt+R: Refresh Dock
      if (isCmdOrCtrl && e.altKey && e.key.toLowerCase() === 'r') {
        e.preventDefault();
        refreshDockApi().catch(console.error);
      }
    };

    window.addEventListener('keydown', this.boundKeyHandler);
  }

  public destroy(): void {
    if (this.boundKeyHandler) {
      window.removeEventListener('keydown', this.boundKeyHandler);
      this.boundKeyHandler = null;
    }
  }
}
