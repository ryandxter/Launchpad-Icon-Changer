import { BaseComponent } from '../Common/BaseComponent';
import { getAppIconUrl } from '@/api/appsApi';
import { InjectionService } from '@/services/injectionService';
import { $apps, $selectedAppPaths, toggleAppSelection } from '@/stores/appStore';
import { setActiveView } from '@/stores/uiStore';
import { DropzoneController } from '@/utils/dragGuard';
import { Icons, lucideSvg } from '@/utils/icons';
import { attachTooltip } from '@/utils/tooltip';
import type { MacApp, ExplorerLayoutMode } from '@/types/app';

/**
 * AppCard Component
 * High-performance application card supporting Grid (80px squircle) and List (48px squircle) modes,
 * hover quick-actions (Cloud Search, Restore Factory, Finder reveal), status pills,
 * native sandboxed Finder drag-and-drop ingestion, and reactive multi-selection states.
 */
export class AppCard extends BaseComponent {
  private app: MacApp;
  private mode: ExplorerLayoutMode;
  private onClickCallback?: (e: MouseEvent) => void;
  private isProcessing = false;
  private cardElement: HTMLElement | null = null;
  private checkboxElement: HTMLInputElement | null = null;
  private restoreBtn: HTMLElement | null = null;
  private imgElement: HTMLImageElement | null = null;
  private dropzoneController = new DropzoneController();
  private cleanupDropzone?: () => void;
  private tooltipCleanups: (() => void)[] = [];

  constructor(app: MacApp, mode: ExplorerLayoutMode = 'grid', onClick?: (e: MouseEvent) => void) {
    super();
    this.app = app;
    this.mode = mode;
    this.onClickCallback = onClick;
  }

  public getApp(): MacApp {
    return this.app;
  }

  public getMode(): ExplorerLayoutMode {
    return this.mode;
  }

  public render(): HTMLElement {
    const isSelected = $selectedAppPaths.get().has(this.app.path);

    const card = document.createElement('div');
    this.cardElement = card;
    card.setAttribute('data-app-path', this.app.path);

    if (this.mode === 'grid') {
      this.renderGridMode(card, isSelected);
    } else {
      this.renderListMode(card, isSelected);
    }

    this.addEventListener(card, 'click', (e) => {
      if (this.onClickCallback) {
        this.onClickCallback(e as MouseEvent);
      } else {
        toggleAppSelection(this.app.path);
      }
    });

    // Attach Sandboxed Drag-and-Drop Ingestion Controller
    this.cleanupDropzone = this.dropzoneController.attach(
      card,
      (file, nativePath) => this.handleFileDrop(file, nativePath)
    );

    this.subscribe($selectedAppPaths, (selectedPaths) => {
      this.updateSelectionVisuals(selectedPaths.has(this.app.path));
    });

    this.subscribe($apps, (allApps) => {
      const updated = allApps.find((a) => a.path === this.app.path || a.app_path === this.app.path);
      if (updated) {
        const iconChanged =
          updated.has_custom_icon !== this.app.has_custom_icon ||
          updated.updatedAt !== this.app.updatedAt;
        this.app = updated;
        if (iconChanged) {
          if (this.imgElement) {
            this.imgElement.src = getAppIconUrl(this.app.path, this.app.updatedAt);
          }
          if (this.restoreBtn) {
            this.restoreBtn.classList.toggle('hidden', !this.app.has_custom_icon);
          }
        }
      }
    });

    this.container = card;
    return card;
  }

