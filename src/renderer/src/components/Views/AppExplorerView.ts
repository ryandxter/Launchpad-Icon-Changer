import { BaseComponent } from '../Common/BaseComponent';
import { AppCard } from '../Explorer/AppCard';
import { FloatingBatchBar } from '../Explorer/FloatingBatchBar';
import { ScrollToTopButton } from '../Common/ScrollToTopButton';
import {
  $apps,
  $filteredApps,
  $appFilter,
  $appSearch,
  $explorerLayout,
  $isLoadingApps,
  setAppSearch,
  setAppFilter,
  setExplorerLayout,
  selectSingleApp,
  toggleAppSelection,
  selectAppRange,
  selectAllFiltered,
  deselectAll,
  loadApps,
} from '@/stores/appStore';
import { $activeView, setActiveView } from '@/stores/uiStore';
import type { MacApp, AppFilterType, ExplorerLayoutMode } from '@/types/app';

/**
 * AppExplorerView Component
 * Main application explorer view featuring:
 * 1. Sticky top toolbar with 150ms debounced search, ⌘K focus badge, 5 category filter chips, and Grid/List layout toggle.
 * 2. GPU-contained viewport rendering 80px squircle cards (Grid) or horizontal row strips (List).
 * 3. Continuous Shift+Click range selection and ⌘+Click toggle selection.
 * 4. Sleek glass empty state with context-aware recovery actions.
 * 5. Integrated FloatingBatchBar action capsule.
 */
export class AppExplorerView extends BaseComponent {
  private searchInput: HTMLInputElement | null = null;
  private searchKbdBadge: HTMLElement | null = null;
  private searchClearBtn: HTMLButtonElement | null = null;
  private filterTabsContainer: HTMLElement | null = null;
  private countSummarySpan: HTMLElement | null = null;
  private btnGrid: HTMLButtonElement | null = null;
  private btnList: HTMLButtonElement | null = null;
  private viewportContent: HTMLElement | null = null;
  private batchBar: FloatingBatchBar | null = null;
  private scrollToTopBtn: ScrollToTopButton | null = null;

