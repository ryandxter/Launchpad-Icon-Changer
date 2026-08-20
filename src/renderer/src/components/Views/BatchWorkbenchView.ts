import { BaseComponent } from '../Common/BaseComponent';
import {
  $apps,
  $selectedAppPaths,
  $batchProgress,
  deselectAll,
  toggleAppSelection,
  updateBatchProgress,
} from '@/stores/appStore';
import { setActiveView } from '@/stores/uiStore';
import { batchAutoFetchApi, injectIconApi } from '@/api/injectApi';
import { showToast } from '@/stores/toastStore';
import type { MacApp } from '@/types/app';

export class BatchWorkbenchView extends BaseComponent {
  private canvasGetter?: () => HTMLCanvasElement | null;

  constructor(canvasGetter?: () => HTMLCanvasElement | null) {
    super();
    this.canvasGetter = canvasGetter;
  }

  public setCanvasGetter(getter: () => HTMLCanvasElement | null): void {
    this.canvasGetter = getter;
  }

  public render(): HTMLElement {
    const viewContainer = document.createElement('div');
    viewContainer.id = 'view-batch-workbench';
    viewContainer.className =
      'w-full h-full flex flex-col min-h-0 min-w-0 p-3 md:p-5 overflow-hidden select-none';

    const card = document.createElement('div');
    card.className =
      'bg-glass-bg backdrop-blur-[40px] border border-glass-border rounded-xl shadow-[0_8px_30px_rgba(0,0,0,0.04)] h-full flex flex-col p-4 md:p-6 overflow-y-auto overflow-x-hidden no-scrollbar';

    // 1. Header Bar
    const header = document.createElement('div');
    header.className = 'flex flex-wrap items-center justify-between gap-3 border-b border-glass-border pb-4 shrink-0';

    const titleArea = document.createElement('div');
    titleArea.className = 'flex items-center gap-2.5';
    titleArea.innerHTML = `
      <span class="material-symbols-outlined text-primary text-[24px]">layers</span>
      <div>
        <h2 class="font-display text-lg md:text-xl font-bold text-on-surface">Batch Workbench</h2>
        <p class="text-xs text-on-surface-variant">Perform bulk icon replacements, automated community fetching, and bulk restoration</p>
      </div>
    `;

    const actionsArea = document.createElement('div');
    actionsArea.className = 'flex items-center gap-2 flex-wrap';

    // Clear Selection Button
    const clearBtn = document.createElement('button');
    clearBtn.id = 'btn-batch-clear';
    clearBtn.className =
      'px-3 py-1.5 rounded-lg border border-glass-border bg-surface-container-lowest text-xs text-on-surface-variant hover:text-primary transition-colors cursor-pointer';
    clearBtn.textContent = 'Deselect All';
    this.addEventListener(clearBtn, 'click', () => deselectAll());

    // Batch Auto Fetch Button
    const autoFetchBtn = document.createElement('button');
    autoFetchBtn.id = 'btn-batch-autofetch-view';
    autoFetchBtn.className =
      'px-3.5 py-1.5 rounded-lg bg-primary hover:bg-primary-hover text-on-primary text-xs font-semibold flex items-center gap-1.5 transition-all shadow-xs cursor-pointer';
    autoFetchBtn.innerHTML = `
      <span class="material-symbols-outlined text-[16px]">cloud_download</span>
      <span>Auto-Fetch Selected</span>
    `;
    this.addEventListener(autoFetchBtn, 'click', () => this.handleBatchAutoFetch());

    // Batch Apply Studio Icon Button
    const applyStudioBtn = document.createElement('button');
    applyStudioBtn.id = 'btn-batch-apply-studio';
    applyStudioBtn.className =
      'px-3.5 py-1.5 rounded-lg bg-secondary hover:bg-secondary-hover text-on-secondary text-xs font-semibold flex items-center gap-1.5 transition-all shadow-xs cursor-pointer';
    applyStudioBtn.innerHTML = `
      <span class="material-symbols-outlined text-[16px]">brush</span>
      <span>Apply Studio Icon</span>
    `;
    this.addEventListener(applyStudioBtn, 'click', () => this.handleBatchApplyStudio());

    actionsArea.appendChild(clearBtn);
    actionsArea.appendChild(autoFetchBtn);
    actionsArea.appendChild(applyStudioBtn);

    header.appendChild(titleArea);
    header.appendChild(actionsArea);
    card.appendChild(header);

    // 2. Progress Indicator Section
    const progressSection = document.createElement('div');
    progressSection.id = 'batch-view-progress';
    progressSection.className = 'hidden flex flex-col gap-2 py-3 border-b border-glass-border shrink-0';
    progressSection.innerHTML = `
      <div class="flex items-center justify-between text-xs">
        <span class="text-on-surface font-medium" id="batch-view-progress-label">Processing batch...</span>
        <span class="text-primary font-mono" id="batch-view-progress-percent">0%</span>
      </div>
      <div class="w-full h-2 rounded-full bg-surface-container overflow-hidden">
        <div id="batch-view-progress-bar" class="h-full bg-primary transition-all duration-200" style="width: 0%"></div>
      </div>
    `;
    card.appendChild(progressSection);

    // 3. Main Content: Selected Apps Grid or Empty State
    const contentArea = document.createElement('div');
    contentArea.id = 'batch-view-content';
    contentArea.className = 'flex-1 py-4 min-h-0';
    card.appendChild(contentArea);

    viewContainer.appendChild(card);
    this.container = viewContainer;

    // Reactively render based on selected apps
    const renderSelectedContent = () => {
      const allApps = $apps.get();
      const selectedPaths = $selectedAppPaths.get();
      const selectedApps = allApps.filter((a) => selectedPaths.has(a.app_path || a.path || ''));

      contentArea.innerHTML = '';

      if (selectedApps.length === 0) {
        actionsArea.classList.add('opacity-50', 'pointer-events-none');
        const empty = document.createElement('div');
        empty.className = 'h-full flex flex-col items-center justify-center text-center p-8 gap-4';
        empty.innerHTML = `
          <div class="w-16 h-16 rounded-2xl bg-surface-variant flex items-center justify-center text-primary">
            <span class="material-symbols-outlined text-[36px]">layers_clear</span>
          </div>
          <div>
            <h3 class="text-base font-semibold text-on-surface">No Applications Selected</h3>
            <p class="text-xs text-on-surface-variant max-w-sm mt-1">
              Select one or more applications from App Explorer to run bulk icon injections, automated cloud fetching, or icon restorations.
            </p>
          </div>
          <button id="btn-batch-goto-explorer" class="px-4 py-2 rounded-lg bg-primary text-on-primary text-xs font-semibold hover:bg-primary-hover transition-colors cursor-pointer">
            Browse App Explorer (⌘1)
          </button>
        `;
        const gotoBtn = empty.querySelector('#btn-batch-goto-explorer') as HTMLButtonElement;
        if (gotoBtn) {
          gotoBtn.addEventListener('click', () => setActiveView('explorer'));
        }
        contentArea.appendChild(empty);
      } else {
        actionsArea.classList.remove('opacity-50', 'pointer-events-none');

        const grid = document.createElement('div');
        grid.className = 'grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3';

        for (const app of selectedApps) {
          const appPath = app.app_path || app.path || '';
          const item = document.createElement('div');
          item.className =
            'p-3 rounded-xl border border-glass-border bg-surface-container-lowest/80 flex items-center gap-3 hover:border-primary/40 transition-all';

          const iconImg = document.createElement('img');
          iconImg.className = 'w-10 h-10 rounded-lg object-contain bg-surface-container shrink-0';
          iconImg.src = app.icon_url || '';
          iconImg.alt = app.name;
          iconImg.onerror = () => {
            iconImg.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 24 24'%3E%3Cpath fill='%23666' d='M4 4h16v16H4z'/%3E%3C/svg%3E";
          };

          const info = document.createElement('div');
          info.className = 'flex-1 min-w-0';
          info.innerHTML = `
            <div class="text-xs font-semibold text-on-surface truncate">${app.name}</div>
            <div class="text-[10px] text-on-surface-variant truncate font-mono">${app.bundle_id || 'Unknown ID'}</div>
          `;

          const removeBtn = document.createElement('button');
          removeBtn.className =
            'w-6 h-6 rounded-md flex items-center justify-center text-outline-variant hover:text-error hover:bg-error-container/30 transition-colors cursor-pointer';
          removeBtn.title = 'Remove from batch';
          removeBtn.innerHTML = '<span class="material-symbols-outlined text-[16px]">close</span>';
          removeBtn.addEventListener('click', () => toggleAppSelection(appPath));

          item.appendChild(iconImg);
          item.appendChild(info);
          item.appendChild(removeBtn);
          grid.appendChild(item);
        }

        contentArea.appendChild(grid);
      }
    };

    this.subscribe($apps, renderSelectedContent);
    this.subscribe($selectedAppPaths, renderSelectedContent);

    // Reactively update progress UI
    this.subscribe($batchProgress, (progress) => {
      if (progress.isProcessing) {
        progressSection.classList.remove('hidden');
        const pct = progress.total > 0 ? Math.round((progress.current / progress.total) * 100) : 0;
        const percentEl = progressSection.querySelector('#batch-view-progress-percent');
        const barEl = progressSection.querySelector('#batch-view-progress-bar') as HTMLElement;
        const labelEl = progressSection.querySelector('#batch-view-progress-label');

        if (percentEl) percentEl.textContent = `${pct}%`;
        if (barEl) barEl.style.width = `${pct}%`;
        if (labelEl) labelEl.textContent = `Processing ${progress.currentAppName || `${progress.current}/${progress.total}`}...`;
      } else {
        progressSection.classList.add('hidden');
      }
    });

    return viewContainer;
  }

