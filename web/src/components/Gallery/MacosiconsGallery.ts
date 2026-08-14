import { request } from '@/api/client';
import { injectIconApi } from '@/api/injectApi';
import { showToast } from '@/stores/toastStore';
import { $apps } from '@/stores/appStore';

export interface CloudIconResult {
  appName?: string;
  name?: string;
  app_name?: string;
  author?: string | { name: string };
  downloads?: number;
  usersCount?: number;
  icnsUrl?: string;
  url?: string;
  imageUrl?: string;
  previewUrl?: string;
}

/**
 * MacosiconsGallery Component
 * Searches and previews 10,000+ community crafted Retina icons from macosicons.com.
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
    section.className = 'w-full h-full flex flex-col gap-4 overflow-y-auto no-scrollbar select-none';

    // 1. Search Header & Suggestions Card
    const headerCard = document.createElement('div');
    headerCard.className =
      'bg-glass-bg backdrop-blur-[40px] border border-glass-border rounded-xl shadow-[0_8px_30px_rgba(0,0,0,0.04)] p-5 flex flex-col gap-4';

    const titleRow = document.createElement('div');
    titleRow.className = 'flex items-center justify-between border-b border-glass-border pb-3';
    titleRow.innerHTML = `
      <div class="flex items-center gap-2.5">
        <span class="material-symbols-outlined text-primary text-[24px]">language</span>
        <div>
          <h2 class="font-display text-lg font-bold text-on-surface">macosicons.com Cloud Gallery</h2>
          <p class="text-caption text-on-surface-variant">Browse 10,000+ community crafted macOS squircle icons</p>
        </div>
      </div>
      <span class="px-3 py-1 rounded-full text-caption font-semibold bg-primary-container text-on-primary-container border border-primary/20 hidden sm:inline-block">10,000+ Icons</span>
    `;

    // Search Box
    const searchWrapper = document.createElement('div');
    searchWrapper.className = 'relative w-full';

    const searchIcon = document.createElement('span');
    searchIcon.className =
      'material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-outline-variant text-[20px] pointer-events-none';
    searchIcon.textContent = 'search';

    const input = document.createElement('input');
    input.type = 'text';
    input.placeholder = 'Search community icons (e.g. VS Code, Figma, Slack, Spotify, Safari)...';
    input.className =
      'w-full bg-surface-container-lowest border border-glass-border rounded-full py-2.5 pl-11 pr-4 text-xs text-on-surface focus:outline-none focus:border-primary/50 transition-colors placeholder:text-on-surface-variant/70 shadow-sm';

    input.addEventListener('input', () => {
      if (this.searchDebounceTimer) clearTimeout(this.searchDebounceTimer);
      this.searchDebounceTimer = setTimeout(() => {
        this.searchCloud(input.value);
      }, 350);
    });

    this.searchInput = input;
    searchWrapper.appendChild(searchIcon);
    searchWrapper.appendChild(input);

    // Quick Search Suggestions
    const suggestionsRow = document.createElement('div');
    suggestionsRow.className = 'flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar';

    const popularTags = ['VS Code', 'Figma', 'Slack', 'Spotify', 'Notion', 'Arc', 'Xcode', 'Docker', 'Terminal'];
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
    headerCard.appendChild(searchWrapper);
    headerCard.appendChild(suggestionsRow);

    // 2. Results Grid Container Card
    const gridCard = document.createElement('div');
    gridCard.className =
      'bg-glass-bg backdrop-blur-[40px] border border-glass-border rounded-xl shadow-[0_8px_30px_rgba(0,0,0,0.04)] p-5 flex-1 flex flex-col';

    const grid = document.createElement('div');
    grid.id = 'gallery-results-grid';
    grid.className = 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3.5';
    this.resultsGrid = grid;

    gridCard.appendChild(grid);

    section.appendChild(headerCard);
    section.appendChild(gridCard);

    this.container = section;

    // Initial search
    this.searchCloud('VS Code');

    return section;
  }

  private async searchCloud(query: string): Promise<void> {
    if (!query.trim()) return;
    if (this.isLoading) return;
    this.isLoading = true;

    if (this.resultsGrid) {
      this.resultsGrid.innerHTML = `
        <div class="col-span-full py-16 flex flex-col items-center justify-center gap-3 text-center text-on-surface-variant">
          <div class="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin"></div>
          <span class="text-xs">Searching macosicons.com registry...</span>
        </div>
      `;
    }

    try {
      const endpoint = `/api/playground/search?query=${encodeURIComponent(query.trim())}`;
      const results = await request<CloudIconResult[]>(endpoint);
      this.renderResults(Array.isArray(results) ? results : []);
    } catch (err: unknown) {
      console.warn('Cloud search failed:', err);
      this.renderResults([]);
    } finally {
      this.isLoading = false;
    }
  }

  private renderResults(items: CloudIconResult[]): void {
    if (!this.resultsGrid) return;
    this.resultsGrid.innerHTML = '';

    if (items.length === 0) {
      this.resultsGrid.innerHTML = `
        <div class="col-span-full py-12 flex flex-col items-center justify-center gap-2 text-center p-8 rounded-xl bg-surface-container/50 border border-glass-border">
          <span class="material-symbols-outlined text-outline-variant text-[32px]">travel_explore</span>
          <span class="text-sm font-semibold text-on-surface">No cloud icons found</span>
          <span class="text-caption text-on-surface-variant">Try searching for a different app name</span>
        </div>
      `;
      return;
    }

    for (const item of items) {
      const name = item.appName || item.name || item.app_name || 'macOS App';
      const author = typeof item.author === 'object' && item.author !== null ? item.author.name : item.author || 'Community';
      const downloads = item.downloads || item.usersCount || 0;
      const iconUrl = item.icnsUrl || item.url || item.imageUrl || item.previewUrl || '';

      const card = document.createElement('div');
      card.className =
        'relative p-3 rounded-xl bg-surface-container-lowest/80 backdrop-blur-xl border border-glass-border hover:border-primary/40 shadow-sm transition-all duration-200 flex flex-col justify-between gap-2.5 select-none group';
      card.style.contain = 'paint';

      // Icon preview
      const imgBox = document.createElement('div');
      imgBox.className =
        'w-full aspect-square rounded-lg bg-surface-container flex items-center justify-center p-2 overflow-hidden shadow-inner group-hover:scale-[1.03] transition-transform';

      const img = document.createElement('img');
      img.src = iconUrl;
      img.alt = name;
      img.className = 'w-full h-full object-contain';
      img.loading = 'lazy';
      img.onerror = () => {
        img.style.display = 'none';
        imgBox.innerHTML = `<span class="material-symbols-outlined text-secondary text-[24px]">folder</span>`;
      };

      imgBox.appendChild(img);

      // Meta
      const meta = document.createElement('div');
      meta.className = 'flex flex-col gap-0.5';

      const nameLabel = document.createElement('span');
      nameLabel.className = 'text-xs font-bold text-on-surface truncate';
      nameLabel.textContent = name;

      const authorLabel = document.createElement('span');
      authorLabel.className = 'text-[10px] text-on-surface-variant truncate';
      authorLabel.textContent = `by ${author} • ${downloads} dl`;

      meta.appendChild(nameLabel);
      meta.appendChild(authorLabel);

      // Actions row
      const actionRow = document.createElement('div');
      actionRow.className = 'flex items-center gap-1.5 pt-1.5 border-t border-glass-border';

      const injectBtn = document.createElement('button');
      injectBtn.className =
        'flex-1 py-1.5 px-2 rounded-lg text-caption font-semibold bg-primary text-on-primary hover:opacity-90 transition-opacity cursor-pointer flex items-center justify-center gap-1 shadow-sm';
      injectBtn.innerHTML = `
        <span class="material-symbols-outlined text-[14px]">bolt</span>
        <span>Inject</span>
      `;
      injectBtn.addEventListener('click', () => this.showAppPickerModal(name, iconUrl));

      const dlBtn = document.createElement('a');
      dlBtn.className =
        'p-1.5 px-2 rounded-lg text-caption font-medium bg-surface-container hover:bg-surface-container-high text-on-surface-variant hover:text-primary border border-glass-border transition-colors flex items-center justify-center cursor-pointer';
      dlBtn.title = 'Download ICNS';
      dlBtn.innerHTML = `<span class="material-symbols-outlined text-[14px]">download</span>`;
      dlBtn.href = iconUrl;
      dlBtn.target = '_blank';
      dlBtn.rel = 'noopener noreferrer';

      actionRow.appendChild(injectBtn);
      actionRow.appendChild(dlBtn);

      card.appendChild(imgBox);
      card.appendChild(meta);
      card.appendChild(actionRow);

      this.resultsGrid.appendChild(card);
    }
  }

  private showAppPickerModal(iconName: string, iconUrl: string): void {
    const installedApps = $apps.get();

    const overlay = document.createElement('div');
    overlay.className =
      'fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md';

    const modal = document.createElement('div');
    modal.className =
      'max-w-md w-full p-5 rounded-2xl bg-surface-container-lowest border border-glass-border shadow-2xl flex flex-col gap-4';

    modal.innerHTML = `
      <div class="flex items-center justify-between border-b border-glass-border pb-3">
        <div>
          <h3 class="text-sm font-bold text-on-surface">Select Target Application</h3>
          <p class="text-caption text-on-surface-variant">Inject "${iconName}" cloud icon to an installed app</p>
        </div>
        <button class="picker-close-btn w-7 h-7 rounded-full flex items-center justify-center text-xs text-on-surface-variant hover:text-on-surface bg-surface-container border border-glass-border cursor-pointer">
          ✕
        </button>
      </div>
      <div class="max-h-60 overflow-y-auto flex flex-col gap-1.5 pr-1 no-scrollbar app-list-container">
      </div>
    `;

    const appList = modal.querySelector('.app-list-container') as HTMLElement;
    const closeBtn = modal.querySelector('.picker-close-btn');

    closeBtn?.addEventListener('click', () => {
      if (document.body.contains(overlay)) document.body.removeChild(overlay);
    });

    for (const app of installedApps) {
      const item = document.createElement('button');
      item.className =
        'w-full p-2 rounded-lg flex items-center justify-between text-left bg-surface-container/50 hover:bg-surface-container border border-glass-border transition-colors cursor-pointer group';
      item.innerHTML = `
        <span class="text-xs font-semibold text-on-surface group-hover:text-primary truncate">${app.name}</span>
        <span class="text-[10px] text-primary font-semibold flex items-center gap-1">
          <span class="material-symbols-outlined text-[12px]">bolt</span> Inject
        </span>
      `;

      item.addEventListener('click', async () => {
        if (document.body.contains(overlay)) document.body.removeChild(overlay);
        showToast({
          title: 'Injecting Icon',
          message: `Applying ${iconName} icon to ${app.name}...`,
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
              title: 'Cloud Icon Injected',
              message: `Successfully updated ${app.name}!`,
              type: 'success',
            });
          } else {
            showToast({
              title: 'Injection Failed',
              message: res.error || 'Could not inject icon',
              type: 'error',
            });
          }
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : 'Error';
          showToast({
            title: 'Error',
            message: msg,
            type: 'error',
          });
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
    if (this.searchDebounceTimer) {
      clearTimeout(this.searchDebounceTimer);
      this.searchDebounceTimer = null;
    }
    if (this.container && this.container.parentNode) {
      this.container.parentNode.removeChild(this.container);
      this.container = null;
    }
  }
}
