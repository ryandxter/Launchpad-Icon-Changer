import {
  $filteredApps,
  $appFilter,
  $selectedAppPaths,
  $selectedCount,
  $isLoadingApps,
  $batchProgress,
  setAppFilter,
  setAppSearch,
  selectAllFiltered,
  deselectAll,
  loadApps,
  updateBatchProgress,
  $apps,
} from '@/stores/appStore';
import { AppCard } from './AppCard';
import { injectIconApi } from '@/api/injectApi';
import { showToast } from '@/stores/toastStore';
import type { AppFilterType, MacApp } from '@/types/app';

/**
 * AppGrid Component
 * Searchable, filterable grid of installed applications with batch injection engine.
 */
export class AppGrid {
  private container: HTMLElement | null = null;
  private gridElement: HTMLElement | null = null;
  private canvasGetter?: () => HTMLCanvasElement | null;
  private unsubs: Array<() => void> = [];

  constructor(canvasGetter?: () => HTMLCanvasElement | null) {
    this.canvasGetter = canvasGetter;
  }

  public render(): HTMLElement {
    const section = document.createElement('section');
    section.id = 'app-grid-section';
    section.className = 'w-full max-w-5xl mx-auto px-4 py-6 flex flex-col gap-5 select-none';

    // 1. Header Toolbar (Search + Filter Tabs)
    const toolbar = document.createElement('div');
    toolbar.className = 'flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3';

    // Search Box
    const searchWrapper = document.createElement('div');
    searchWrapper.className = 'relative flex-1 max-w-md flex items-center';

    const searchIcon = document.createElement('span');
    searchIcon.className = 'absolute left-3.5 text-xs text-[var(--text-muted)]';
    searchIcon.textContent = '🔍';

    const searchInput = document.createElement('input');
    searchInput.id = 'search-box';
    searchInput.type = 'text';
    searchInput.placeholder = 'Search installed apps (⌘K)...';
    searchInput.className =
      'w-full pl-9 pr-4 py-2 rounded-2xl text-xs bg-[var(--bg-surface)] border border-[var(--border-hairline)] focus:border-purple-500 focus:outline-none text-[var(--text-primary)] transition-spring shadow-sm';
    searchInput.addEventListener('input', (e) => {
      setAppSearch((e.target as HTMLInputElement).value);
    });

    searchWrapper.appendChild(searchIcon);
    searchWrapper.appendChild(searchInput);

    // Filter Tabs
    const filterTabs = document.createElement('div');
    filterTabs.className =
      'flex items-center gap-1 p-1 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] overflow-x-auto no-scrollbar';

    const filters: Array<{ type: AppFilterType; label: string }> = [
      { type: 'all', label: 'All Apps' },
      { type: 'custom', label: '✨ Custom' },
      { type: 'native', label: 'Native' },
      { type: 'running', label: '🟢 Running' },
    ];

    for (const f of filters) {
      const btn = document.createElement('button');
      btn.className = 'px-3 py-1 rounded-xl text-xs font-semibold whitespace-nowrap transition-spring cursor-pointer';
      btn.textContent = f.label;
      btn.setAttribute('data-filter', f.type);
      btn.addEventListener('click', () => setAppFilter(f.type));
      filterTabs.appendChild(btn);
    }

    toolbar.appendChild(searchWrapper);
    toolbar.appendChild(filterTabs);

    // 2. Batch Operations Bar
    const batchBar = document.createElement('div');
    batchBar.id = 'batch-toolbar-bar';
    batchBar.className =
      'p-3 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-3';

    const selectionInfo = document.createElement('div');
    selectionInfo.className = 'flex items-center gap-2 text-xs text-[var(--text-secondary)]';
    selectionInfo.innerHTML = `
      <span class="font-medium">Selected: <strong class="text-[var(--text-primary)]" id="batch-sel-count">0</strong></span>
    `;

    const selectActions = document.createElement('div');
    selectActions.className = 'flex items-center gap-2';

    const btnSelectAll = document.createElement('button');
    btnSelectAll.className =
      'px-2.5 py-1 rounded-lg text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] bg-[var(--bg-card)] border border-[var(--border-hairline)] transition-spring cursor-pointer';
    btnSelectAll.textContent = 'Select All Filtered';
    btnSelectAll.addEventListener('click', () => selectAllFiltered());

    const btnDeselectAll = document.createElement('button');
    btnDeselectAll.className =
      'px-2.5 py-1 rounded-lg text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] bg-[var(--bg-card)] border border-[var(--border-hairline)] transition-spring cursor-pointer';
    btnDeselectAll.textContent = 'Deselect';
    btnDeselectAll.addEventListener('click', () => deselectAll());

    const btnBatchInject = document.createElement('button');
    btnBatchInject.id = 'btn-batch-inject-cta';
    btnBatchInject.className =
      'btn-primary flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 shadow-sm transition-spring cursor-pointer disabled:opacity-40 disabled:pointer-events-none';
    btnBatchInject.disabled = true;
    btnBatchInject.innerHTML = `<span>⚡</span><span>Inject to Selected (<span id="batch-inject-count">0</span>)</span>`;
    btnBatchInject.addEventListener('click', () => this.runBatchInject());

    selectActions.appendChild(btnSelectAll);
    selectActions.appendChild(btnDeselectAll);
    selectActions.appendChild(btnBatchInject);

    batchBar.appendChild(selectionInfo);
    batchBar.appendChild(selectActions);

    // 3. Batch Progress Bar Wrapper
    const progressWrapper = document.createElement('div');
    progressWrapper.id = 'batch-progress-container';
    progressWrapper.className = 'w-full flex flex-col gap-1.5 hidden';
    progressWrapper.innerHTML = `
      <div class="flex items-center justify-between text-xs text-[var(--text-secondary)]">
        <span id="batch-status-label" class="font-medium">Injecting custom icons...</span>
        <span id="batch-fraction-label" class="font-mono text-purple-400">0 / 0</span>
      </div>
      <div class="w-full h-2 rounded-full bg-[var(--bg-card)] overflow-hidden border border-[var(--border-hairline)]">
        <div id="batch-progress-fill" class="h-full bg-gradient-to-r from-purple-500 to-cyan-400 rounded-full transition-all duration-300 w-0"></div>
      </div>
    `;

    // 4. Cards Grid
    const grid = document.createElement('div');
    grid.id = 'apps-grid-container';
    grid.className = 'grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5';
    this.gridElement = grid;

    section.appendChild(toolbar);
    section.appendChild(batchBar);
    section.appendChild(progressWrapper);
    section.appendChild(grid);

    this.container = section;

    // Reactivity subscriptions
    this.unsubs.push(
      $filteredApps.subscribe((apps) => {
        this.renderAppCards(apps);
      }),

      $appFilter.subscribe((filter) => {
        filterTabs.querySelectorAll<HTMLButtonElement>('[data-filter]').forEach((b) => {
          if (b.getAttribute('data-filter') === filter) {
            b.className =
              'px-3 py-1 rounded-xl text-xs font-semibold whitespace-nowrap transition-spring cursor-pointer bg-purple-600 text-white shadow-sm';
          } else {
            b.className =
              'px-3 py-1 rounded-xl text-xs font-semibold whitespace-nowrap transition-spring cursor-pointer text-[var(--text-secondary)] hover:text-[var(--text-primary)]';
          }
        });
      }),

      $selectedCount.subscribe((count) => {
        const countSpan = batchBar.querySelector('#batch-sel-count');
        const injectCountSpan = batchBar.querySelector('#batch-inject-count');
        if (countSpan) countSpan.textContent = String(count);
        if (injectCountSpan) injectCountSpan.textContent = String(count);
        btnBatchInject.disabled = count === 0;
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
          if (label) label.textContent = `Customizing ${prog.currentAppName || 'apps'}...`;
        } else {
          progressWrapper.classList.add('hidden');
        }
      })
    );