  private async handleBatchAutoFetch(): Promise<void> {
    const selectedPaths = Array.from($selectedAppPaths.get());
    if (selectedPaths.length === 0) {
      showToast({ title: 'No Apps Selected', message: 'Select apps to auto-fetch icons.', type: 'warning' });
      return;
    }

    updateBatchProgress({
      isProcessing: true,
      total: selectedPaths.length,
      current: 0,
      successCount: 0,
      failedCount: 0,
    });

    try {
      const result = await batchAutoFetchApi(selectedPaths);
      showToast({
        title: 'Batch Auto-Fetch Finished',
        message: `Successfully updated ${result.success_count || 0} apps.`,
        type: 'success',
      });
    } catch (err) {
      console.error('Batch auto-fetch failed:', err);
      showToast({ title: 'Batch Auto-Fetch Error', message: 'Failed to complete auto-fetch.', type: 'error' });
    } finally {
      updateBatchProgress({ isProcessing: false });
    }
  }

  private async handleBatchApplyStudio(): Promise<void> {
    const selectedPaths = Array.from($selectedAppPaths.get());
    if (selectedPaths.length === 0) {
      showToast({ title: 'No Apps Selected', message: 'Select apps to apply studio icon.', type: 'warning' });
      return;
    }

    const canvas = this.canvasGetter ? this.canvasGetter() : null;
    if (!canvas) {
      showToast({ title: 'Studio Canvas Missing', message: 'Please open Squircle Canvas Studio first.', type: 'warning' });
      return;
    }

    const dataUrl = canvas.toDataURL('image/png');
    updateBatchProgress({
      isProcessing: true,
      total: selectedPaths.length,
      current: 0,
      successCount: 0,
      failedCount: 0,
    });

    let success = 0;
    let failed = 0;

    for (let i = 0; i < selectedPaths.length; i++) {
      const appPath = selectedPaths[i];
      updateBatchProgress({ current: i + 1, currentAppName: appPath.split('/').pop() || '' });
      try {
        await injectIconApi(appPath, dataUrl);
        success++;
      } catch (err) {
        console.error(`Failed to inject into ${appPath}:`, err);
        failed++;
      }
    }

    updateBatchProgress({ isProcessing: false, successCount: success, failedCount: failed });
    showToast({
      title: 'Batch Studio Apply Completed',
      message: `Updated ${success} app icons (${failed} failed).`,
      type: success > 0 ? 'success' : 'error',
    });
  }
}
