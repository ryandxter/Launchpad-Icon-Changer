import {
  $filteredApps,
  $appFilter,
  $selectedAppPaths,
  $selectedCount,
  $isLoadingApps,
  $batchProgress,
  setAppSearch,
  setAppFilter,
  selectAllFiltered,
  deselectAll,
  updateBatchProgress,
  $apps,
  loadApps,
} from '@/stores/appStore';
import { AppCard } from './AppCard';
import { batchAutoFetchApi, injectIconApi } from '@/api/injectApi';
import { showToast } from '@/stores/toastStore';
import type { MacApp, AppFilterType } from '@/types/app';

/**
 * AppGrid Component / Left Column: Application Selector & Batch Management
 * High-performance macOS application explorer with fuzzy search, category filters,
 * Batch Auto-Fetch from macosicons.com, and Studio Canvas batch injection.
 */
export class AppGrid {
  private container: HTMLElement | null = null;
  private listElement: HTMLElement | null = null;
  private canvasGetter: (() => HTMLCanvasElement | null) | null = null;
  private unsubs: Array<() => void> = [];

  constructor(canvasGetter?: () => HTMLCanvasElement | null) {
    if (canvasGetter) this.canvasGetter = canvasGetter;
  }

  public render(): HTMLElement {
    const aside = document.createElement('aside');
    aside.id = 'left-sidebar-column';
    aside.className = 'w-[280px] lg:w-[340px] flex flex-col gap-3 h-full min-h-0 shrink-0 select-none';

    const card = document.createElement('div');
    card.className =
      'bg-glass-bg backdrop-blur-[40px] border border-glass-border rounded-xl shadow-[0_8px_30px_rgba(0,0,0,0.04)] flex-1 flex flex-col p-4 overflow-hidden';

    // 1. Search Box
    const searchWrapper = document.createElement('div');
    searchWrapper.className = 'relative mb-2.5';

    const searchIcon = document.createElement('span');
    searchIcon.className =
      'material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline-variant text-[18px] pointer-events-none';
    searchIcon.textContent = 'search';

    const input = document.createElement('input');
    input.id = 'app-search-input';
    input.type = 'text';
    input.placeholder = 'Search installed apps...';
    input.className =
      'w-full bg-surface-container-lowest border border-glass-border rounded-lg py-2 pl-9 pr-3 text-xs text-on-surface focus:outline-none focus:border-primary/50 transition-colors placeholder:text-on-surface-variant/70 shadow-sm';
    input.addEventListener('input', (e) => {
      setAppSearch((e.target as HTMLInputElement).value);
    });

    searchWrapper.appendChild(searchIcon);
    searchWrapper.appendChild(input);

    // 2. Category Filter Pills
    const filterTabs = document.createElement('div');
    filterTabs.className = 'flex items-center gap-1.5 overflow-x-auto pb-2 mb-2 no-scrollbar';

    const filters: Array<{ id: AppFilterType; label: string }> = [
      { id: 'all', label: 'All' },
      { id: 'custom', label: 'Custom' },
      { id: 'native', label: 'Native' },
      { id: 'running', label: 'Running' },
    ];

    for (const item of filters) {
      const btn = document.createElement('button');
      btn.setAttribute('data-filter', item.id);
      btn.className = `px-3 py-1 rounded-full font-semibold text-caption whitespace-nowrap transition-colors shadow-sm cursor-pointer ${
        item.id === 'all'
          ? 'bg-primary text-on-primary'
          : 'bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container border border-glass-border'
      }`;
      btn.textContent = item.label;
      btn.addEventListener('click', () => {
        setAppFilter(item.id);
      });
      filterTabs.appendChild(btn);
    }

    // 3. Selection Toolbar & Batch Info
    const selectionBar = document.createElement('div');
    selectionBar.className =
      'flex items-center justify-between pb-2 mb-2 border-b border-glass-border text-[11px] text-on-surface-variant';

    const selInfo = document.createElement('span');
    selInfo.id = 'left-col-selection-badge';
    selInfo.innerHTML = `Selected: <strong class="text-primary font-bold">0</strong>`;

    const selActions = document.createElement('div');
    selActions.className = 'flex items-center gap-2';

    const selectFilteredBtn = document.createElement('button');
    selectFilteredBtn.className = 'hover:text-primary transition-colors cursor-pointer text-[10px] font-semibold';
    selectFilteredBtn.textContent = 'Select All';
    selectFilteredBtn.addEventListener('click', () => selectAllFiltered());

    const deselectBtn = document.createElement('button');
    deselectBtn.className = 'hover:text-primary transition-colors cursor-pointer text-[10px]';
    deselectBtn.textContent = 'Deselect';
    deselectBtn.addEventListener('click', () => deselectAll());

    selActions.appendChild(selectFilteredBtn);
    selActions.appendChild(deselectBtn);

    selectionBar.appendChild(selInfo);
    selectionBar.appendChild(selActions);

    // 4. Dual Batch Action Buttons (Auto-Fetch vs Canvas Apply)
    const batchButtonsWrap = document.createElement('div');
    batchButtonsWrap.className = 'flex flex-col gap-1.5 mb-2';

    // 4a. Batch Auto-Fetch from macosicons.com
    const btnBatchAutoFetch = document.createElement('button');
    btnBatchAutoFetch.id = 'btn-batch-autofetch';
    btnBatchAutoFetch.className =
      'w-full py-1.5 px-3 rounded-lg bg-primary text-on-primary font-semibold text-xs hover:opacity-90 transition-opacity flex items-center justify-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-40 disabled:pointer-events-none';
    btnBatchAutoFetch.disabled = true;
    btnBatchAutoFetch.title = 'Automatically download & inject official community .icns from macosicons.com';
    btnBatchAutoFetch.innerHTML = `
      <span class="material-symbols-outlined text-[14px]">cloud_download</span>
      <span>Batch Auto-Fetch (<span id="batch-autofetch-count">0</span>)</span>
    `;
    btnBatchAutoFetch.addEventListener('click', () => this.runBatchAutoFetch());

    // 4b. Apply Studio Canvas to Selected Apps
    const btnBatchApplyCanvas = document.createElement('button');
    btnBatchApplyCanvas.id = 'btn-batch-inject-cta';
    btnBatchApplyCanvas.className =
      'w-full py-1.5 px-3 rounded-lg bg-surface-container-lowest hover:bg-surface-container text-on-surface border border-glass-border font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-40 disabled:pointer-events-none';
    btnBatchApplyCanvas.disabled = true;
    btnBatchApplyCanvas.title = 'Apply current Retina Studio canvas artwork to all selected apps';
    btnBatchApplyCanvas.innerHTML = `
      <span class="material-symbols-outlined text-primary text-[14px]">palette</span>
      <span>Apply Studio Canvas (<span id="batch-canvas-count">0</span>)</span>
    `;
    btnBatchApplyCanvas.addEventListener('click', () => this.runBatchCanvasInject());

    batchButtonsWrap.appendChild(btnBatchAutoFetch);
    batchButtonsWrap.appendChild(btnBatchApplyCanvas);

    // 5. Batch Progress Wrapper
    const progressWrapper = document.createElement('div');
    progressWrapper.id = 'batch-progress-container';
    progressWrapper.className = 'w-full flex flex-col gap-1 mb-2 hidden';
    progressWrapper.innerHTML = `
      <div class="flex items-center justify-between text-[10px] text-on-surface-variant">
        <span id="batch-status-label" class="truncate font-medium">Processing batch...</span>
        <span id="batch-fraction-label" class="font-mono text-primary font-bold">0 / 0</span>
      </div>
      <div class="w-full h-1.5 rounded-full bg-surface-container overflow-hidden border border-glass-border">
        <div id="batch-progress-fill" class="h-full bg-primary rounded-full transition-all duration-300 w-0"></div>
      </div>
    `;

    // 6. Scrollable App List Container
    const appList = document.createElement('div');
    appList.id = 'app-list-container';
    appList.className = 'flex-1 overflow-y-auto pr-1 flex flex-col gap-2 no-scrollbar';
    this.listElement = appList;

    card.appendChild(searchWrapper);
    card.appendChild(filterTabs);
    card.appendChild(selectionBar);
    card.appendChild(batchButtonsWrap);
    card.appendChild(progressWrapper);
    card.appendChild(appList);

    aside.appendChild(card);
    this.container = aside;

    // Reactivity subscriptions
    this.unsubs.push(
      $filteredApps.subscribe((apps) => {
        this.renderAppList(apps);
      }),

      $isLoadingApps.subscribe(() => {
        this.renderAppList($filteredApps.get());
      }),

      $appFilter.subscribe((filter) => {
        filterTabs.querySelectorAll<HTMLButtonElement>('[data-filter]').forEach((b) => {
          if (b.getAttribute('data-filter') === filter) {
            b.className =
              'px-3 py-1 rounded-full font-semibold text-caption whitespace-nowrap transition-colors shadow-sm cursor-pointer bg-primary text-on-primary';
          } else {
            b.className =
              'px-3 py-1 rounded-full font-semibold text-caption whitespace-nowrap transition-colors shadow-sm cursor-pointer bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container border border-glass-border';
          }
        });
      }),

      $selectedCount.subscribe((count) => {
        if (selInfo) {
          selInfo.innerHTML = `Selected: <strong class="text-primary font-bold">${count}</strong>`;
        }
        const autoCountSpan = btnBatchAutoFetch.querySelector('#batch-autofetch-count');
        if (autoCountSpan) autoCountSpan.textContent = String(count);
        btnBatchAutoFetch.disabled = count === 0;

        const canvasCountSpan = btnBatchApplyCanvas.querySelector('#batch-canvas-count');
        if (canvasCountSpan) canvasCountSpan.textContent = String(count);
        btnBatchApplyCanvas.disabled = count === 0;
      }),

      $batchProgress.subscribe((prog) => {
        if (prog.isProcessing) {
          progressWrapper.classList.remove('hidden');
          const percent = prog.total > 0 ? (prog.current / prog.total) * 100 : 0;
          const fill = progressWrapper.querySelector('#batch-progress-fill') as HTMLElement | null;
          const fraction = progressWrapper.querySelector('#batch-fraction-label');
          const label = progressWrapper.querySelector('#batch-status-label');

          if (fill) fill.style.width = `${percent}%`;
          if (fraction) fraction.textContent = `${prog.current} / ${prog.total}`;
          if (label) label.textContent = `${prog.currentAppName || 'Processing apps'}...`;
        } else {
          progressWrapper.classList.add('hidden');
        }
      })
    );

    return aside;
  }