    return section;
  }

  private renderAppCards(apps: readonly MacApp[] = []): void {
    if (!this.gridElement) return;
    this.gridElement.innerHTML = '';

    if ($isLoadingApps.get()) {
      this.gridElement.innerHTML = `
        <div class="col-span-full py-12 flex flex-col items-center justify-center gap-3 text-center">
          <div class="w-8 h-8 rounded-full border-2 border-purple-500 border-t-transparent animate-spin"></div>
          <span class="text-xs text-[var(--text-secondary)]">Scanning macOS installed applications...</span>
        </div>
      `;
      return;
    }

    if (!apps || apps.length === 0) {
      this.gridElement.innerHTML = `
        <div class="col-span-full py-12 flex flex-col items-center justify-center gap-2 text-center p-8 rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-hairline)]">
          <span class="text-3xl">🔍</span>
          <span class="text-sm font-semibold text-[var(--text-primary)]">No matching applications</span>
          <span class="text-xs text-[var(--text-muted)]">Try adjusting your search query or category filter</span>
        </div>
      `;
      return;
    }

    for (const app of apps) {
      const card = new AppCard(app, this.canvasGetter);
      this.gridElement.appendChild(card.render());
    }
  }

  private async runBatchInject(): Promise<void> {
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

    let successCount = 0;
    let failedCount = 0;

    for (let i = 0; i < targetApps.length; i++) {
      const app = targetApps[i]!;
      updateBatchProgress({
        current: i + 1,
        currentAppName: app.name,
      });

      try {
        const res = await injectIconApi({
          app_path: app.path,
          app_name: app.name,
          icon_b64: iconB64,
          refresh: i === targetApps.length - 1, // Refresh on last item
        });
        if (res.success || !res.error) {
          successCount++;
        } else {
          failedCount++;
        }
      } catch {
        failedCount++;
      }
    }

    updateBatchProgress({ isProcessing: false });
    deselectAll();

    // Reload apps list
    loadApps();

    showToast({
      title: 'Batch Injection Complete',
      message: `Updated ${successCount} application(s)${failedCount > 0 ? `, ${failedCount} failed` : ''}.`,
      type: failedCount === 0 ? 'success' : 'warning',
    });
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
    this.unsubs.forEach((u) => u());
    this.unsubs = [];
    if (this.container && this.container.parentNode) {
      this.container.parentNode.removeChild(this.container);
      this.container = null;
    }
  }
}
