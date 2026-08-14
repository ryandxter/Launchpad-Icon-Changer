import { cleanLaunchpadApi } from '@/api/aiApi';
import { refreshDockApi } from '@/api/injectApi';
import { showToast } from '@/stores/toastStore';
import { lucideSvg, Icons } from '@/utils/icons';

/**
 * MaintenanceHub Component
 * Provides transactional Launchpad SQLite cleanup, cache flushes, and macOS system diagnostics.
 */
export class MaintenanceHub {
  private container: HTMLElement | null = null;
  private isCleaning = false;
  private isRefreshing = false;

  public render(): HTMLElement {
    const card = document.createElement('div');
    card.id = 'system-maintenance-card';
    card.className =
      'w-full max-w-5xl mx-auto px-6 py-6 rounded-3xl bg-[var(--bg-card)] backdrop-blur-2xl border border-[var(--border-glass)] shadow-[var(--shadow-glass)] flex flex-col gap-5 select-none animate-enter-fade-up';

    // Header
    const header = document.createElement('div');
    header.className = 'flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-4';
    header.innerHTML = `
      <div class="flex items-center gap-2.5">
        <div class="w-8 h-8 rounded-xl bg-purple-500/15 border border-purple-500/20 flex items-center justify-center text-purple-400">
          ${lucideSvg(Icons.Wrench, { size: 16 })}
        </div>
        <div>
          <h3 class="text-xs font-bold text-[var(--text-primary)]">System Diagnostics & Maintenance Hub</h3>
          <p class="text-[11px] text-[var(--text-secondary)]">Clean orphaned SQLite database entries and refresh macOS cache</p>
        </div>
      </div>
      <span class="text-[10px] font-mono text-[var(--text-muted)] bg-[var(--bg-surface)] px-3 py-1 rounded-full border border-[var(--border-hairline)]">
        Backups: ~/.mac_icon_backups/
      </span>
    `;

    // Action Grid
    const actionsGrid = document.createElement('div');
    actionsGrid.className = 'grid grid-cols-1 sm:grid-cols-2 gap-4';

    // Action 1: SQLite Ghost Cleaner
    const cleanCard = document.createElement('div');
    cleanCard.className =
      'p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] flex flex-col justify-between gap-4 hover:border-amber-500/50 hover:shadow-lg transition-spring';
    cleanCard.innerHTML = `
      <div class="flex items-start gap-3">
        <div class="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0">
          ${lucideSvg(Icons.Trash2, { size: 20 })}
        </div>
        <div class="flex flex-col gap-0.5">
          <span class="text-xs font-bold text-[var(--text-primary)]">Purge Launchpad Ghost Icons</span>
          <span class="text-[11px] text-[var(--text-secondary)]">Transactional SQLite query cleaning uninstalled & orphaned records</span>
        </div>
      </div>
    `;

    const cleanBtn = document.createElement('button');
    cleanBtn.id = 'btn-clean-launchpad-cta';
    cleanBtn.className =
      'w-full py-2.5 px-4 rounded-xl text-xs font-bold bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 transition-spring cursor-pointer flex items-center justify-center gap-2 shadow-sm';
    cleanBtn.innerHTML = `
      ${lucideSvg(Icons.Trash2, { size: 14 })}
      <span>Run SQLite Cleanup</span>
    `;
    cleanBtn.addEventListener('click', () => this.handleCleanLaunchpad(cleanBtn));
    cleanCard.appendChild(cleanBtn);

    // Action 2: Atomic Cache Purge
    const refreshCard = document.createElement('div');
    refreshCard.className =
      'p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] flex flex-col justify-between gap-4 hover:border-cyan-500/50 hover:shadow-lg transition-spring';
    refreshCard.innerHTML = `
      <div class="flex items-start gap-3">
        <div class="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-500/20 flex items-center justify-center text-cyan-400 shrink-0">
          ${lucideSvg(Icons.RefreshCw, { size: 20 })}
        </div>
        <div class="flex flex-col gap-0.5">
          <span class="text-xs font-bold text-[var(--text-primary)]">Flush macOS Icon Cache</span>
          <span class="text-[11px] text-[var(--text-secondary)]">Restarts Dock and Finder processes to clear iconcache</span>
        </div>
      </div>
    `;

    const refreshBtn = document.createElement('button');
    refreshBtn.id = 'btn-flush-cache-cta';
    refreshBtn.className =
      'w-full py-2.5 px-4 rounded-xl text-xs font-bold bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30 transition-spring cursor-pointer flex items-center justify-center gap-2 shadow-sm';
    refreshBtn.innerHTML = `
      ${lucideSvg(Icons.RefreshCw, { size: 14 })}
      <span>Flush Cache & Restart Dock</span>
    `;
    refreshBtn.addEventListener('click', () => this.handleFlushCache(refreshBtn));
    refreshCard.appendChild(refreshBtn);

    actionsGrid.appendChild(cleanCard);
    actionsGrid.appendChild(refreshCard);

    card.appendChild(header);
    card.appendChild(actionsGrid);

    this.container = card;
    return card;
  }

  private async handleCleanLaunchpad(btn: HTMLButtonElement): Promise<void> {
    if (this.isCleaning) return;
    this.isCleaning = true;
    btn.disabled = true;
    btn.innerHTML = `<div class="w-3.5 h-3.5 border-2 border-amber-300 border-t-transparent rounded-full animate-spin"></div><span>Cleaning SQLite...</span>`;

    try {
      const res = await cleanLaunchpadApi(true);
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
        ${lucideSvg(Icons.Trash2, { size: 14 })}
        <span>Run SQLite Cleanup</span>
      `;
    }
  }

  private async handleFlushCache(btn: HTMLButtonElement): Promise<void> {
    if (this.isRefreshing) return;
    this.isRefreshing = true;
    btn.disabled = true;
    btn.innerHTML = `<div class="w-3.5 h-3.5 border-2 border-cyan-300 border-t-transparent rounded-full animate-spin"></div><span>Flushing Cache...</span>`;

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
        ${lucideSvg(Icons.RefreshCw, { size: 14 })}
        <span>Flush Cache & Restart Dock</span>
      `;
    }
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