  private renderGridMode(card: HTMLElement, isSelected: boolean): void {
    card.className = `relative flex flex-col items-center text-center p-4 rounded-2xl border transition-all duration-200 cursor-pointer group select-none ${
      isSelected
        ? 'bg-zinc-800/90 border-white/40 ring-1 ring-white/30 shadow-lg scale-[1.01]'
        : 'bg-zinc-900/75 hover:bg-zinc-800/80 border-white/10 hover:border-white/20 shadow-md hover:shadow-xl hover:-translate-y-0.5'
    }`;

    // 80px Squircle Icon Container
    const iconContainer = document.createElement('div');
    iconContainer.className =
      'w-20 h-20 rounded-[22.5%] bg-white/5 border border-white/10 p-2 flex items-center justify-center relative overflow-hidden shadow-inset-sheen mb-3';

    const img = document.createElement('img');
    this.imgElement = img;
    img.src = getAppIconUrl(this.app.path, this.app.updatedAt);
    img.alt = this.app.name;
    img.className = 'w-full h-full object-contain drop-shadow-[0_4px_10px_rgba(0,0,0,0.4)]';
    img.loading = 'lazy';
    img.onerror = () => {
      img.style.display = 'none';
      iconContainer.innerHTML = `<span class="material-symbols-outlined text-zinc-400 text-[32px]">folder</span>`;
    };
    iconContainer.appendChild(img);

    // Hover Quick-Actions Overlay (3 compact buttons <= 80px width)
    const hoverOverlay = document.createElement('div');
    hoverOverlay.className =
      'absolute inset-0 bg-black/70 backdrop-blur-md rounded-[22.5%] opacity-0 group-hover:opacity-100 transition-all duration-200 flex flex-row flex-nowrap shrink-0 items-center justify-center gap-1 p-0.5 z-10 scale-95 group-hover:scale-100';

    // 1. Cloud Search
    const btnCloud = this.createActionButton(
      lucideSvg(Icons.Download, { size: 13, strokeWidth: 2 }),
      'Search macOSIcons',
      (e) => {
        e.stopPropagation();
        $selectedAppPaths.set(new Set([this.app.path]));
        setActiveView('gallery');
      }
    );
    this.tooltipCleanups.push(attachTooltip(btnCloud, 'Search macOSIcons', { placement: 'top' }));

    // 2. Restore Factory (hidden if native)
    const btnRestore = this.createActionButton(
      lucideSvg(Icons.RotateCcw, { size: 13, strokeWidth: 2 }),
      'Restore Factory Icon',
      (e) => {
        e.stopPropagation();
        this.handleRestore();
      }
    );
    this.restoreBtn = btnRestore;
    if (!this.app.has_custom_icon) {
      btnRestore.classList.add('hidden');
    }
    this.tooltipCleanups.push(attachTooltip(btnRestore, 'Restore Factory Icon', { placement: 'top' }));

    // 3. Reveal in Finder
    const btnFinder = this.createActionButton(
      lucideSvg(Icons.Folder, { size: 13, strokeWidth: 2 }),
      'Reveal in Finder',
      (e) => {
        e.stopPropagation();
        if (window.electronAPI?.showItemInFolder) {
          window.electronAPI.showItemInFolder(this.app.path);
        }
      }
    );
    this.tooltipCleanups.push(attachTooltip(btnFinder, 'Reveal in Finder', { placement: 'top' }));

    hoverOverlay.appendChild(btnCloud);
    hoverOverlay.appendChild(btnRestore);
    hoverOverlay.appendChild(btnFinder);
    iconContainer.appendChild(hoverOverlay);

    // Typography
    const title = document.createElement('h4');
    title.className = 'text-sm font-semibold text-zinc-100 truncate max-w-full tracking-tight mb-0.5';
    title.textContent = this.app.name;
    title.title = this.app.name;

    const subtitle = document.createElement('p');
    subtitle.className = 'text-[11px] font-mono text-zinc-400 truncate max-w-full mb-2.5';
    subtitle.textContent = this.app.bundle_id || this.app.path;
    subtitle.title = this.app.bundle_id || this.app.path;

    // Badges Row
    const badgesRow = this.createBadgesRow();

    card.appendChild(iconContainer);
    card.appendChild(title);
    card.appendChild(subtitle);
    card.appendChild(badgesRow);
  }

