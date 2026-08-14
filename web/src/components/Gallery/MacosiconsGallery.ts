import { request } from '@/api/client';
import { injectIconApi } from '@/api/injectApi';
import { showToast } from '@/stores/toastStore';
import { $apps } from '@/stores/appStore';
import { lucideSvg, Icons } from '@/utils/icons';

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
    section.className = 'w-full max-w-5xl mx-auto px-4 py-4 flex flex-col gap-6 select-none animate-enter-fade-up';

    // 1. Search Header & Suggestions
    const header = document.createElement('div');
    header.className =
      'p-6 rounded-3xl bg-[var(--bg-card)] backdrop-blur-2xl border border-[var(--border-glass)] shadow-[var(--shadow-glass)] flex flex-col gap-4';

    const titleRow = document.createElement('div');
    titleRow.className = 'flex items-center justify-between border-b border-[var(--border-hairline)] pb-3';
    titleRow.innerHTML = `
      <div class="flex items-center gap-2.5">
        <div class="w-8 h-8 rounded-xl bg-cyan-500/15 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
          ${lucideSvg(Icons.Globe, { size: 16 })}
        </div>
        <div>
          <h2 class="text-xs font-bold text-[var(--text-primary)]">macosicons.com Cloud Explorer</h2>
          <p class="text-[11px] text-[var(--text-secondary)]">Search community-crafted Retina squircle icons and inject directly</p>
        </div>
      </div>
      <span class="px-3 py-1 rounded-full text-[10px] font-semibold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 hidden sm:inline-block">10,000+ Icons</span>
    `;

    // Search Input
    const searchWrapper = document.createElement('div');
    searchWrapper.className = 'relative flex items-center w-full';

    const searchIcon = document.createElement('span');
    searchIcon.className = 'absolute left-3.5 text-xs text-[var(--text-muted)] flex items-center';
    searchIcon.innerHTML = lucideSvg(Icons.Search, { size: 14 });

    const input = document.createElement('input');
    input.type = 'text';
    input.placeholder = 'Search cloud icons (e.g. VS Code, Figma, Slack, Spotify, Safari)...';
    input.className =
      'w-full pl-9 pr-4 py-2.5 rounded-2xl text-xs bg-[var(--bg-surface)] border border-[var(--border-hairline)] focus:border-cyan-500 focus:outline-none text-[var(--text-primary)] transition-spring shadow-inner';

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
        'px-3 py-1.5 rounded-xl text-xs font-medium bg-[var(--bg-surface)] hover:bg-[var(--bg-card-hover)] border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-cyan-400 whitespace-nowrap transition-spring cursor-pointer shadow-sm';
      chip.textContent = tag;
      chip.addEventListener('click', () => {
        if (this.searchInput) {
          this.searchInput.value = tag;
          this.searchCloud(tag);
        }
      });
      suggestionsRow.appendChild(chip);
    }

    header.appendChild(titleRow);
    header.appendChild(searchWrapper);
    header.appendChild(suggestionsRow);

    // 2. Results Grid Container
    const grid = document.createElement('div');
    grid.id = 'gallery-results-grid';
    grid.className = 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5';
    this.resultsGrid = grid;

    section.appendChild(header);
    section.appendChild(grid);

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
        <div class="col-span-full py-16 flex flex-col items-center justify-center gap-3 text-center">
          <div class="w-8 h-8 rounded-full border-2 border-cyan-500 border-t-transparent animate-spin"></div>
          <span class="text-xs text-[var(--text-secondary)]">Searching macosicons.com registry...</span>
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
        <div class="col-span-full py-12 flex flex-col items-center justify-center gap-2 text-center p-8 rounded-3xl bg-[var(--bg-card)] border border-[var(--border-hairline)]">
          <span class="text-cyan-400">${lucideSvg(Icons.Globe, { size: 32 })}</span>
          <span class="text-sm font-semibold text-[var(--text-primary)]">No cloud icons found</span>
          <span class="text-xs text-[var(--text-muted)]">Try searching for a different app name</span>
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
        'gallery-card relative p-3 rounded-2xl bg-[var(--bg-card)] backdrop-blur-xl border border-[var(--border-glass)] hover:border-cyan-500/40 shadow-sm hover:shadow-md transition-spring flex flex-col justify-between gap-2.5 select-none group';
      card.style.contain = 'paint';

      // Icon preview
      const imgBox = document.createElement('div');
      imgBox.className =
        'w-full aspect-square rounded-xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] flex items-center justify-center p-2 overflow-hidden shadow-inner group-hover:scale-[1.02] transition-transform';

      const img = document.createElement('img');
      img.src = iconUrl;
      img.alt = name;
      img.className = 'w-full h-full object-contain';
      img.loading = 'lazy';
      img.onerror = () => {
        img.style.display = 'none';
        imgBox.innerHTML = `<span class="text-[var(--text-muted)]">${lucideSvg(Icons.Box, { size: 24 })}</span>`;
      };

      imgBox.appendChild(img);

      // Meta
      const meta = document.createElement('div');
      meta.className = 'flex flex-col gap-0.5';

      const nameLabel = document.createElement('span');
      nameLabel.className = 'text-xs font-bold text-[var(--text-primary)] truncate';
      nameLabel.textContent = name;

      const authorLabel = document.createElement('span');
      authorLabel.className = 'text-[10px] text-[var(--text-muted)] truncate';
      authorLabel.textContent = `by ${author} • ${downloads} downloads`;

      meta.appendChild(nameLabel);
      meta.appendChild(authorLabel);

      // Actions row
      const actionRow = document.createElement('div');
      actionRow.className = 'flex items-center gap-1.5 pt-1.5 border-t border-[var(--border-hairline)]';

      const injectBtn = document.createElement('button');
      injectBtn.className =
        'btn-primary flex-1 py-1.5 px-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white shadow-sm transition-spring cursor-pointer flex items-center justify-center gap-1';
      injectBtn.innerHTML = `
        ${lucideSvg(Icons.Zap, { size: 12 })}
        <span>Inject</span>
      `;
      injectBtn.addEventListener('click', () => this.showAppPickerModal(name, iconUrl));

      const dlBtn = document.createElement('a');
      dlBtn.className =
        'p-1.5 px-2.5 rounded-xl text-xs font-medium bg-[var(--bg-surface)] hover:bg-[var(--bg-card-hover)] text-[var(--text-secondary)] hover:text-cyan-400 border border-[var(--border-hairline)] transition-spring flex items-center justify-center cursor-pointer';
      dlBtn.title = 'Download ICNS';
      dlBtn.innerHTML = lucideSvg(Icons.Download, { size: 12 });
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
      'fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-enter-fade';

    const modal = document.createElement('div');
    modal.className =
      'max-w-md w-full p-5 rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-glass)] shadow-[var(--shadow-glass)] flex flex-col gap-4 animate-enter-scale';

    modal.innerHTML = `
      <div class="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
        <div>
          <h3 class="text-sm font-bold text-[var(--text-primary)]">Select Target Application</h3>
          <p class="text-xs text-[var(--text-secondary)]">Inject "${iconName}" cloud icon to an installed app</p>
        </div>
        <button class="picker-close-btn w-7 h-7 rounded-full flex items-center justify-center text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] bg-[var(--bg-card)] border border-[var(--border-hairline)] cursor-pointer">
          ${lucideSvg(Icons.X, { size: 12 })}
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
        'w-full p-2 rounded-xl flex items-center justify-between text-left bg-[var(--bg-card)] hover:bg-[var(--bg-card-hover)] border border-[var(--border-hairline)] transition-spring cursor-pointer group';
      item.innerHTML = `
        <span class="text-xs font-semibold text-[var(--text-primary)] group-hover:text-cyan-400 truncate">${app.name}</span>
        <span class="text-[10px] text-cyan-400 font-mono flex items-center gap-1">${lucideSvg(Icons.Zap, { size: 10 })} Inject</span>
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
