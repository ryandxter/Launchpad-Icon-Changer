import { BaseComponent } from '../Common/BaseComponent';
import {
  $selectedAppPaths,
  $selectedCount,
  $apps,
  $batchProgress,
  selectAllFiltered,
  deselectAll,
  updateBatchProgress,
  loadApps,
} from '@/stores/appStore';
import { setActiveView } from '@/stores/uiStore';
import { batchAutoFetchApi, restoreIconApi } from '@/api/injectApi';
import { showToast } from '@/stores/toastStore';

/**
 * FloatingBatchBar Component
 * Liquid Dark Glass floating action capsule sliding up from the bottom when >= 1 application is selected.
 * Provides selection count, select all/deselect, Batch Auto-Match, Batch Restore, and Open in Workbench actions.
 */
export class FloatingBatchBar extends BaseComponent {
  private countBadge: HTMLElement | null = null;
  private btnAutoMatch: HTMLButtonElement | null = null;
  private btnRestore: HTMLButtonElement | null = null;
  private btnWorkbench: HTMLButtonElement | null = null;
  private isProcessing = false;

  public render(): HTMLElement {
    const bar = document.createElement('div');
    bar.id = 'floating-batch-bar';
    bar.className =
      'absolute bottom-6 left-1/2 -translate-x-1/2 z-30 flex items-center gap-3 px-5 py-3 rounded-2xl min-w-[420px] max-w-[92vw] bg-zinc-900/90 backdrop-blur-2xl border border-white/15 shadow-2xl transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] select-none';
    bar.style.boxShadow = 'inset 0 1px 1px 0 rgba(255, 255, 255, 0.18), 0 20px 50px rgba(0, 0, 0, 0.65)';

    // Initial state: hidden if 0 selected
    const initialCount = $selectedCount.get();
    this.updateVisibility(bar, initialCount);

    // 1. Selection Count Badge
    const countBadge = document.createElement('div');
    countBadge.id = 'batch-bar-count';
    countBadge.className = 'bg-white text-zinc-950 font-bold text-xs px-2.5 py-1 rounded-full shadow-sm whitespace-nowrap';
    countBadge.textContent = `${initialCount} Selected`;
    this.countBadge = countBadge;

    // 2. Select All / Deselect Quick Actions
    const quickSelectWrap = document.createElement('div');
    quickSelectWrap.className = 'flex items-center gap-2 text-xs text-zinc-300';

    const btnSelectAll = document.createElement('button');
    btnSelectAll.type = 'button';
    btnSelectAll.className = 'hover:text-white font-medium transition-colors cursor-pointer whitespace-nowrap';
    btnSelectAll.textContent = 'Select All';
    this.addEventListener(btnSelectAll, 'click', () => selectAllFiltered());

    const slash = document.createElement('span');
    slash.className = 'text-white/30';
    slash.textContent = '/';

    const btnDeselect = document.createElement('button');
    btnDeselect.type = 'button';
    btnDeselect.className = 'hover:text-white font-medium transition-colors cursor-pointer whitespace-nowrap';
    btnDeselect.textContent = 'Deselect';
    this.addEventListener(btnDeselect, 'click', () => deselectAll());

    quickSelectWrap.appendChild(btnSelectAll);
    quickSelectWrap.appendChild(slash);
    quickSelectWrap.appendChild(btnDeselect);

    // 3. Separator
    const sep = document.createElement('div');
    sep.className = 'w-px h-4 bg-white/15 shrink-0';

    // 4. Batch Actions Wrap
    const actionsWrap = document.createElement('div');
    actionsWrap.className = 'flex items-center gap-2';

    // 4a. Auto-Match Button
    const btnAutoMatch = document.createElement('button');
    btnAutoMatch.type = 'button';
    btnAutoMatch.id = 'btn-batch-bar-automatch';
    btnAutoMatch.className =
      'bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs px-3 py-1.5 rounded-xl transition-colors flex items-center gap-1.5 shadow-sm cursor-pointer whitespace-nowrap disabled:opacity-50 disabled:pointer-events-none';
    btnAutoMatch.innerHTML = `<span class="material-symbols-outlined text-[15px]">cloud_download</span><span>Auto-Match</span>`;
    this.addEventListener(btnAutoMatch, 'click', () => this.handleBatchAutoFetch());
    this.btnAutoMatch = btnAutoMatch;

    // 4b. Restore Button
    const btnRestore = document.createElement('button');
    btnRestore.type = 'button';
    btnRestore.id = 'btn-batch-bar-restore';
    btnRestore.className =
      'bg-zinc-800 hover:bg-red-500 hover:text-white text-zinc-200 font-semibold text-xs px-3 py-1.5 rounded-xl border border-white/10 transition-colors flex items-center gap-1.5 shadow-sm cursor-pointer whitespace-nowrap disabled:opacity-50 disabled:pointer-events-none';
    btnRestore.innerHTML = `<span class="material-symbols-outlined text-[15px]">undo</span><span>Restore</span>`;
    this.addEventListener(btnRestore, 'click', () => this.handleBatchRestore());
    this.btnRestore = btnRestore;

    // 4c. Open in Workbench Button
    const btnWorkbench = document.createElement('button');
    btnWorkbench.type = 'button';
    btnWorkbench.id = 'btn-batch-bar-workbench';
    btnWorkbench.className =
      'bg-zinc-800 hover:bg-zinc-700 text-zinc-100 font-semibold text-xs px-3 py-1.5 rounded-xl border border-white/10 transition-colors flex items-center gap-1.5 shadow-sm cursor-pointer whitespace-nowrap';
    btnWorkbench.innerHTML = `<span class="material-symbols-outlined text-[15px]">layers</span><span>Workbench</span><span class="material-symbols-outlined text-[13px]">arrow_forward</span>`;
    this.addEventListener(btnWorkbench, 'click', () => {
      setActiveView('batch');
    });
    this.btnWorkbench = btnWorkbench;

    actionsWrap.appendChild(btnAutoMatch);
    actionsWrap.appendChild(btnRestore);
    actionsWrap.appendChild(btnWorkbench);

    // 5. Dismiss Button
    const btnDismiss = document.createElement('button');
    btnDismiss.type = 'button';
    btnDismiss.title = 'Clear Selection';
    btnDismiss.className = 'text-zinc-400 hover:text-white p-1 transition-colors cursor-pointer ml-1 flex items-center justify-center';
    btnDismiss.innerHTML = `<span class="material-symbols-outlined text-[16px]">close</span>`;
    this.addEventListener(btnDismiss, 'click', () => deselectAll());

    bar.appendChild(countBadge);
    bar.appendChild(quickSelectWrap);
    bar.appendChild(sep);
    bar.appendChild(actionsWrap);
    bar.appendChild(btnDismiss);

    // Reactivity
    this.subscribe($selectedCount, (count) => {
      if (this.countBadge) {
        this.countBadge.textContent = `${count} Selected`;
      }
      this.updateVisibility(bar, count);
    });

    this.container = bar;
    return bar;
  }

