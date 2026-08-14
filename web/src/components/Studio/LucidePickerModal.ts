import { $activeModal, closeModal } from '@/stores/uiStore';
import { setIcon } from '@/stores/canvasStore';
import { showToast } from '@/stores/toastStore';
import { lucideSvg, Icons } from '@/utils/icons';

interface LucideIconItem {
  name: string;
  svgPath: string;
  category?: string;
  tags?: string[];
}

/**
 * LucidePickerModal Component
 * Searchable browser modal for 1,500+ Lucide vector icons.
 */
export class LucidePickerModal {
  private modalOverlay: HTMLElement | null = null;
  private iconGrid: HTMLElement | null = null;
  private searchInput: HTMLInputElement | null = null;
  private activeCategory = 'all';
  private icons: LucideIconItem[] = [];
  private isLoaded = false;
  private unsub: (() => void) | null = null;

  public render(): HTMLElement {
    const overlay = document.createElement('div');
    overlay.id = 'lucide-picker-portal';
    overlay.className =
      'fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xl transition-all duration-300 opacity-0 pointer-events-none';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'Lucide Vector Icon Palette');

    // Close when clicking overlay backdrop
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        closeModal();
      }
    });

    const card = document.createElement('div');
    card.className =
      'max-w-2xl w-full max-h-[85vh] flex flex-col rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-glass)] shadow-[var(--shadow-glass)] overflow-hidden animate-enter-fade-up';

    // Header
    const header = document.createElement('div');
    header.className = 'p-5 pb-3 border-b border-[var(--border-hairline)] flex items-center justify-between';
    header.innerHTML = `
      <div class="flex items-center gap-3">
        <div class="w-9 h-9 rounded-2xl bg-gradient-to-tr from-purple-500 to-indigo-500 flex items-center justify-center text-white text-base font-bold shadow-md">
          ${lucideSvg(Icons.Paintbrush, { size: 16 })}
        </div>
        <div>
          <h2 class="text-base font-bold text-[var(--text-primary)]">1,500+ Lucide Vector Icons</h2>
          <p class="text-xs text-[var(--text-secondary)]">Search and select high-precision glyphs for Retina canvas</p>
        </div>
      </div>
      <button class="modal-close-btn w-8 h-8 rounded-full flex items-center justify-center text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] bg-[var(--bg-card)] border border-[var(--border-hairline)] transition-spring cursor-pointer" aria-label="Close modal">
        ${lucideSvg(Icons.X, { size: 14 })}
      </button>
    `;

    const closeBtn = header.querySelector('.modal-close-btn');
    closeBtn?.addEventListener('click', () => closeModal());

    // Toolbar (Search + Categories)
    const toolbar = document.createElement('div');
    toolbar.className = 'p-4 pb-2 flex flex-col gap-3';

    // Search Input
    const searchWrapper = document.createElement('div');
    searchWrapper.className = 'relative flex items-center';

    const searchIcon = document.createElement('span');
    searchIcon.className = 'absolute left-3.5 text-xs text-[var(--text-muted)] flex items-center';
    searchIcon.innerHTML = lucideSvg(Icons.Search, { size: 14 });

    const input = document.createElement('input');
    input.type = 'text';
    input.placeholder = 'Search 1,500+ vector icons (e.g. spark, code, shield, apple)...';
    input.className =
      'w-full pl-9 pr-4 py-2.5 rounded-2xl text-xs bg-[var(--bg-card)] border border-[var(--border-hairline)] focus:border-purple-500 focus:outline-none text-[var(--text-primary)] transition-spring shadow-inner';
    input.addEventListener('input', () => this.filterAndRender());

    this.searchInput = input;
    searchWrapper.appendChild(searchIcon);
    searchWrapper.appendChild(input);

    // Category Pills
    const categoriesSection = document.createElement('div');
    categoriesSection.className = 'flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar';

    const categories = ['all', 'development', 'security', 'media', 'system', 'devices', 'objects', 'shapes'];
    for (const cat of categories) {
      const catBtn = document.createElement('button');
      catBtn.className = `px-3 py-1 rounded-xl text-xs font-semibold whitespace-nowrap transition-spring cursor-pointer ${
        cat === 'all'
          ? 'bg-purple-600 text-white shadow-sm'
          : 'bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-hairline)]'
      }`;
      catBtn.textContent = cat.charAt(0).toUpperCase() + cat.slice(1);
      catBtn.setAttribute('data-category', cat);
      catBtn.addEventListener('click', () => {
        this.activeCategory = cat;
        categoriesSection.querySelectorAll('button').forEach((b) => {
          if (b.getAttribute('data-category') === cat) {
            b.className =
              'px-3 py-1 rounded-xl text-xs font-semibold whitespace-nowrap transition-spring cursor-pointer bg-purple-600 text-white shadow-sm';
          } else {
            b.className =
              'px-3 py-1 rounded-xl text-xs font-semibold whitespace-nowrap transition-spring cursor-pointer bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-hairline)]';
          }
        });
        this.filterAndRender();
      });
      categoriesSection.appendChild(catBtn);
    }

    toolbar.appendChild(searchWrapper);
    toolbar.appendChild(categoriesSection);

    // Grid Container
    const grid = document.createElement('div');
    grid.className =
      'grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2 p-4 overflow-y-auto max-h-[50vh] focus:outline-none';
    this.iconGrid = grid;

    card.appendChild(header);
    card.appendChild(toolbar);
    card.appendChild(grid);
    overlay.appendChild(card);

    this.modalOverlay = overlay;

    // Reactivity subscriptions
    this.unsub = $activeModal.subscribe((modal) => {
      if (modal === 'lucide-picker') {
        overlay.classList.remove('opacity-0', 'pointer-events-none');
        overlay.classList.add('opacity-100', 'pointer-events-auto');
        if (!this.isLoaded) {
          this.loadIcons();
        }
        setTimeout(() => input.focus(), 50);
      } else {
        overlay.classList.remove('opacity-100', 'pointer-events-auto');
        overlay.classList.add('opacity-0', 'pointer-events-none');
      }
    });

    return overlay;
  }

  private async loadIcons(): Promise<void> {
    try {
      const res = await fetch('/lucide-icons.json');
      if (res.ok) {
        const data = await res.json();
        this.icons = this.normalizeIcons(data);
        this.isLoaded = true;
        this.filterAndRender();
      }
    } catch (err) {
      console.warn('Could not fetch /lucide-icons.json, using fallback icon set:', err);
      this.icons = this.getFallbackIcons();
      this.isLoaded = true;
      this.filterAndRender();
    }
  }

  private normalizeIcons(data: Record<string, unknown>): LucideIconItem[] {
    const list: LucideIconItem[] = [];
    for (const [name, val] of Object.entries(data)) {
      if (typeof val === 'string') {
        list.push({ name, svgPath: val });
      } else if (typeof val === 'object' && val !== null) {
        const obj = val as { path?: string; svg?: string; category?: string; tags?: string[] };
        list.push({
          name,
          svgPath: obj.path || obj.svg || '',
          category: obj.category,
          tags: obj.tags,
        });
      }
    }
    return list;
  }

  private getFallbackIcons(): LucideIconItem[] {
    return [
      {
        name: 'sparkles',
        svgPath:
          'M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z',
        category: 'shapes',
      },
      {
        name: 'terminal',
        svgPath: 'M4 17l6-6-6-6M12 19h8',
        category: 'development',
      },
      {
        name: 'shield-check',
        svgPath: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10zM9 12l2 2 4-4',
        category: 'security',
      },
      {
        name: 'cpu',
        svgPath: 'M4 4h16v16H4zM9 9h6v6H9zM9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3',
        category: 'development',
      },
      {
        name: 'music',
        svgPath: 'M9 18V5l12-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM21 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
        category: 'media',
      },
    ];
  }

  private filterAndRender(): void {
    if (!this.iconGrid) return;
    this.iconGrid.innerHTML = '';

    const query = (this.searchInput?.value || '').trim().toLowerCase();
    const filtered = this.icons.filter((icon) => {
      if (this.activeCategory !== 'all' && icon.category && icon.category !== this.activeCategory) {
        return false;
      }
      if (!query) return true;
      const matchName = icon.name.toLowerCase().includes(query);
      const matchTags = icon.tags ? icon.tags.some((t) => t.toLowerCase().includes(query)) : false;
      return matchName || matchTags;
    });

    const displayCount = Math.min(filtered.length, 120);
    for (let i = 0; i < displayCount; i++) {
      const icon = filtered[i]!;
      const btn = document.createElement('button');
      btn.className =
        'flex flex-col items-center justify-center p-2.5 rounded-2xl bg-[var(--bg-card)] hover:bg-purple-600/20 border border-[var(--border-hairline)] hover:border-purple-500/50 transition-spring cursor-pointer group';
      btn.title = icon.name;

      btn.innerHTML = `
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-[var(--text-secondary)] group-hover:text-purple-400 group-hover:scale-110 transition-transform">
          <path d="${icon.svgPath}"></path>
        </svg>
        <span class="text-[10px] text-[var(--text-muted)] group-hover:text-[var(--text-primary)] truncate max-w-[50px] mt-1.5">${icon.name}</span>
      `;

      btn.addEventListener('click', () => {
        setIcon(icon.name, icon.svgPath);
        closeModal();
        showToast({
          title: 'Icon Selected',
          message: `Set glyph to "${icon.name}"`,
          type: 'success',
          durationMs: 2500,
        });
      });

      this.iconGrid.appendChild(btn);
    }
  }

  public mount(target: HTMLElement = document.body): void {
    if (!this.modalOverlay) {
      this.render();
    }
    if (this.modalOverlay && !target.contains(this.modalOverlay)) {
      target.appendChild(this.modalOverlay);
    }
  }

  public destroy(): void {
    if (this.unsub) {
      this.unsub();
      this.unsub = null;
    }
    if (this.modalOverlay && this.modalOverlay.parentNode) {
      this.modalOverlay.parentNode.removeChild(this.modalOverlay);
      this.modalOverlay = null;
    }
  }
}