  private renderListMode(card: HTMLElement, isSelected: boolean): void {
    card.className = `relative flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl border transition-all duration-150 cursor-pointer group select-none ${
      isSelected
        ? 'bg-zinc-800/90 border-white/40 ring-1 ring-white/30 shadow-sm'
        : 'bg-zinc-900/75 hover:bg-zinc-800/80 border-white/10 hover:border-white/20 shadow-sm'
    }`;

    // Left Column: Checkbox + 48px Icon + Name & Bundle ID
    const leftCol = document.createElement('div');
    leftCol.className = 'flex items-center gap-3 min-w-0 flex-1';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = isSelected;
    checkbox.className = 'w-4 h-4 rounded accent-white cursor-pointer shrink-0';
    checkbox.setAttribute('aria-label', `Select ${this.app.name}`);
    this.checkboxElement = checkbox;
    checkbox.addEventListener('click', (e) => e.stopPropagation());
    checkbox.addEventListener('change', () => {
      toggleAppSelection(this.app.path);
    });

    const iconBox = document.createElement('div');
    iconBox.className =
      'w-12 h-12 rounded-[22.5%] bg-white/5 border border-white/10 p-1 flex items-center justify-center relative overflow-hidden shrink-0 shadow-inset-sheen';

    const img = document.createElement('img');
    this.imgElement = img;
    img.src = getAppIconUrl(this.app.path, this.app.updatedAt);
    img.alt = this.app.name;
    img.className = 'w-full h-full object-contain drop-shadow-sm';
    img.loading = 'lazy';
    img.onerror = () => {
      img.style.display = 'none';
      iconBox.innerHTML = `<span class="material-symbols-outlined text-zinc-400 text-[20px]">folder</span>`;
    };
    iconBox.appendChild(img);

    const metaBlock = document.createElement('div');
    metaBlock.className = 'min-w-0 flex-1 flex flex-col justify-center';

    const name = document.createElement('span');
    name.className = 'text-xs font-semibold text-zinc-100 truncate';
    name.textContent = this.app.name;
    name.title = this.app.name;

    const bundle = document.createElement('span');
    bundle.className = 'text-[10px] font-mono text-zinc-400 truncate';
    bundle.textContent = this.app.bundle_id || this.app.path;
    bundle.title = this.app.bundle_id || this.app.path;

    metaBlock.appendChild(name);
    metaBlock.appendChild(bundle);

    leftCol.appendChild(checkbox);
    leftCol.appendChild(iconBox);
    leftCol.appendChild(metaBlock);

    // Center Column: Badges
    const centerCol = document.createElement('div');
    centerCol.className = 'flex items-center gap-1.5 shrink-0 px-2';
    centerCol.appendChild(this.createBadgesRow());

    // Right Column: Action Strip
    const rightCol = document.createElement('div');
    rightCol.className = 'flex items-center gap-1 shrink-0 flex-nowrap opacity-80 group-hover:opacity-100 transition-opacity';

    const btnCloud = this.createActionButton(
      lucideSvg(Icons.Download, { size: 13, strokeWidth: 2 }),
      'Search macOSIcons',
      (e) => {
        e.stopPropagation();
        $selectedAppPaths.set(new Set([this.app.path]));
        setActiveView('gallery');
      }
    );
    this.tooltipCleanups.push(attachTooltip(btnCloud, 'Search macOSIcons', { placement: 'top' }));

    const btnRestore = this.createActionButton(
      lucideSvg(Icons.RotateCcw, { size: 13, strokeWidth: 2 }),
      'Restore Factory Icon',
      (e) => {
        e.stopPropagation();
        this.handleRestore();
      }
    );
    this.restoreBtn = btnRestore;
    if (!this.app.has_custom_icon) {
      btnRestore.classList.add('hidden');
    }
    this.tooltipCleanups.push(attachTooltip(btnRestore, 'Restore Factory Icon', { placement: 'top' }));

    const btnFinder = this.createActionButton(
      lucideSvg(Icons.Folder, { size: 13, strokeWidth: 2 }),
      'Reveal in Finder',
      (e) => {
        e.stopPropagation();
        if (window.electronAPI?.showItemInFolder) {
          window.electronAPI.showItemInFolder(this.app.path);
        }
      }
    );
    this.tooltipCleanups.push(attachTooltip(btnFinder, 'Reveal in Finder', { placement: 'top' }));

    rightCol.appendChild(btnCloud);
    rightCol.appendChild(btnRestore);
    rightCol.appendChild(btnFinder);

    card.appendChild(leftCol);
    card.appendChild(centerCol);
    card.appendChild(rightCol);
  }