  private updateVisibility(el: HTMLElement, count: number): void {
    if (count > 0) {
      el.style.transform = 'translate(-50%, 0)';
      el.style.opacity = '1';
      el.style.pointerEvents = 'auto';
    } else {
      el.style.transform = 'translate(-50%, 24px)';
      el.style.opacity = '0';
      el.style.pointerEvents = 'none';
    }
  }

  private async handleBatchAutoFetch(): Promise<void> {
    if (this.isProcessing) return;
    const selectedPaths = Array.from($selectedAppPaths.get());
    if (selectedPaths.length === 0) return;

    const allApps = $apps.get();
    const targetApps = allApps.filter((a) => selectedPaths.includes(a.path));

    this.isProcessing = true;
    this.setButtonsDisabled(true);

    updateBatchProgress({
      total: targetApps.length,
      current: 0,
      successCount: 0,
      failedCount: 0,
      isProcessing: true,
      currentAppName: 'Starting Batch Auto-Fetch...',
    });

    showToast({
      title: 'Batch Auto-Match',
      message: `Fetching community icons from macosicons.com for ${targetApps.length} apps...`,
      type: 'info',
    });

    try {
      const appsList = targetApps.map((a) => ({
        app_path: a.path,
        app_name: a.name,
      }));

      const res = await batchAutoFetchApi(appsList, true);
      const resData = res as { count?: number; success?: boolean };
      const count = resData.count !== undefined ? resData.count : resData.success ? targetApps.length : 0;

      updateBatchProgress({
        total: targetApps.length,
        current: targetApps.length,
        successCount: count,
        failedCount: targetApps.length - count,
        isProcessing: false,
      });

      showToast({
        title: 'Batch Auto-Match Complete',
        message: `Successfully fetched and updated ${count} of ${targetApps.length} icons!`,
        type: 'success',
        durationMs: 4000,
      });

      await loadApps();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Batch auto-match failed';
      updateBatchProgress({ isProcessing: false });
      showToast({
        title: 'Auto-Match Failed',
        message: msg,
        type: 'error',
      });
    } finally {
      this.isProcessing = false;
      this.setButtonsDisabled(false);
    }
  }

  private async handleBatchRestore(): Promise<void> {
    if (this.isProcessing) return;
    const selectedPaths = Array.from($selectedAppPaths.get());
    if (selectedPaths.length === 0) return;

    const allApps = $apps.get();
    const targetApps = allApps.filter((a) => selectedPaths.includes(a.path));

    this.isProcessing = true;
    this.setButtonsDisabled(true);

    updateBatchProgress({
      total: targetApps.length,
      current: 0,
      successCount: 0,
      failedCount: 0,
      isProcessing: true,
      currentAppName: 'Restoring factory icons...',
    });

    showToast({
      title: 'Batch Restore',
      message: `Restoring factory icons for ${targetApps.length} apps...`,
      type: 'info',
    });

    let success = 0;
    let failed = 0;

    for (let i = 0; i < targetApps.length; i++) {
      const app = targetApps[i];
      if (!app) continue;

      updateBatchProgress({
        total: targetApps.length,
        current: i + 1,
        successCount: success,
        failedCount: failed,
        isProcessing: true,
        currentAppName: app.name,
      });

      try {
        const isLast = i === targetApps.length - 1;
        const res = await restoreIconApi(app.path, isLast);
        if (res.success || !res.error) {
          success++;
        } else {
          failed++;
        }
      } catch {
        failed++;
      }
    }

    updateBatchProgress({
      total: targetApps.length,
      current: targetApps.length,
      successCount: success,
      failedCount: failed,
      isProcessing: false,
    });

    showToast({
      title: 'Batch Restore Complete',
      message: `Restored ${success} of ${targetApps.length} apps to factory icons.`,
      type: success > 0 ? 'success' : 'error',
      durationMs: 4000,
    });

    await loadApps();
    this.isProcessing = false;
    this.setButtonsDisabled(false);
  }

  private setButtonsDisabled(disabled: boolean): void {
    if (this.btnAutoMatch) this.btnAutoMatch.disabled = disabled;
    if (this.btnRestore) this.btnRestore.disabled = disabled;
  }
}
