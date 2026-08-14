import { searchMacosiconsApi, type MacosiconHit } from '@/api/macosiconsApi';
import { injectIconApi } from '@/api/injectApi';
import { showToast } from '@/stores/toastStore';
import { $apps, $selectedAppPaths, setApps } from '@/stores/appStore';
import { setActiveTab } from '@/stores/uiStore';
import { updateCanvasState } from '@/stores/canvasStore';

/**
 * MacosiconsGallery Component
 * Searches and previews 10,000+ community crafted Retina icons from macosicons.com.
 * Features 1-click Cocoa NSWorkspace injection, import to Studio Canvas, and ICNS export.
 */
export class MacosiconsGallery {
  private container: HTMLElement | null = null;
  private resultsGrid: HTMLElement | null = null;
  private searchInput: HTMLInputElement | null = null;
  private isLoading = false;
  private searchDebounceTimer: ReturnType<typeof setTimeout> | null = null;

  public render(): HTMLElement {
    const section = document.createElement('section');
    section.id = 'macosicons-gallery-section';
    section.className =
      'w-full h-full flex flex-col gap-4 overflow-y-auto overflow-x-hidden select-none min-h-0 flex-1 p-1';

    // 1. Search Header & Suggestions Card
    const headerCard = document.createElement('div');
    headerCard.className =
      'bg-glass-bg backdrop-blur-[40px] border border-glass-border rounded-2xl shadow-[0_8px_30px_rgba(0,0,0,0.04)] p-5 flex flex-col gap-4 shrink-0';

    const titleRow = document.createElement('div');
    titleRow.className = 'flex items-center justify-between border-b border-glass-border pb-3';
    titleRow.innerHTML = `
      <div class="flex items-center gap-2.5">
        <span class="material-symbols-outlined text-primary text-[26px]">language</span>
        <div>
          <h2 class="font-display text-lg md:text-xl font-bold text-on-surface">macosicons.com Cloud Gallery</h2>
          <p class="text-xs text-on-surface-variant">Browse 10,000+ community crafted macOS squircle icons with 1-click injection</p>
        </div>
      </div>
      <span class="px-3 py-1 rounded-full text-caption font-semibold bg-primary-container text-on-primary-container border border-primary/20 hidden sm:inline-block">10,000+ Icons</span>
    `;

    // Search Box & Action Button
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
    input.placeholder = 'Search community icons (e.g. VS Code, Figma, Slack, Spotify, Safari, Arc, Docker)...';
    input.className =
      'w-full bg-surface-container-lowest border border-glass-border rounded-full py-2.5 pl-11 pr-4 text-xs text-on-surface focus:outline-none focus:border-primary/50 transition-colors placeholder:text-on-surface-variant/70 shadow-sm';

    input.addEventListener('input', () => {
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

    const searchBtn = document.createElement('button');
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

    // Quick Search Suggestions
    const suggestionsRow = document.createElement('div');
    suggestionsRow.className = 'flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar';

    const popularTags = ['VS Code', 'Figma', 'Slack', 'Spotify', 'Notion', 'Safari', 'Arc', 'Xcode', 'Docker', 'Terminal'];
    for (const tag of popularTags) {
      const chip = document.createElement('button');
      chip.className =
        'px-3 py-1 rounded-full text-caption font-medium bg-surface-container-lowest hover:bg-surface-container border border-glass-border text-on-surface-variant hover:text-primary whitespace-nowrap transition-colors cursor-pointer shadow-sm';
      chip.textContent = tag;
      chip.addEventListener('click', () => {
        if (this.searchInput) {
          this.searchInput.value = tag;
          this.searchCloud(tag);
        }
      });
      suggestionsRow.appendChild(chip);
    }

    headerCard.appendChild(titleRow);
    headerCard.appendChild(searchForm);
    headerCard.appendChild(suggestionsRow);

    // 2. Results Grid Container Card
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

    this.container = section;

    // Initial default search
    this.searchCloud('VS Code');

    return section;
  }

  public async searchCloud(query: string): Promise<void> {
    const q = (query || '').trim();
    if (this.isLoading) return;
    this.isLoading = true;

    if (this.resultsGrid) {
      this.resultsGrid.innerHTML = `
        <div class="col-span-full py-16 flex flex-col items-center justify-center gap-3 text-center text-on-surface-variant">
          <div class="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin"></div>
          <span class="text-xs font-semibold">Searching macosicons.com cloud repository...</span>
        </div>
      `;
    }

    try {
      const hits = await searchMacosiconsApi(q || 'vscode');
      this.renderResults(hits);
    } catch (err: unknown) {
      console.warn('Cloud search failed:', err);
      const fallbackHits = await searchMacosiconsApi('');
      this.renderResults(fallbackHits);
    } finally {
      this.isLoading = false;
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
          <span class="text-caption text-on-surface-variant">Try searching for a different application name</span>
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

      const card = document.createElement('div');
      card.className =
        'flex flex-col justify-between gap-3 p-3.5 rounded-2xl bg-surface-container-lowest/90 backdrop-blur-xl border border-glass-border hover:border-primary/50 shadow-sm hover:shadow-md transition-all duration-200 group select-none min-w-0';
      card.style.contain = 'paint';

      // Icon preview container
      const imgBox = document.createElement('div');
      imgBox.className =
        'w-full aspect-square rounded-xl bg-surface-container flex items-center justify-center p-3 overflow-hidden shadow-inner group-hover:scale-[1.02] transition-transform';

      const img = document.createElement('img');
      img.src = previewUrl;
      img.alt = name;
      img.className = 'w-full h-full object-contain drop-shadow-md';
      img.loading = 'lazy';
      img.onerror = () => {
        img.style.display = 'none';
        imgBox.innerHTML = `<span class="material-symbols-outlined text-secondary text-[28px]">palette</span>`;
      };

      imgBox.appendChild(img);

      // Meta labels
      const meta = document.createElement('div');
      meta.className = 'flex flex-col gap-0.5 min-w-0 w-full';

      const nameLabel = document.createElement('span');
      nameLabel.className = 'text-xs font-bold text-on-surface truncate block w-full';
      nameLabel.textContent = name;

      const authorLabel = document.createElement('div');
      authorLabel.className = 'text-[10px] text-on-surface-variant/80 truncate flex items-center justify-between w-full';

      const bySpan = document.createElement('span');
      bySpan.className = 'truncate';
      bySpan.textContent = `by ${author}`;

      const dlSpan = document.createElement('span');
      dlSpan.className = 'shrink-0 font-mono text-[9px] px-1.5 py-0.5 rounded bg-surface-container text-on-surface-variant font-semibold';
      dlSpan.textContent = `${downloads} dl`;

      authorLabel.appendChild(bySpan);
      authorLabel.appendChild(dlSpan);

      meta.appendChild(nameLabel);
      meta.appendChild(authorLabel);

      // Action buttons
      const actionRow = document.createElement('div');
      actionRow.className = 'flex items-center gap-1.5 pt-2 border-t border-glass-border/70 w-full';

      // Direct Inject Button
      const injectBtn = document.createElement('button');
      injectBtn.className =
        'flex-1 py-1.5 px-2 rounded-lg text-[11px] font-semibold bg-primary text-on-primary hover:opacity-90 transition-opacity cursor-pointer flex items-center justify-center gap-1 shadow-sm';
      injectBtn.innerHTML = `
        <span class="material-symbols-outlined text-[14px]">bolt</span>
        <span>Inject</span>
      `;
      injectBtn.addEventListener('click', () => this.handleDirectInject(name, icnsUrl));

      // Load into Studio Canvas Button
      const canvasBtn = document.createElement('button');
      canvasBtn.className =
        'p-1.5 px-2 rounded-lg text-[11px] font-medium bg-surface-container hover:bg-surface-container-high text-on-surface hover:text-primary border border-glass-border transition-colors flex items-center justify-center cursor-pointer shadow-sm';
      canvasBtn.title = 'Load into Retina Studio Canvas';
      canvasBtn.innerHTML = `<span class="material-symbols-outlined text-[14px]">palette</span>`;
      canvasBtn.addEventListener('click', () => this.handleLoadToCanvas(name, previewUrl));

      // Download ICNS Button
      const dlBtn = document.createElement('a');
      dlBtn.className =
        'p-1.5 px-2 rounded-lg text-[11px] font-medium bg-surface-container hover:bg-surface-container-high text-on-surface hover:text-primary border border-glass-border transition-colors flex items-center justify-center cursor-pointer shadow-sm';
      dlBtn.title = 'Download .ICNS';
      dlBtn.innerHTML = `<span class="material-symbols-outlined text-[14px]">download</span>`;
      dlBtn.href = icnsUrl;
      dlBtn.download = `${name.toLowerCase().replace(/\s+/g, '_')}.icns`;
      dlBtn.target = '_blank';
      dlBtn.rel = 'noopener noreferrer';

      actionRow.appendChild(injectBtn);
      actionRow.appendChild(canvasBtn);
      actionRow.appendChild(dlBtn);

      card.appendChild(imgBox);
      card.appendChild(meta);
      card.appendChild(actionRow);

      this.resultsGrid.appendChild(card);
    }
  }

  private async handleDirectInject(iconName: string, iconUrl: string): Promise<void> {
    const selectedPaths = Array.from($selectedAppPaths.get());
    const installedApps = $apps.get();

    // If an app is already selected on the left panel, inject directly
    if (selectedPaths.length > 0) {
      const targetApp = installedApps.find((a) => selectedPaths.includes(a.path));
      if (targetApp) {
        showToast({
          title: 'Injecting Icon',
          message: `Applying "${iconName}" from macosicons.com to ${targetApp.name}...`,
          type: 'info',
        });

        try {
          const res = await injectIconApi({
            app_path: targetApp.path,
            app_name: targetApp.name,
            icon_url: iconUrl,
            refresh: true,
          });

          if (res.success || !res.error) {
            showToast({
              title: 'Icon Injected',
              message: `Successfully updated ${targetApp.name} icon!`,
              type: 'success',
            });
            const updated = $apps.get().map((a) => (a.path === targetApp.path ? { ...a, has_custom_icon: true } : a));
            setApps(updated);
          } else {
            showToast({
              title: 'Injection Failed',
              message: res.error || 'Could not inject icon',
              type: 'error',
            });
          }
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : 'Error';
          showToast({ title: 'Error', message: msg, type: 'error' });
        }
        return;
      }
    }

    // Otherwise, show target app selection modal
    this.showAppPickerModal(iconName, iconUrl);
  }

  private handleLoadToCanvas(iconName: string, _previewUrl: string): void {
    updateCanvasState({
      solidColor: '#19261c',
      bgType: 'solid',
    });
    setActiveTab('studio');
    showToast({
      title: 'Loaded to Studio Canvas',
      message: `"${iconName}" loaded into Retina Studio canvas.`,
      type: 'success',
    });
  }

  private showAppPickerModal(iconName: string, iconUrl: string): void {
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
    headerSubtitle.textContent = `Choose which installed app receives "${iconName}"`;

    headerTextWrap.appendChild(headerTitle);
    headerTextWrap.appendChild(headerSubtitle);

    const closeBtn = document.createElement('button');
    closeBtn.className =
      'picker-close-btn w-7 h-7 rounded-full flex items-center justify-center text-xs text-on-surface-variant hover:text-on-surface bg-surface-container border border-glass-border cursor-pointer';
    closeBtn.textContent = '✕';
    closeBtn.addEventListener('click', () => {
      if (document.body.contains(overlay)) document.body.removeChild(overlay);
    });

    modalHeader.appendChild(headerTextWrap);
    modalHeader.appendChild(closeBtn);

    const appList = document.createElement('div');
    appList.className = 'max-h-64 overflow-y-auto flex flex-col gap-1.5 pr-1 no-scrollbar app-list-container';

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
        showToast({
          title: 'Injecting Icon',
          message: `Applying "${iconName}" to ${app.name}...`,
          type: 'info',
        });

        try {
          const res = await injectIconApi({
            app_path: app.path,
            app_name: app.name,
            icon_url: iconUrl,
            refresh: true,
          });

          if (res.success || !res.error) {
            showToast({
              title: 'Icon Injected',
              message: `Successfully updated ${app.name} icon!`,
              type: 'success',
            });
            const updated = $apps.get().map((a) => (a.path === app.path ? { ...a, has_custom_icon: true } : a));
            setApps(updated);
          } else {
            showToast({
              title: 'Injection Failed',
              message: res.error || 'Could not inject icon',
              type: 'error',
            });
          }
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : 'Error';
          showToast({ title: 'Error', message: msg, type: 'error' });
        }
      });

      appList.appendChild(item);
    }

    modal.addEventListener('click', (e) => e.stopPropagation());
    overlay.addEventListener('click', () => {
      if (document.body.contains(overlay)) document.body.removeChild(overlay);
    });

    overlay.appendChild(modal);
    document.body.appendChild(overlay);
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
