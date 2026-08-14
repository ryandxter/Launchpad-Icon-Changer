import {
  $filteredApps,
  $appFilter,
  $selectedAppPaths,
  $selectedCount,
  $batchProgress,
  $isLoadingApps,
  $apps,
  setAppFilter,
  setAppSearch,
  selectAllFiltered,
  deselectAll,
  updateBatchProgress,
  setApps,
} from '@/stores/appStore';
import { AppCard } from './AppCard';
import { injectIconApi } from '@/api/injectApi';
import { showToast } from '@/stores/toastStore';
import type { MacApp, AppFilterType } from '@/types/app';

/**
 * AppGrid Component / Left Column: App Selection
 * High-performance macOS application explorer with fuzzy search, category filters, and batch injection.
 */
export class AppGrid {
  private container: HTMLElement | null = null;
  private listElement: HTMLElement | null = null;
  private canvasGetter?: () => HTMLCanvasElement | null;
  private unsubs: Array<() => void> = [];

  constructor(canvasGetter?: () => HTMLCanvasElement | null) {
    this.canvasGetter = canvasGetter;
  }

  public render(): HTMLElement {
    const aside = document.createElement('aside');
    aside.id = 'app-selector-column';
    aside.className = 'w-[280px] lg:w-[340px] flex flex-col gap-4 h-full shrink-0 select-none';

    const card = document.createElement('div');
    card.className =
      'bg-glass-bg backdrop-blur-[40px] border border-glass-border rounded-xl shadow-[0_8px_30px_rgba(0,0,0,0.04)] flex-1 flex flex-col p-4 overflow-hidden';

    // 1. Search Box
    const searchWrapper = document.createElement('div');
    searchWrapper.className = 'relative mb-3';

    const searchIcon = document.createElement('span');
    searchIcon.className =
      'material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline-variant text-[20px] pointer-events-none';
    searchIcon.textContent = 'search';

    const searchInput = document.createElement('input');
    searchInput.id = 'app-search-input';
    searchInput.type = 'text';
    searchInput.placeholder = 'Search applications...';
    searchInput.className =
      'w-full bg-surface-container-lowest border border-glass-border rounded-full py-2 pl-10 pr-4 text-xs text-on-surface focus:outline-none focus:border-primary/50 transition-colors placeholder:text-on-surface-variant/70 shadow-sm';
    searchInput.addEventListener('input', (e) => {
      setAppSearch((e.target as HTMLInputElement).value);
    });

    searchWrapper.appendChild(searchIcon);
    searchWrapper.appendChild(searchInput);

    // 2. Filter Category Pills
    const filterTabs = document.createElement('div');
    filterTabs.className = 'flex gap-1.5 mb-3 overflow-x-auto pb-1 no-scrollbar';

    const filters: Array<{ type: AppFilterType; label: string }> = [
      { type: 'all', label: 'All' },
      { type: 'custom', label: 'Custom' },
      { type: 'native', label: 'Native' },
      { type: 'running', label: 'Running' },
    ];

    for (const f of filters) {
      const btn = document.createElement('button');
      btn.className = `px-3 py-1 rounded-full font-semibold text-caption whitespace-nowrap transition-colors shadow-sm cursor-pointer ${
        f.type === 'all'
          ? 'bg-primary text-on-primary'
          : 'bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container border border-glass-border'
      }`;
      btn.textContent = f.label;
      btn.setAttribute('data-filter', f.type);
      btn.addEventListener('click', () => setAppFilter(f.type));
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

    // 4. Batch Operations CTA
    const batchCtaBtn = document.createElement('button');
    batchCtaBtn.id = 'btn-batch-inject-cta';
    batchCtaBtn.className =
      'w-full py-1.5 px-3 mb-2 rounded-lg bg-primary text-on-primary font-semibold text-xs hover:opacity-90 transition-opacity flex items-center justify-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-40 disabled:pointer-events-none';
    batchCtaBtn.disabled = true;
    batchCtaBtn.innerHTML = `
      <span class="material-symbols-outlined text-[14px]">bolt</span>
      <span>Inject to Selected (<span id="batch-sel-cta-count">0</span>)</span>
    `;
    batchCtaBtn.addEventListener('click', () => this.runBatchInject());

    // 5. Batch Progress Wrapper
    const progressWrapper = document.createElement('div');
    progressWrapper.id = 'batch-progress-container';
    progressWrapper.className = 'w-full flex flex-col gap-1 mb-2 hidden';
    progressWrapper.innerHTML = `
      <div class="flex items-center justify-between text-[10px] text-on-surface-variant">
        <span id="batch-status-label" class="truncate font-medium">Injecting custom icons...</span>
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
    card.appendChild(batchCtaBtn);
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
        const countSpan = batchCtaBtn.querySelector('#batch-sel-cta-count');
        if (countSpan) countSpan.textContent = String(count);
        batchCtaBtn.disabled = count === 0;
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
      const card = new AppCard(app, this.canvasGetter);
      this.listElement.appendChild(card.render());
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
        });

        if (res.success) {
          success++;
          const currentList = $apps.get();
          const updated = currentList.map((a) => (a.path === app.path ? { ...a, has_custom_icon: true } : a));
          setApps(updated);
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
      currentAppName: '',
    });

    showToast({
      title: 'Batch Injection Complete',
      message: `Successfully updated ${success} application(s)${failed > 0 ? `, ${failed} failed` : ''}.`,
      type: failed > 0 ? 'warning' : 'success',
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
    this.unsubs.forEach((unsub) => unsub());
    this.unsubs = [];
    if (this.container && this.container.parentNode) {
      this.container.parentNode.removeChild(this.container);
      this.container = null;
    }
  }
}