  private renderAppList(apps: readonly MacApp[] = []): void {
    if (!this.listElement) return;
    this.listElement.innerHTML = '';

    if ($isLoadingApps.get()) {
      this.listElement.innerHTML = `
        <div class="py-12 flex flex-col items-center justify-center gap-2 text-center text-on-surface-variant">
          <div class="w-6 h-6 rounded-full border-2 border-primary border-t-transparent animate-spin"></div>
          <span class="text-xs">Scanning applications...</span>
        </div>
      `;
      return;
    }

    if (!apps || apps.length === 0) {
      this.listElement.innerHTML = `
        <div class="py-10 flex flex-col items-center justify-center gap-1.5 text-center p-4 rounded-lg bg-surface-container/50 border border-glass-border">
          <span class="material-symbols-outlined text-outline-variant text-[28px]">search_off</span>
          <span class="text-xs font-semibold text-on-surface">No apps found</span>
          <span class="text-[11px] text-on-surface-variant">Try another search query</span>
        </div>
      `;
      return;
    }

    for (const app of apps) {
      const card = new AppCard(app, this.canvasGetter || undefined);
      this.listElement.appendChild(card.render());
    }
  }

  /**
   * Batch Auto-Fetch: Queries macosicons.com for each selected application,
   * downloads the official .icns, and injects it.
   */
  private async runBatchAutoFetch(): Promise<void> {
    const selectedPaths = Array.from($selectedAppPaths.get());
    if (selectedPaths.length === 0) return;

    const allApps = $apps.get();
    const targetApps = allApps.filter((a) => selectedPaths.includes(a.path));

    updateBatchProgress({
      total: targetApps.length,
      current: 0,
      successCount: 0,
      failedCount: 0,
      isProcessing: true,
      currentAppName: 'Starting Batch Auto-Fetch...',
    });

    const appsList = targetApps.map((a) => ({
      app_path: a.path,
      app_name: a.name,
    }));

    showToast({
      title: 'Batch Auto-Fetch Started',
      message: `Fetching community .icns from macosicons.com for ${targetApps.length} apps...`,
      type: 'info',
    });

    try {
      const res = await batchAutoFetchApi(appsList, true);
      const resData = res as { count?: number; success?: boolean };
      const count = resData.count !== undefined ? resData.count : (resData.success ? targetApps.length : 0);

      updateBatchProgress({
        total: targetApps.length,
        current: targetApps.length,
        successCount: count,
        failedCount: targetApps.length - count,
        isProcessing: false,
      });

      showToast({
        title: 'Batch Auto-Fetch Complete',
        message: `Successfully fetched and updated ${count} of ${targetApps.length} icons from macosicons.com!`,
        type: 'success',
        durationMs: 4000,
      });

      await loadApps();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Batch auto-fetch failed';
      updateBatchProgress({ isProcessing: false });
      showToast({
        title: 'Auto-Fetch Failed',
        message: msg,
        type: 'error',
      });
    }
  }

