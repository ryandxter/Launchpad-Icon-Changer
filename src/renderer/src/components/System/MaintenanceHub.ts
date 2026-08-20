import { cleanLaunchpadApi } from '@/api/systemApi';
import { refreshDockApi } from '@/api/injectApi';
import { showToast } from '@/stores/toastStore';

/**
 * MaintenanceHub Component
 * Provides transactional Launchpad SQLite cleanup, cache flushes, and macOS system diagnostics.
 */
export class MaintenanceHub {
  private container: HTMLElement | null = null;
  private isCleaning = false;
  private isRefreshing = false;

  public render(): HTMLElement {
    const backdrop = document.createElement('div');
    backdrop.id = 'maintenance-hub-backdrop';
    backdrop.className =
      'fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 transition-opacity duration-300 opacity-0 pointer-events-none';

    const card = document.createElement('div');
    card.id = 'system-maintenance-card';
    card.className =
      'w-full max-w-xl p-6 rounded-2xl bg-surface-container-lowest border border-glass-border shadow-2xl flex flex-col gap-5 select-none animate-enter-scale';

    // Header
    const header = document.createElement('div');
    header.className = 'flex items-center justify-between border-b border-glass-border pb-4';
    header.innerHTML = `
      <div class="flex items-center gap-2.5">
        <div class="w-8 h-8 rounded-lg bg-primary-container flex items-center justify-center text-on-primary-container">
          <span class="material-symbols-outlined text-[20px]">build</span>
        </div>
        <div>
          <h3 class="text-sm font-bold text-on-surface">System Diagnostics & Maintenance Hub</h3>
          <p class="text-caption text-on-surface-variant">Clean orphaned SQLite database entries and refresh macOS cache</p>
        </div>
      </div>
      <button class="modal-close-btn w-7 h-7 rounded-full flex items-center justify-center text-xs text-on-surface-variant hover:text-on-surface bg-surface-container border border-glass-border cursor-pointer">
        ✕
      </button>
    `;

    const closeBtn = header.querySelector('.modal-close-btn');
    closeBtn?.addEventListener('click', () => this.close());

    // Action Grid
    const actionsGrid = document.createElement('div');
    actionsGrid.className = 'grid grid-cols-1 sm:grid-cols-2 gap-4';

    // Action 1: SQLite Ghost Cleaner
    const cleanCard = document.createElement('div');
    cleanCard.className =
      'p-4 rounded-xl bg-surface-container/50 border border-glass-border flex flex-col justify-between gap-3 hover:border-primary/50 transition-colors';
    cleanCard.innerHTML = `
      <div class="flex items-start gap-3">
        <div class="w-9 h-9 rounded-lg bg-primary-container flex items-center justify-center text-on-primary-container shrink-0">
          <span class="material-symbols-outlined text-[20px]">delete_sweep</span>
        </div>
        <div class="flex flex-col gap-0.5">
          <span class="text-xs font-bold text-on-surface">Purge Ghost Icons</span>
          <span class="text-[11px] text-on-surface-variant">Clean orphaned SQLite records</span>
        </div>
      </div>
    `;

    const cleanBtn = document.createElement('button');
    cleanBtn.id = 'btn-clean-launchpad-cta';
    cleanBtn.className =
      'w-full py-2 px-3 rounded-lg text-xs font-bold bg-primary text-on-primary hover:opacity-90 transition-opacity cursor-pointer flex items-center justify-center gap-1.5 shadow-sm';
    cleanBtn.innerHTML = `
      <span class="material-symbols-outlined text-[16px]">cleaning_services</span>
      <span>Run SQLite Cleanup</span>
    `;
    cleanBtn.addEventListener('click', () => this.handleCleanLaunchpad(cleanBtn));
    cleanCard.appendChild(cleanBtn);

    // Action 2: Atomic Cache Purge
    const refreshCard = document.createElement('div');
    refreshCard.className =
      'p-4 rounded-xl bg-surface-container/50 border border-glass-border flex flex-col justify-between gap-3 hover:border-primary/50 transition-colors';
    refreshCard.innerHTML = `
      <div class="flex items-start gap-3">
        <div class="w-9 h-9 rounded-lg bg-secondary-container flex items-center justify-center text-on-secondary-container shrink-0">
          <span class="material-symbols-outlined text-[20px]">cached</span>
        </div>
        <div class="flex flex-col gap-0.5">
          <span class="text-xs font-bold text-on-surface">Flush Icon Cache</span>
          <span class="text-[11px] text-on-surface-variant">Restarts Dock and Finder</span>
        </div>
      </div>
    `;

    const refreshBtn = document.createElement('button');
    refreshBtn.id = 'btn-flush-cache-cta';
    refreshBtn.className =
      'w-full py-2 px-3 rounded-lg text-xs font-bold bg-surface-container-highest text-on-surface hover:bg-surface-container-high border border-glass-border transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-sm';
    refreshBtn.innerHTML = `
      <span class="material-symbols-outlined text-[16px]">sync</span>
      <span>Flush Cache & Restart</span>
    `;
    refreshBtn.addEventListener('click', () => this.handleFlushCache(refreshBtn));
    refreshCard.appendChild(refreshBtn);

    actionsGrid.appendChild(cleanCard);
    actionsGrid.appendChild(refreshCard);

    card.appendChild(header);
    card.appendChild(actionsGrid);
    backdrop.appendChild(card);

    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) this.close();
    });

    this.container = backdrop;
    return backdrop;
  }

  private async handleCleanLaunchpad(btn: HTMLButtonElement): Promise<void> {
    if (this.isCleaning) return;
    this.isCleaning = true;
    btn.disabled = true;
    btn.innerHTML = `<div class="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div><span>Cleaning SQLite...</span>`;

    try {
      const res = await cleanLaunchpadApi({ orphaned_only: true });
      if (res.success || !res.error) {
        const count = res.removed_count ?? res.removedCount ?? 0;
        showToast({
          title: 'Launchpad Cleaned',
          message: `Removed ${count} ghost/orphaned items from SQLite database.`,
          type: 'success',
        });
      } else {
        showToast({
          title: 'Cleanup Warning',
          message: res.error || 'No orphaned items found',
          type: 'info',
        });
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error cleaning Launchpad';
      showToast({
        title: 'Error',
        message: msg,
        type: 'error',
      });
    } finally {
      this.isCleaning = false;
      btn.disabled = false;
      btn.innerHTML = `
        <span class="material-symbols-outlined text-[16px]">cleaning_services</span>
        <span>Run SQLite Cleanup</span>
      `;
    }
  }

  private async handleFlushCache(btn: HTMLButtonElement): Promise<void> {
    if (this.isRefreshing) return;
    this.isRefreshing = true;
    btn.disabled = true;
    btn.innerHTML = `<div class="w-3.5 h-3.5 border-2 border-primary border-t-transparent rounded-full animate-spin"></div><span>Flushing Cache...</span>`;

    try {
      const res = await refreshDockApi();
      if (res.success || !res.error) {
        showToast({
          title: 'Cache Flushed',
          message: 'Restarted macOS Dock and refreshed iconcache.',
          type: 'success',
        });
      } else {
        showToast({
          title: 'Refresh Error',
          message: res.error || 'Could not flush cache',
          type: 'error',
        });
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error flushing cache';
      showToast({
        title: 'Error',
        message: msg,
        type: 'error',
      });
    } finally {
      this.isRefreshing = false;
      btn.disabled = false;
      btn.innerHTML = `
        <span class="material-symbols-outlined text-[16px]">sync</span>
        <span>Flush Cache & Restart</span>
      `;
    }
  }

  public open(): void {
    if (!this.container) return;
    this.container.classList.remove('opacity-0', 'pointer-events-none');
    this.container.classList.add('opacity-100', 'pointer-events-auto');
  }

  public close(): void {
    if (!this.container) return;
    this.container.classList.add('opacity-0', 'pointer-events-none');
    this.container.classList.remove('opacity-100', 'pointer-events-auto');
  }

  public mount(target: HTMLElement): void {
    if (!this.container) {
      this.render();
    }
    if (this.container && !target.contains(this.container)) {
      target.appendChild(this.container);
    }
  }

  public destroy(): void {
    if (this.container && this.container.parentNode) {
      this.container.parentNode.removeChild(this.container);
      this.container = null;
    }
  }
}