  private cardComponents: AppCard[] = [];
  private lastAnchorIndex: number | null = null;
  private searchDebounceTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    super();
  }

  public getSearchInput(): HTMLInputElement | null {
    return this.searchInput;
  }

  public getViewportContent(): HTMLElement | null {
    return this.viewportContent;
  }

  public getCardComponents(): AppCard[] {
    return this.cardComponents;
  }

  public render(): HTMLElement {
    const view = document.createElement('div');
    view.id = 'view-app-explorer';
    view.className = 'w-full h-full flex flex-col min-h-0 min-w-0 overflow-hidden relative select-none bg-app';

    // 1. Sticky Top Explorer Toolbar
    const toolbar = this.createToolbar();
    view.appendChild(toolbar);

    // 2. Scrollable Application Viewport
    const viewport = document.createElement('div');
    viewport.id = 'app-explorer-viewport';
    viewport.className =
      'flex-1 overflow-y-auto min-h-0 relative p-4 md:p-6 custom-scrollbar overscroll-contain focus:outline-none focus-visible:ring-1 focus-visible:ring-primary/30';
    viewport.setAttribute('tabindex', '0');
    viewport.setAttribute('aria-label', 'Application Explorer Catalog');

    const viewportContent = document.createElement('div');
    viewportContent.id = 'app-viewport-content';
    viewportContent.style.contain = 'paint layout';
    this.viewportContent = viewportContent;
    viewport.appendChild(viewportContent);
    view.appendChild(viewport);

    // 3. Floating Scroll to Top Helper Button
    this.scrollToTopBtn = this.registerChild(new ScrollToTopButton(viewport));
    view.appendChild(this.scrollToTopBtn.render());

    // 4. Floating Batch Action Bar
    this.batchBar = this.registerChild(new FloatingBatchBar());
    const batchBarEl = this.batchBar.render();
    view.appendChild(batchBarEl);

    this.container = view;

    // Reactivity subscriptions
    this.subscribe($filteredApps, (filtered) => {
      this.renderViewport(filtered);
      this.updateCountSummary();
    });

    this.subscribe($apps, () => {
      this.updateCountSummary();
    });

    this.subscribe($isLoadingApps, () => {
      this.renderViewport($filteredApps.get());
    });

    this.subscribe($appFilter, (activeFilter) => {
      this.updateFilterPills(activeFilter);
    });

    this.subscribe($explorerLayout, (layout) => {
      this.updateLayoutVisuals(layout);
      this.renderViewport($filteredApps.get());
    });

    // Keyboard navigation & shortcuts
    this.addEventListener(window, 'keydown', (e: Event) => {
      this.handleKeyDown(e as KeyboardEvent);
    });

    return view;
  }

  private createToolbar(): HTMLElement {
    const toolbar = document.createElement('header');
    toolbar.id = 'explorer-toolbar';
    toolbar.className =
      'w-full h-14 px-5 py-2.5 flex items-center justify-between gap-3 border-b border-glass-border bg-surface/80 backdrop-blur-[30px] shrink-0 z-20';

    // Left: Search Input Box
    const searchWrapper = document.createElement('div');
    searchWrapper.className = 'relative flex-1 max-w-[320px] min-w-[180px]';

    const searchIcon = document.createElement('span');
    searchIcon.className =
      'material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 text-[18px] pointer-events-none select-none';
    searchIcon.textContent = 'search';

    const input = document.createElement('input');
    input.id = 'app-search-input';
    input.type = 'text';
    input.placeholder = 'Search apps...';
    input.value = $appSearch.get();
    input.className =
      'w-full bg-zinc-900/80 border border-white/10 hover:border-white/20 focus:border-white/40 focus:ring-1 focus:ring-white/30 rounded-xl py-1.5 pl-9 pr-14 text-xs text-zinc-100 placeholder:text-zinc-500 outline-none transition-all shadow-inner';
    this.searchInput = input;

    // Keystroke debouncing (150ms)
    this.addEventListener(input, 'input', () => {
      const val = input.value;
      this.updateSearchClearBadge(val);
      if (this.searchDebounceTimer) {
        clearTimeout(this.searchDebounceTimer);
      }
      this.searchDebounceTimer = setTimeout(() => {
        setAppSearch(val);
      }, 150);
    });

    // ⌘K Keyboard Shortcut Badge
    const kbdBadge = document.createElement('span');
    kbdBadge.id = 'search-kbd-badge';
    kbdBadge.className =
      'absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-mono px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400 border border-white/10 pointer-events-none select-none';
    kbdBadge.textContent = '⌘K';
    this.searchKbdBadge = kbdBadge;

    // Instant Clear Button (0ms)
    const clearBtn = document.createElement('button');
    clearBtn.id = 'search-clear-btn';
    clearBtn.type = 'button';
    clearBtn.title = 'Clear search';
    clearBtn.className =
      'absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white p-0.5 rounded cursor-pointer hidden items-center justify-center';
    clearBtn.innerHTML = `<span class="material-symbols-outlined text-[16px]">close</span>`;
    this.addEventListener(clearBtn, 'click', () => {
      input.value = '';
      if (this.searchDebounceTimer) {
        clearTimeout(this.searchDebounceTimer);
      }
      setAppSearch('');
      this.updateSearchClearBadge('');
      input.focus();
    });
    this.searchClearBtn = clearBtn;

    searchWrapper.appendChild(searchIcon);
    searchWrapper.appendChild(input);
    searchWrapper.appendChild(kbdBadge);
    searchWrapper.appendChild(clearBtn);

    // Initial check for clear button
    this.updateSearchClearBadge($appSearch.get());

    // Center: Category Filter Pills
    const filterTabs = document.createElement('div');
    filterTabs.id = 'explorer-filter-chips';
    filterTabs.className = 'flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1';
    this.filterTabsContainer = filterTabs;

    const filters: Array<{ id: AppFilterType; label: string }> = [
      { id: 'all', label: 'All' },
      { id: 'custom', label: 'Custom Icons' },
      { id: 'native', label: 'Default Icons' },
      { id: 'running', label: 'Running' },
      { id: 'system', label: 'System Apps' },
    ];

    const currentFilter = $appFilter.get();
    for (const item of filters) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('data-filter', item.id);
      btn.textContent = item.label;
      btn.className =
        item.id === currentFilter
          ? 'bg-white text-zinc-950 font-semibold px-3 py-1 rounded-full text-xs shadow-sm transition-all cursor-pointer whitespace-nowrap'
          : 'bg-zinc-900/80 hover:bg-zinc-800/80 text-zinc-300 border border-white/10 px-3 py-1 rounded-full text-xs transition-colors cursor-pointer whitespace-nowrap';

      this.addEventListener(btn, 'click', () => {
        setAppFilter(item.id);
      });
      filterTabs.appendChild(btn);
    }

    // Right: Counter Summary & Layout Switcher
    const rightControls = document.createElement('div');
    rightControls.className = 'flex items-center gap-3 shrink-0';

    const countSummary = document.createElement('span');
    countSummary.id = 'app-count-summary';
    countSummary.className = 'text-xs text-zinc-400 font-medium whitespace-nowrap hidden sm:inline-block';
    this.countSummarySpan = countSummary;
    this.updateCountSummary();

    const segmented = document.createElement('div');
    segmented.className = 'flex items-center bg-zinc-900/80 border border-white/10 rounded-xl p-0.5';

    const currentLayout = $explorerLayout.get();

    const btnGrid = document.createElement('button');
    btnGrid.id = 'btn-layout-grid';
    btnGrid.type = 'button';
    btnGrid.title = 'Grid View';
    btnGrid.className = `p-1.5 rounded-lg text-xs transition-all cursor-pointer flex items-center justify-center ${
      currentLayout === 'grid' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-400 hover:text-zinc-200'
    }`;
    btnGrid.innerHTML = `<span class="material-symbols-outlined text-[16px]">grid_view</span>`;
    this.addEventListener(btnGrid, 'click', () => setExplorerLayout('grid'));
    this.btnGrid = btnGrid;

    const btnList = document.createElement('button');
    btnList.id = 'btn-layout-list';
    btnList.type = 'button';
    btnList.title = 'List View';
    btnList.className = `p-1.5 rounded-lg text-xs transition-all cursor-pointer flex items-center justify-center ${
      currentLayout === 'list' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-400 hover:text-zinc-200'
    }`;
    btnList.innerHTML = `<span class="material-symbols-outlined text-[16px]">view_list</span>`;
    this.addEventListener(btnList, 'click', () => setExplorerLayout('list'));
    this.btnList = btnList;

    segmented.appendChild(btnGrid);
    segmented.appendChild(btnList);

    rightControls.appendChild(countSummary);
    rightControls.appendChild(segmented);

    toolbar.appendChild(searchWrapper);
    toolbar.appendChild(filterTabs);
    toolbar.appendChild(rightControls);

    return toolbar;
  }

  private updateSearchClearBadge(value: string): void {
    if (!this.searchKbdBadge || !this.searchClearBtn) return;
    if (value.length > 0) {
      this.searchKbdBadge.classList.add('hidden');
      this.searchClearBtn.classList.remove('hidden');
      this.searchClearBtn.classList.add('flex');
    } else {
      this.searchKbdBadge.classList.remove('hidden');
      this.searchClearBtn.classList.add('hidden');
      this.searchClearBtn.classList.remove('flex');
    }
  }

  private updateFilterPills(activeFilter: AppFilterType): void {
    if (!this.filterTabsContainer) return;
    this.filterTabsContainer.querySelectorAll<HTMLButtonElement>('[data-filter]').forEach((b) => {
      if (b.getAttribute('data-filter') === activeFilter) {
        b.className =
          'bg-white text-zinc-950 font-semibold px-3 py-1 rounded-full text-xs shadow-sm transition-all cursor-pointer whitespace-nowrap';
      } else {
        b.className =
          'bg-zinc-900/80 hover:bg-zinc-800/80 text-zinc-300 border border-white/10 px-3 py-1 rounded-full text-xs transition-colors cursor-pointer whitespace-nowrap';
      }
    });
  }

  private updateLayoutVisuals(layout: ExplorerLayoutMode): void {
    if (this.btnGrid) {
      this.btnGrid.className = `p-1.5 rounded-lg text-xs transition-all cursor-pointer flex items-center justify-center ${
        layout === 'grid' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-400 hover:text-zinc-200'
      }`;
    }
    if (this.btnList) {
      this.btnList.className = `p-1.5 rounded-lg text-xs transition-all cursor-pointer flex items-center justify-center ${
        layout === 'list' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-400 hover:text-zinc-200'
      }`;
    }
  }

  private updateCountSummary(): void {
    if (!this.countSummarySpan) return;
    const total = $apps.get().length;
    const filtered = $filteredApps.get().length;
    this.countSummarySpan.textContent = `Showing ${filtered} of ${total} apps`;
  }

  private renderViewport(apps: readonly MacApp[] = []): void {
    if (!this.viewportContent) return;

    // Teardown previous card instances
    for (const card of this.cardComponents) {
      card.destroy();
    }
    this.cardComponents = [];
    this.viewportContent.innerHTML = '';

    const layout = $explorerLayout.get();
    if (layout === 'grid') {
      this.viewportContent.className = 'grid grid-cols-[repeat(auto-fill,minmax(210px,1fr))] gap-4';
    } else {
      this.viewportContent.className = 'flex flex-col gap-2.5';
    }

    if ($isLoadingApps.get()) {
      this.viewportContent.innerHTML = `
        <div class="col-span-full py-16 flex flex-col items-center justify-center gap-2.5 text-center text-zinc-400">
          <div class="w-7 h-7 rounded-full border-2 border-white/20 border-t-white animate-spin"></div>
          <span class="text-xs font-medium">Scanning applications...</span>
        </div>
      `;
      return;
    }

    if (!apps || apps.length === 0) {
      this.renderEmptyState();
      return;
    }

    for (let i = 0; i < apps.length; i++) {
      const app = apps[i];
      if (!app) continue;

      const card = new AppCard(app, layout, (e) => this.handleCardClick(app, i, e));
      this.cardComponents.push(card);
      this.viewportContent.appendChild(card.render());
    }
  }

  private renderEmptyState(): void {
    if (!this.viewportContent) return;

    const query = $appSearch.get().trim();
    const filter = $appFilter.get();
    const filterNames: Record<AppFilterType, string> = {
      all: 'All Applications',
      custom: 'Custom Icons',
      native: 'Default Icons',
      running: 'Running Applications',
      system: 'System Applications',
    };
    const filterLabel = filterNames[filter] || 'selected filter';

    const subtext = query
      ? `No installed applications match "${query}" under ${filterLabel}.`
      : `No installed applications found in ${filterLabel}.`;

    const emptyContainer = document.createElement('div');
    emptyContainer.id = 'explorer-empty-state';
    emptyContainer.className =
      'col-span-full max-w-[440px] w-full mx-auto my-16 p-8 rounded-2xl bg-zinc-900/60 border border-white/10 backdrop-blur-xl shadow-2xl flex flex-col items-center text-center select-none';
    emptyContainer.style.boxShadow = 'inset 0 1px 1px 0 rgba(255, 255, 255, 0.15), 0 20px 50px rgba(0, 0, 0, 0.65)';

    const iconBox = document.createElement('div');
    iconBox.className =
      'w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-zinc-400 text-[28px] mb-4 shadow-inner';
    iconBox.innerHTML = `<span class="material-symbols-outlined text-[28px]">search_off</span>`;

    const headline = document.createElement('h3');
    headline.className = 'text-base font-bold text-zinc-100 mb-1';
    headline.textContent = 'No Applications Found';

    const desc = document.createElement('p');
    desc.className = 'text-xs text-zinc-400 max-w-[320px] mb-5 leading-relaxed';
    desc.textContent = subtext;

    const actionsRow = document.createElement('div');
    actionsRow.className = 'flex items-center gap-2.5';

    const btnClear = document.createElement('button');
    btnClear.id = 'btn-empty-clear-filters';
    btnClear.type = 'button';
    btnClear.className =
      'px-3.5 py-1.5 rounded-xl bg-white text-zinc-950 font-semibold text-xs hover:opacity-90 transition-opacity shadow-sm cursor-pointer';
    btnClear.textContent = 'Clear Filters';
    this.addEventListener(btnClear, 'click', () => {
      if (this.searchInput) this.searchInput.value = '';
      if (this.searchDebounceTimer) clearTimeout(this.searchDebounceTimer);
      setAppSearch('');
      setAppFilter('all');
      this.updateSearchClearBadge('');
    });

    const btnReload = document.createElement('button');
    btnReload.id = 'btn-empty-reload-apps';
    btnReload.type = 'button';
    btnReload.className =
      'px-3.5 py-1.5 rounded-xl bg-zinc-800 text-zinc-200 hover:bg-zinc-700 font-semibold text-xs border border-white/10 transition-colors shadow-sm cursor-pointer';
    btnReload.textContent = 'Reload Apps';
    this.addEventListener(btnReload, 'click', () => {
      loadApps();
    });

    actionsRow.appendChild(btnClear);
    actionsRow.appendChild(btnReload);

    emptyContainer.appendChild(iconBox);
    emptyContainer.appendChild(headline);
    emptyContainer.appendChild(desc);
    emptyContainer.appendChild(actionsRow);

    this.viewportContent.appendChild(emptyContainer);
  }

  private handleCardClick(app: MacApp, index: number, event: MouseEvent): void {
    if (event.shiftKey && this.lastAnchorIndex !== null) {
      // Shift+Click: Select continuous range between anchor and clicked index
      selectAppRange(this.lastAnchorIndex, index);
    } else if (event.metaKey || event.ctrlKey) {
      // ⌘+Click: Toggle clicked item
      toggleAppSelection(app.path);
      this.lastAnchorIndex = index;
    } else {
      // Normal click: single selection or toggle off
      selectSingleApp(app.path);
      this.lastAnchorIndex = index;
    }
  }

  private handleKeyDown(e: KeyboardEvent): void {
    // 1. ⌘K / Ctrl+K Shortcut: Focus search input
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if ($activeView.get() !== 'explorer') {
        setActiveView('explorer');
      }
      if (this.searchInput) {
        this.searchInput.focus();
        this.searchInput.select();
      }
      return;
    }

    // 2. ⌘A / Ctrl+A Shortcut: Select all filtered apps (when search input not focused)
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'a') {
      const activeEl = document.activeElement;
      const isInput = activeEl instanceof HTMLInputElement || activeEl instanceof HTMLTextAreaElement;
      if (!isInput && $activeView.get() === 'explorer') {
        e.preventDefault();
        selectAllFiltered();
        return;
      }
    }

    // 3. Escape Shortcut: Clear search or deselect
    if (e.key === 'Escape' && $activeView.get() === 'explorer') {
      if (document.activeElement === this.searchInput) {
        if (this.searchInput) {
          this.searchInput.value = '';
          this.searchInput.blur();
        }
        if (this.searchDebounceTimer) {
          clearTimeout(this.searchDebounceTimer);
        }
        setAppSearch('');
        this.updateSearchClearBadge('');
      } else {
        deselectAll();
      }
    }
  }

  public override destroy(): void {
    if (this.searchDebounceTimer) {
      clearTimeout(this.searchDebounceTimer);
      this.searchDebounceTimer = null;
    }
    for (const card of this.cardComponents) {
      card.destroy();
    }
    this.cardComponents = [];
    this.scrollToTopBtn = null;
    super.destroy();
  }
}