  /**
   * Apply Studio Canvas: Injects active canvas graphic to all selected applications.
   */
  private async runBatchCanvasInject(): Promise<void> {
    const selectedPaths = Array.from($selectedAppPaths.get());
    if (selectedPaths.length === 0) return;

    const allApps = $apps.get();
    const targetApps = allApps.filter((a) => selectedPaths.includes(a.path));

    const canvas = this.canvasGetter ? this.canvasGetter() : null;
    const iconB64 = canvas ? canvas.toDataURL('image/png') : undefined;

    updateBatchProgress({
      total: targetApps.length,
      current: 0,
      successCount: 0,
      failedCount: 0,
      isProcessing: true,
      currentAppName: targetApps[0]?.name || '',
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
        const res = await injectIconApi({
          app_path: app.path,
          app_name: app.name,
          icon_b64: iconB64,
          refresh: i === targetApps.length - 1,
        });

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
      title: 'Batch Canvas Injection Complete',
      message: `Applied studio artwork to ${success} of ${targetApps.length} application(s).`,
      type: success > 0 ? 'success' : 'error',
      durationMs: 4000,
    });

    await loadApps();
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
    for (const unsub of this.unsubs) {
      unsub();
    }
    this.unsubs = [];
    if (this.container && this.container.parentNode) {
      this.container.parentNode.removeChild(this.container);
      this.container = null;
    }
  }
}
