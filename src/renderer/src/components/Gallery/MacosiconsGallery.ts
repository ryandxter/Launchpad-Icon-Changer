import { BaseComponent } from '../Common/BaseComponent';
import { ScrollToTopButton } from '../Common/ScrollToTopButton';
import { searchMacosiconsApi, type MacosiconHit, type GalleryTabType } from '@/api/macosiconsApi';
import { showToast } from '@/stores/toastStore';
import { $apps, $selectedAppPaths } from '@/stores/appStore';
import { setActiveView, openPreviewModal } from '@/stores/uiStore';
import { LruCacheService } from '@/services/lruCacheService';
import { InjectionService } from '@/services/injectionService';

/**
 * MacosiconsGallery Component (CLOD-01, D-01, D-02, D-04)
 * High-performance browser for 10,000+ community crafted Retina icons from macosicons.com.
 * Features 3 primary discovery tabs (All, Popular, Recent), 300ms fuzzy search debounce,
 * category tag chips, memory-bounded LRU thumbnail caching, multi-resolution preview inspection,
 * and 1-Click direct Cocoa injection.
 */
export class MacosiconsGallery extends BaseComponent {
  private resultsGrid: HTMLElement | null = null;
  private searchInput: HTMLInputElement | null = null;
  private scrollToTopBtn: ScrollToTopButton | null = null;
  private currentQuery = 'VS Code';
  private activeTab: GalleryTabType = 'all';
  private activeCategory = 'All';
  private isLoading = false;
  private searchSequence = 0;
  private searchDebounceTimer: ReturnType<typeof setTimeout> | null = null;
  private lruCache = LruCacheService.getInstance();
  private appPickerOverlay: HTMLElement | null = null;
  private tabsContainer: HTMLElement | null = null;