  private createBadgesRow(): HTMLElement {
    const row = document.createElement('div');
    row.className = 'flex items-center justify-center gap-1.5 flex-wrap';

    // 1. Custom / Native
    if (this.app.has_custom_icon) {
      const customPill = document.createElement('span');
      customPill.className =
        'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 px-2 py-0.5 rounded-full text-[10px] font-medium flex items-center gap-1';
      customPill.innerHTML = `<span class="material-symbols-outlined text-[11px]">check_circle</span><span>Custom</span>`;
      row.appendChild(customPill);
    } else {
      const nativePill = document.createElement('span');
      nativePill.className =
        'bg-zinc-800/80 text-zinc-400 border border-white/10 px-2 py-0.5 rounded-full text-[10px] font-medium flex items-center gap-1';
      nativePill.innerHTML = `<span class="material-symbols-outlined text-[11px]">inventory_2</span><span>Native</span>`;
      row.appendChild(nativePill);
    }

    // 2. Running
    if (this.app.is_running) {
      const runPill = document.createElement('span');
      runPill.className =
        'bg-emerald-400/20 text-emerald-300 ring-1 ring-emerald-500/40 px-2 py-0.5 rounded-full text-[10px] font-medium flex items-center gap-1';
      runPill.innerHTML = `<span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span><span>Running</span>`;
      row.appendChild(runPill);
    }

    // 3. System
    const isSystem = this.app.path.startsWith('/System/') || this.app.category?.toLowerCase() === 'system';
    if (isSystem) {
      const systemPill = document.createElement('span');
      systemPill.className =
        'bg-sky-500/15 text-sky-400 border border-sky-500/25 px-2 py-0.5 rounded-full text-[10px] font-medium flex items-center gap-1';
      systemPill.innerHTML = `<span class="material-symbols-outlined text-[11px]">shield</span><span>System</span>`;
      row.appendChild(systemPill);
    }

    return row;
  }

  private createActionButton(
    iconSvg: string,
    title: string,
    onClick: (e: MouseEvent) => void
  ): HTMLElement {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.title = title;
    btn.setAttribute('aria-label', title);
    btn.className =
      'w-6 h-6 rounded-md bg-white/15 hover:bg-white text-white hover:text-black flex items-center justify-center transition-all shadow-sm cursor-pointer shrink-0';
    btn.innerHTML = iconSvg;
    this.addEventListener(btn, 'click', onClick as EventListener);
    return btn;
  }