  public render(): HTMLElement {
    const section = document.createElement('section');
    section.id = 'macosicons-gallery-section';
    section.className =
      'w-full h-full flex flex-col gap-4 overflow-y-auto overflow-x-hidden select-none min-h-0 flex-1 p-1 custom-scrollbar overscroll-contain focus:outline-none focus-visible:ring-1 focus-visible:ring-primary/30';
    section.setAttribute('tabindex', '0');
    section.setAttribute('aria-label', 'macOSIcons Community Cloud Gallery');

    // 1. Search Header & Category Filter Chips
    const headerCard = document.createElement('div');
    headerCard.className =
      'gallery-search-header bg-glass-bg backdrop-blur-[40px] border border-glass-border rounded-2xl shadow-[0_8px_30px_rgba(0,0,0,0.04)] p-5 flex flex-col gap-4 shrink-0';

    const titleRow = document.createElement('div');
    titleRow.className = 'flex items-center justify-between border-b border-glass-border pb-3 flex-wrap gap-2';
    titleRow.innerHTML = `
      <div class="flex items-center gap-2.5">
        <span class="material-symbols-outlined text-primary text-[26px]">language</span>
        <div>
          <h2 class="font-display text-lg md:text-xl font-bold text-on-surface">macosicons.com Cloud Gallery</h2>
          <p class="text-xs text-on-surface-variant">Browse 10,000+ community crafted macOS squircle icons with 1-click injection</p>
        </div>
      </div>
      <div class="flex items-center gap-2">
        <div id="gallery-segmented-tabs" class="flex items-center bg-surface-container-lowest border border-glass-border rounded-xl p-0.5">
          <button type="button" data-gallery-tab="all" class="px-3 py-1 rounded-lg text-xs font-semibold bg-primary text-on-primary shadow-xs transition-all cursor-pointer">
            All Icons
          </button>
          <button type="button" data-gallery-tab="popular" class="px-3 py-1 rounded-lg text-xs font-medium text-on-surface-variant hover:text-on-surface transition-all cursor-pointer">
            Popular
          </button>
          <button type="button" data-gallery-tab="recent" class="px-3 py-1 rounded-lg text-xs font-medium text-on-surface-variant hover:text-on-surface transition-all cursor-pointer">
            Recent
          </button>
        </div>
        <span class="px-3 py-1 rounded-full text-caption font-semibold bg-primary-container text-on-primary-container border border-primary/20 hidden sm:inline-block">10,000+ Icons</span>
      </div>
    `;

    const tabsContainer = titleRow.querySelector('#gallery-segmented-tabs') as HTMLElement;
    this.tabsContainer = tabsContainer;
    if (tabsContainer) {
      tabsContainer.querySelectorAll<HTMLButtonElement>('button[data-gallery-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const tab = btn.getAttribute('data-gallery-tab') as GalleryTabType;
          if (tab && this.activeTab !== tab) {
            this.activeTab = tab;
            this.updateTabStyles();
            this.searchCloud(this.currentQuery);
          }
        });
      });
    }

    // Search Box Form
    const searchForm = document.createElement('div');
    searchForm.className = 'flex items-center gap-2 w-full';

    const searchWrapper = document.createElement('div');
    searchWrapper.className = 'relative flex-1';

    const searchIcon = document.createElement('span');
    searchIcon.className =
      'material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-outline-variant text-[20px] pointer-events-none';
    searchIcon.textContent = 'search';

    const input = document.createElement('input');
    input.id = 'macosicons-search-input';
    input.type = 'text';
    input.value = this.currentQuery;
    input.placeholder = 'Search community icons (e.g. VS Code, Figma, Slack, Spotify, Safari, Arc, Docker)...';
    input.className =
      'w-full bg-surface-container-lowest border border-glass-border rounded-full py-2.5 pl-11 pr-9 text-xs text-on-surface focus:outline-none focus:border-primary/50 transition-colors placeholder:text-on-surface-variant/70 shadow-sm';

    // Clear search button
    const clearBtn = document.createElement('button');
    clearBtn.className =
      'absolute right-3 top-1/2 -translate-y-1/2 text-xs text-outline-variant hover:text-on-surface cursor-pointer hidden';
    clearBtn.innerHTML = '✕';
    clearBtn.title = 'Clear search';

    clearBtn.addEventListener('click', () => {
      input.value = '';
      clearBtn.classList.add('hidden');
      this.searchCloud('');
    });

    input.addEventListener('input', () => {
      if (input.value.trim().length > 0) {
        clearBtn.classList.remove('hidden');
      } else {
        clearBtn.classList.add('hidden');
      }
      if (this.searchDebounceTimer) clearTimeout(this.searchDebounceTimer);
      this.searchDebounceTimer = setTimeout(() => {
        this.searchCloud(input.value);
      }, 300);
    });

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        if (this.searchDebounceTimer) clearTimeout(this.searchDebounceTimer);
        this.searchCloud(input.value);
      }
    });

    this.searchInput = input;
    searchWrapper.appendChild(searchIcon);
    searchWrapper.appendChild(input);
    searchWrapper.appendChild(clearBtn);

    const searchBtn = document.createElement('button');
    searchBtn.id = 'btn-gallery-search-submit';
    searchBtn.className =
      'px-5 py-2.5 rounded-full text-xs font-semibold bg-primary text-on-primary hover:opacity-90 transition-opacity shadow-sm cursor-pointer flex items-center gap-1.5 shrink-0';
    searchBtn.innerHTML = `
      <span class="material-symbols-outlined text-[16px]">search</span>
      <span>Search</span>
    `;
    searchBtn.addEventListener('click', () => {
      this.searchCloud(input.value);
    });

    searchForm.appendChild(searchWrapper);
    searchForm.appendChild(searchBtn);

    // Tag & Category Filter Chips
    const chipsContainer = document.createElement('div');
    chipsContainer.className = 'flex flex-col gap-2';

    const categoryRow = document.createElement('div');
    categoryRow.className = 'flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar gallery-category-chips';

    const categories = [
      'All',
      'Apps',
      'Games',
      'Minimal',
      'Retro',
      'Developer',
      'Creative',
      'Top Downloads',
      'VS Code',
      'Figma',
      'Slack',
      'Spotify',
    ];

    for (const cat of categories) {
      const chip = document.createElement('button');
      chip.setAttribute('data-category-chip', cat);
      chip.className =
        cat === this.activeCategory
          ? 'px-3 py-1 rounded-full text-caption font-semibold bg-primary-container text-on-primary-container border border-primary/30 whitespace-nowrap transition-colors cursor-pointer shadow-xs'
          : 'px-3 py-1 rounded-full text-caption font-medium bg-surface-container-lowest hover:bg-surface-container border border-glass-border text-on-surface-variant hover:text-primary whitespace-nowrap transition-colors cursor-pointer shadow-xs';
      chip.textContent = cat;

      chip.addEventListener('click', () => {
        this.activeCategory = cat;
        categoryRow.querySelectorAll('[data-category-chip]').forEach((c) => {
          if (c.getAttribute('data-category-chip') === cat) {
            c.className =
              'px-3 py-1 rounded-full text-caption font-semibold bg-primary-container text-on-primary-container border border-primary/30 whitespace-nowrap transition-colors cursor-pointer shadow-xs';
          } else {
            c.className =
              'px-3 py-1 rounded-full text-caption font-medium bg-surface-container-lowest hover:bg-surface-container border border-glass-border text-on-surface-variant hover:text-primary whitespace-nowrap transition-colors cursor-pointer shadow-xs';
          }
        });

        const targetQuery = cat === 'All' ? '' : cat;
        if (this.searchInput) {
          this.searchInput.value = targetQuery;
        }
        this.searchCloud(targetQuery);
      });

      categoryRow.appendChild(chip);
    }

    chipsContainer.appendChild(categoryRow);

    headerCard.appendChild(titleRow);
    headerCard.appendChild(searchForm);
    headerCard.appendChild(chipsContainer);

    // 2. High-Resolution Card Grid Container
    const gridCard = document.createElement('div');
    gridCard.className =
      'bg-glass-bg backdrop-blur-[40px] border border-glass-border rounded-2xl shadow-[0_8px_30px_rgba(0,0,0,0.04)] p-5 flex-1 flex flex-col min-h-0';

    const grid = document.createElement('div');
    grid.id = 'gallery-results-grid';
    grid.className = 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4';
    this.resultsGrid = grid;

    gridCard.appendChild(grid);

    section.appendChild(headerCard);
    section.appendChild(gridCard);

    // 3. Floating Scroll to Top Helper Button
    this.scrollToTopBtn = this.registerChild(new ScrollToTopButton(section));
    section.appendChild(this.scrollToTopBtn.render());

    this.container = section;

    // Initial search
    this.searchCloud(this.currentQuery);

    return section;
  }

  private updateTabStyles(): void {
    if (!this.tabsContainer) return;
    this.tabsContainer.querySelectorAll<HTMLButtonElement>('button[data-gallery-tab]').forEach((btn) => {
      const tab = btn.getAttribute('data-gallery-tab');
      if (tab === this.activeTab) {
        btn.className =
          'px-3 py-1 rounded-lg text-xs font-semibold bg-primary text-on-primary shadow-xs transition-all cursor-pointer';
      } else {
        btn.className =
          'px-3 py-1 rounded-lg text-xs font-medium text-on-surface-variant hover:text-on-surface transition-all cursor-pointer';
      }
    });
  }

  public async searchCloud(query: string): Promise<void> {
    const q = (query || '').trim();
    this.currentQuery = q;
    const seq = ++this.searchSequence;
    this.isLoading = true;

    if (this.resultsGrid) {
      this.resultsGrid.innerHTML = `
        <div class="col-span-full py-16 flex flex-col items-center justify-center gap-3 text-center text-on-surface-variant">
          <div class="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin"></div>
          <span class="text-xs font-semibold">Searching 10,000+ community icons...</span>
        </div>
      `;
    }

    try {
      const hits = await searchMacosiconsApi(q || 'vscode', {
        tab: this.activeTab,
        category: this.activeCategory,
      });
      if (seq !== this.searchSequence) return;
      this.renderResults(hits);
    } catch (err: unknown) {
      if (seq !== this.searchSequence) return;
      console.warn('Cloud search failed:', err);
      const fallbackHits = await searchMacosiconsApi('', {
        tab: this.activeTab,
        category: this.activeCategory,
      });
      this.renderResults(fallbackHits);
    } finally {
      if (seq === this.searchSequence) {
        this.isLoading = false;
      }
    }
  }

  private renderResults(items: MacosiconHit[]): void {
    if (!this.resultsGrid) return;
    this.resultsGrid.innerHTML = '';

    if (items.length === 0) {
      this.resultsGrid.innerHTML = `
        <div class="col-span-full py-12 flex flex-col items-center justify-center gap-2 text-center p-8 rounded-xl bg-surface-container/50 border border-glass-border">
          <span class="material-symbols-outlined text-outline-variant text-[32px]">travel_explore</span>
          <span class="text-sm font-semibold text-on-surface">No cloud icons found</span>
          <span class="text-caption text-on-surface-variant">Try searching for a different application name or select another category</span>
        </div>
      `;
      return;
    }

    for (const item of items) {
      const name = item.appName || 'macOS App';
      const author = item.author || 'Community';
      const downloads = item.downloads || 0;
      const previewUrl = item.previewUrl || item.icnsUrl;
      const icnsUrl = item.icnsUrl || previewUrl;

      // LRU Cache check for fast re-scroll rendering
      let effectivePreview = previewUrl;
      if (this.lruCache.has(item.id)) {
        effectivePreview = this.lruCache.get(item.id) || previewUrl;
      } else if (previewUrl) {
        this.lruCache.set(item.id, previewUrl, 51200);
      }

      const card = document.createElement('div');
      card.className =
        'gallery-card flex flex-col justify-between gap-3 p-3.5 rounded-2xl bg-surface-container-lowest/90 backdrop-blur-xl border border-glass-border hover:border-primary/50 shadow-sm hover:shadow-md transition-all duration-200 group select-none min-w-0';
      card.style.contain = 'paint layout';

      // 1:1 Aspect ratio thumbnail squircle container
      const imgBox = document.createElement('div');
      imgBox.className =
        'w-full aspect-square rounded-xl bg-surface-container flex items-center justify-center p-3 overflow-hidden shadow-inner group-hover:scale-[1.02] transition-transform cursor-pointer';
      imgBox.title = 'Click to inspect in multi-resolution preview';
      imgBox.addEventListener('click', () => {
        openPreviewModal(item);
      });

      const img = document.createElement('img');
      img.src = effectivePreview;
      img.alt = name;
      img.className = 'w-full h-full object-contain drop-shadow-md pointer-events-none';
      img.loading = 'lazy';
      img.onerror = () => {
        img.style.display = 'none';
        imgBox.innerHTML = `<span class="material-symbols-outlined text-secondary text-[28px]">palette</span>`;
      };

      imgBox.appendChild(img);

      // Meta labels (App title + author badge + downloads count)
      const meta = document.createElement('div');
      meta.className = 'flex flex-col gap-0.5 min-w-0 w-full';

      const nameLabel = document.createElement('span');
      nameLabel.className = 'text-xs font-bold text-on-surface truncate block w-full cursor-pointer hover:text-primary';
      nameLabel.textContent = name;
      nameLabel.addEventListener('click', () => {
        openPreviewModal(item);
      });

      const authorLabel = document.createElement('div');
      authorLabel.className =
        'text-[10px] text-on-surface-variant/80 truncate flex items-center justify-between w-full';

      const bySpan = document.createElement('span');
      bySpan.className = 'truncate';
      bySpan.textContent = `by ${author}`;

      const dlSpan = document.createElement('span');
      dlSpan.className =
        'shrink-0 font-mono text-[9px] px-1.5 py-0.5 rounded bg-surface-container text-on-surface-variant font-semibold';
      dlSpan.textContent = `${downloads.toLocaleString()} dl`;

      authorLabel.appendChild(bySpan);
      authorLabel.appendChild(dlSpan);

      meta.appendChild(nameLabel);
      meta.appendChild(authorLabel);

      // Action row: 1-Click Inject, Send to Studio, Inspect, Download
      const actionRow = document.createElement('div');
      actionRow.className = 'flex items-center gap-1.5 pt-2 border-t border-glass-border/70 w-full';

      // 1-Click Direct Inject Button
      const injectBtn = document.createElement('button');
      injectBtn.className =
        'btn-gallery-inject flex-1 py-1.5 px-2 rounded-lg text-[11px] font-semibold bg-primary text-on-primary hover:opacity-90 transition-opacity cursor-pointer flex items-center justify-center gap-1 shadow-sm';
      injectBtn.innerHTML = `
        <span class="material-symbols-outlined text-[14px]">bolt</span>
        <span>Inject</span>
      `;
      injectBtn.addEventListener('click', () => this.handleDirectInject(item));

      // Multi-Res Preview Inspect Button
      const inspectBtn = document.createElement('button');
      inspectBtn.className =
        'p-1.5 px-2 rounded-lg text-[11px] font-medium bg-surface-container hover:bg-surface-container-high text-on-surface hover:text-primary border border-glass-border transition-colors flex items-center justify-center cursor-pointer shadow-sm';
      inspectBtn.title = 'Inspect Multi-Resolution Ladder';
      inspectBtn.innerHTML = `<span class="material-symbols-outlined text-[14px]">zoom_in</span>`;
      inspectBtn.addEventListener('click', () => openPreviewModal(item));

      // Download ICNS Button
      const dlBtn = document.createElement('a');
      dlBtn.className =
        'p-1.5 px-2 rounded-lg text-[11px] font-medium bg-surface-container hover:bg-surface-container-high text-on-surface hover:text-primary border border-glass-border transition-colors flex items-center justify-center cursor-pointer shadow-sm';
      dlBtn.title = 'Download .ICNS Bundle';
      dlBtn.innerHTML = `<span class="material-symbols-outlined text-[14px]">download</span>`;
      dlBtn.href = icnsUrl;
      dlBtn.download = `${name.toLowerCase().replace(/\s+/g, '_')}.icns`;
      dlBtn.target = '_blank';
      dlBtn.rel = 'noopener noreferrer';

      actionRow.appendChild(injectBtn);
      actionRow.appendChild(inspectBtn);
      actionRow.appendChild(dlBtn);

      card.appendChild(imgBox);
      card.appendChild(meta);
      card.appendChild(actionRow);

      this.resultsGrid.appendChild(card);
    }
  }

  private async handleDirectInject(icon: MacosiconHit): Promise<void> {
    const selectedPaths = Array.from($selectedAppPaths.get());
    const installedApps = $apps.get();

    if (selectedPaths.length > 0) {
      const targetApp = installedApps.find((a) => selectedPaths.includes(a.path));
      if (targetApp) {
        showToast({
          title: 'Injecting Icon',
          message: `Applying "${icon.appName}" from macosicons.com to ${targetApp.name}...`,
          type: 'info',
        });

        await InjectionService.injectIcon(
          {
            appPath: targetApp.path,
            appName: targetApp.name,
            bundleId: targetApp.bundle_id,
            category: targetApp.category,
          },
          {
            iconUrl: icon.icnsUrl || icon.previewUrl,
          },
          { sourceName: 'cloud' }
        );
        return;
      }
    }

    // Otherwise, show target app selection modal
    this.showAppPickerModal(icon);
  }

  private showAppPickerModal(icon: MacosiconHit): void {
    const installedApps = $apps.get();

    const overlay = document.createElement('div');
    overlay.className =
      'fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-enter-scale';

    const modal = document.createElement('div');
    modal.className =
      'max-w-md w-full p-5 rounded-2xl bg-surface-container-lowest border border-glass-border shadow-2xl flex flex-col gap-4';

    const modalHeader = document.createElement('div');
    modalHeader.className = 'flex items-center justify-between border-b border-glass-border pb-3';

    const headerTextWrap = document.createElement('div');
    const headerTitle = document.createElement('h3');
    headerTitle.className = 'text-sm font-bold text-on-surface';
    headerTitle.textContent = 'Select Target Application';

    const headerSubtitle = document.createElement('p');
    headerSubtitle.className = 'text-caption text-on-surface-variant truncate';
    headerSubtitle.textContent = `Choose which installed app receives "${icon.appName}"`;

    headerTextWrap.appendChild(headerTitle);
    headerTextWrap.appendChild(headerSubtitle);

    const closeBtn = document.createElement('button');
    closeBtn.className =
      'picker-close-btn w-7 h-7 rounded-full flex items-center justify-center text-xs text-on-surface-variant hover:text-on-surface bg-surface-container border border-glass-border cursor-pointer';
    closeBtn.textContent = '✕';
    closeBtn.addEventListener('click', () => {
      if (document.body.contains(overlay)) document.body.removeChild(overlay);
      this.appPickerOverlay = null;
    });

    modalHeader.appendChild(headerTextWrap);
    modalHeader.appendChild(closeBtn);

    const appList = document.createElement('div');
    appList.className =
      'max-h-64 overflow-y-auto flex flex-col gap-1.5 pr-1 custom-scrollbar overscroll-contain app-list-container';

    modal.appendChild(modalHeader);
    modal.appendChild(appList);

    for (const app of installedApps) {
      const item = document.createElement('button');
      item.className =
        'w-full p-2.5 rounded-lg flex items-center justify-between text-left bg-surface-container/50 hover:bg-surface-container border border-glass-border transition-colors cursor-pointer group';

      const appNameSpan = document.createElement('span');
      appNameSpan.className = 'text-xs font-semibold text-on-surface group-hover:text-primary truncate';
      appNameSpan.textContent = app.name;

      const injectBadge = document.createElement('span');
      injectBadge.className = 'text-[10px] text-primary font-semibold flex items-center gap-1 shrink-0';
      injectBadge.innerHTML = `<span class="material-symbols-outlined text-[12px]">bolt</span> Inject`;

      item.appendChild(appNameSpan);
      item.appendChild(injectBadge);

      item.addEventListener('click', async () => {
        if (document.body.contains(overlay)) document.body.removeChild(overlay);
        this.appPickerOverlay = null;

        showToast({
          title: 'Injecting Icon',
          message: `Applying "${icon.appName}" to ${app.name}...`,
          type: 'info',
        });

        await InjectionService.injectIcon(
          {
            appPath: app.path,
            appName: app.name,
            bundleId: app.bundle_id,
            category: app.category,
          },
          {
            iconUrl: icon.icnsUrl || icon.previewUrl,
          },
          { sourceName: 'cloud' }
        );
      });

      appList.appendChild(item);
    }

    modal.addEventListener('click', (e) => e.stopPropagation());
    overlay.addEventListener('click', () => {
      if (document.body.contains(overlay)) document.body.removeChild(overlay);
      this.appPickerOverlay = null;
    });

    overlay.appendChild(modal);
    this.appPickerOverlay = overlay;
    document.body.appendChild(overlay);
  }

  public override destroy(): void {
    if (this.searchDebounceTimer) {
      clearTimeout(this.searchDebounceTimer);
      this.searchDebounceTimer = null;
    }
    if (this.appPickerOverlay && document.body.contains(this.appPickerOverlay)) {
      document.body.removeChild(this.appPickerOverlay);
      this.appPickerOverlay = null;
    }
    this.scrollToTopBtn = null;
    super.destroy();
  }
}