  private updateSelectionVisuals(isSelected: boolean): void {
    if (!this.cardElement) return;

    if (this.mode === 'grid') {
      if (isSelected) {
        this.cardElement.classList.add(
          'bg-zinc-800/90',
          'border-white/40',
          'ring-1',
          'ring-white/30',
          'shadow-lg',
          'scale-[1.01]'
        );
        this.cardElement.classList.remove(
          'bg-zinc-900/75',
          'hover:bg-zinc-800/80',
          'border-white/10',
          'hover:border-white/20',
          'shadow-md',
          'hover:shadow-xl',
          'hover:-translate-y-0.5'
        );
      } else {
        this.cardElement.classList.remove(
          'bg-zinc-800/90',
          'border-white/40',
          'ring-1',
          'ring-white/30',
          'shadow-lg',
          'scale-[1.01]'
        );
        this.cardElement.classList.add(
          'bg-zinc-900/75',
          'hover:bg-zinc-800/80',
          'border-white/10',
          'hover:border-white/20',
          'shadow-md',
          'hover:shadow-xl',
          'hover:-translate-y-0.5'
        );
      }
    } else {
      if (isSelected) {
        this.cardElement.classList.add(
          'bg-zinc-800/90',
          'border-white/40',
          'ring-1',
          'ring-white/30'
        );
        this.cardElement.classList.remove('bg-zinc-900/75', 'hover:bg-zinc-800/80', 'border-white/10');
      } else {
        this.cardElement.classList.remove(
          'bg-zinc-800/90',
          'border-white/40',
          'ring-1',
          'ring-white/30'
        );
        this.cardElement.classList.add('bg-zinc-900/75', 'hover:bg-zinc-800/80', 'border-white/10');
      }
    }

    if (this.checkboxElement) {
      this.checkboxElement.checked = isSelected;
    }
  }

  private handleFileDrop(file: File, nativePath: string): void {
    if (this.isProcessing) return;

    // Check if dropped item is an .app bundle
    if (file.name.endsWith('.app') || nativePath.endsWith('.app')) {
      toggleAppSelection(this.app.path);
      return;
    }

    // Check if dropped item is an image / icon
    const isImage =
      file.type.startsWith('image/') ||
      /\.(png|jpe?g|svg|icns|webp)$/i.test(file.name) ||
      /\.(png|jpe?g|svg|icns|webp)$/i.test(nativePath);

    if (isImage) {
      const reader = new FileReader();
      reader.onload = async (event) => {
        const dataUrl = event.target?.result as string;
        if (!dataUrl && !nativePath) return;

        this.isProcessing = true;
        if (this.cardElement) {
          this.cardElement.style.opacity = '0.7';
        }

        try {
          const res = await InjectionService.injectIcon(
            {
              appPath: this.app.path,
              appName: this.app.name,
              bundleId: this.app.bundle_id,
              category: this.app.category,
            },
            {
              iconB64: dataUrl,
              iconPath: nativePath || undefined,
            },
            {
              refresh: true,
              sourceName: 'drag-drop',
            }
          );

          if (res.success) {
            this.app.has_custom_icon = true;
            this.app.updatedAt = Date.now();
            if (this.imgElement) {
              this.imgElement.src = getAppIconUrl(this.app.path, this.app.updatedAt);
            }
            if (this.restoreBtn) {
              this.restoreBtn.classList.remove('hidden');
            }
          }
        } finally {
          this.isProcessing = false;
          if (this.cardElement) {
            this.cardElement.style.opacity = '1';
          }
        }
      };

      reader.readAsDataURL(file);
    }
  }

  private async handleRestore(): Promise<void> {
    if (this.isProcessing) return;
    this.isProcessing = true;
    if (this.cardElement) {
      this.cardElement.style.opacity = '0.5';
    }

    try {
      const res = await InjectionService.restoreIcon(this.app.path, this.app.name, true);
      if (res.success) {
        this.app.has_custom_icon = false;
        this.app.updatedAt = Date.now();
        if (this.imgElement) {
          this.imgElement.src = getAppIconUrl(this.app.path, this.app.updatedAt);
        }
        if (this.restoreBtn) {
          this.restoreBtn.classList.add('hidden');
        }
      }
    } finally {
      this.isProcessing = false;
      if (this.cardElement) {
        this.cardElement.style.opacity = '1';
      }
    }
  }

  public override destroy(): void {
    if (this.cleanupDropzone) {
      this.cleanupDropzone();
      this.cleanupDropzone = undefined;
    }
    for (const cleanup of this.tooltipCleanups) {
      cleanup();
    }
    this.tooltipCleanups = [];
    this.cardElement = null;
    this.checkboxElement = null;
    this.restoreBtn = null;
    this.imgElement = null;
    super.destroy();
  }
}
