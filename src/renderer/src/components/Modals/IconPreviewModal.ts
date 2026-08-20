import { BaseComponent } from '../Common/BaseComponent';
import {
  $activeModal,
  $previewIcon,
  closeModal,
  setActiveView,
} from '@/stores/uiStore';
import { $apps, $selectedAppPaths } from '@/stores/appStore';
import { updateCanvasState } from '@/stores/canvasStore';
import { showToast } from '@/stores/toastStore';
import { InjectionService } from '@/services/injectionService';
import type { MacosiconHit } from '@/api/macosiconsApi';

/**
 * IconPreviewModal Component (CLOD-01, D-01)
 * Multi-resolution inspection modal displaying a 7-tier scale ladder (1024px to 16px).
 * Supports 1-Click Apply to App, Send to Studio Canvas, and .ICNS Download.
 */
export class IconPreviewModal extends BaseComponent {
  private currentIcon: MacosiconHit | null = null;
  private appPickerOverlay: HTMLElement | null = null;

  public render(): HTMLElement {
    const backdrop = document.createElement('div');
    backdrop.id = 'icon-preview-backdrop';
    backdrop.className =
      'fixed inset-0 z-50 bg-black/70 backdrop-blur-2xl flex items-center justify-center p-4 transition-opacity duration-300 opacity-0 pointer-events-none select-none';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-labelledby', 'icon-preview-modal-title');

    const card = document.createElement('div');
    card.id = 'icon-preview-modal-card';
    card.className =
      'w-full max-w-4xl max-h-[92vh] overflow-y-auto no-scrollbar p-6 rounded-2xl bg-surface-container-lowest/95 border border-glass-border shadow-2xl flex flex-col gap-5 animate-enter-scale';

    this.container = backdrop;

    this.renderContent(card);

    backdrop.appendChild(card);

    // Backdrop click dismiss
    this.addEventListener(backdrop, 'click', (e) => {
      if (e.target === backdrop) {
        closeModal();
      }
    });

    // Reactively update visibility and current icon from store
    this.subscribe($activeModal, (modal) => {
      if (modal === 'icon-preview') {
        this.openModalElement();
      } else {
        this.closeModalElement();
      }
    });

    this.subscribe($previewIcon, (icon) => {
      this.currentIcon = icon;
      if (card) {
        this.renderContent(card);
      }
    });

    return backdrop;
  }

  private openModalElement(): void {
    if (!this.container) return;
    this.container.classList.remove('opacity-0', 'pointer-events-none');
    this.container.classList.add('opacity-100', 'pointer-events-auto');
  }

  private closeModalElement(): void {
    if (!this.container) return;
    this.container.classList.add('opacity-0', 'pointer-events-none');
    this.container.classList.remove('opacity-100', 'pointer-events-auto');
    if (this.appPickerOverlay && document.body.contains(this.appPickerOverlay)) {
      document.body.removeChild(this.appPickerOverlay);
      this.appPickerOverlay = null;
    }
  }

  public open(icon: MacosiconHit): void {
    $previewIcon.set(icon);
    this.currentIcon = icon;
    if (this.container) {
      const card = this.container.querySelector('#icon-preview-modal-card') as HTMLElement;
      if (card) this.renderContent(card);
    }
    this.openModalElement();
  }

  public close(): void {
    closeModal();
    this.closeModalElement();
  }

  private renderContent(card: HTMLElement): void {
    card.innerHTML = '';

    const icon = this.currentIcon || {
      id: 'preview_placeholder',
      appName: 'Application Icon',
      author: 'macOSIcons Creator',
      downloads: 1200,
      previewUrl: '',
      icnsUrl: '',
      category: 'Apps',
      tags: ['Retina', 'Squircle'],
      sourceResolution: '1024x1024',
    };

    const previewSrc = icon.previewUrl || icon.icnsUrl;

    // 1. Modal Header
    const header = document.createElement('div');
    header.className = 'flex items-center justify-between border-b border-glass-border pb-4';

    const headerLeft = document.createElement('div');
    headerLeft.className = 'flex items-center gap-3 min-w-0';
    headerLeft.innerHTML = `
      <div class="w-10 h-10 rounded-xl bg-primary-container flex items-center justify-center text-on-primary-container shrink-0">
        <span class="material-symbols-outlined text-[24px]">zoom_in</span>
      </div>
      <div class="min-w-0 flex flex-col gap-0.5">
        <div class="flex items-center gap-2 flex-wrap">
          <h3 id="icon-preview-modal-title" class="text-base font-bold text-on-surface truncate">${icon.appName}</h3>
          <span class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-primary-container text-on-primary-container border border-primary/20 shrink-0">Official macosicons.com</span>
        </div>
        <p class="text-xs text-on-surface-variant flex items-center gap-2 truncate">
          <span>by <strong class="text-on-surface">${icon.author}</strong></span>
          <span>•</span>
          <span class="font-mono">${icon.downloads.toLocaleString()} downloads</span>
          ${icon.category ? `<span>•</span> <span class="capitalize">${icon.category}</span>` : ''}
        </p>
      </div>
    `;

    const closeBtn = document.createElement('button');
    closeBtn.id = 'btn-close-icon-preview';
    closeBtn.className =
      'w-8 h-8 rounded-full flex items-center justify-center text-sm text-on-surface-variant hover:text-on-surface bg-surface-container border border-glass-border cursor-pointer transition-colors';
    closeBtn.innerHTML = '✕';
    closeBtn.title = 'Close (Esc)';
    closeBtn.addEventListener('click', () => this.close());

    header.appendChild(headerLeft);
    header.appendChild(closeBtn);

    // 2. Inspection Workspace Split (Master View vs 7-Tier Scale Ladder)
    const workspace = document.createElement('div');
    workspace.className = 'grid grid-cols-1 lg:grid-cols-12 gap-6 items-start';

    // Left: Master 1024×1024 View (7 cols)
    const masterCol = document.createElement('div');
    masterCol.className = 'lg:col-span-7 flex flex-col items-center gap-3';

    const masterHeader = document.createElement('div');
    masterHeader.className = 'w-full flex items-center justify-between text-xs text-on-surface-variant font-semibold';
    masterHeader.innerHTML = `
      <span class="uppercase tracking-wider text-[11px]">Master 1024×1024 Retina Canvas</span>
      <span class="px-2 py-0.5 rounded bg-surface-container text-primary font-mono text-[10px]">Superellipse 4.5</span>
    `;

    const masterContainer = document.createElement('div');
    masterContainer.id = 'preview-master-1024';
    masterContainer.className =
      'w-full aspect-square max-w-[340px] rounded-3xl bg-surface-container/60 border border-white/15 p-6 flex items-center justify-center shadow-2xl relative overflow-hidden group';
    masterContainer.style.boxShadow =
      'inset 0 1px 1px 0 rgba(255,255,255,0.15), 0 20px 40px -10px rgba(0,0,0,0.5)';

    if (previewSrc) {
      const masterImg = document.createElement('img');
      masterImg.src = previewSrc;
      masterImg.alt = icon.appName;
      masterImg.className =
        'w-full h-full object-contain drop-shadow-[0_12px_24px_rgba(0,0,0,0.35)] transition-transform duration-300 group-hover:scale-105';
      masterContainer.appendChild(masterImg);
    } else {
      masterContainer.innerHTML = `<span class="material-symbols-outlined text-[64px] text-outline-variant">image</span>`;
    }

    masterCol.appendChild(masterHeader);
    masterCol.appendChild(masterContainer);

    // Right: 7-Tier Native Resolution Ladder (5 cols)
    const ladderCol = document.createElement('div');
    ladderCol.className =
      'lg:col-span-5 flex flex-col gap-2.5 p-4 rounded-xl bg-surface-container/40 border border-glass-border';

    const ladderTitle = document.createElement('div');
    ladderTitle.className = 'text-[11px] font-bold uppercase tracking-wider text-outline-variant mb-1';
    ladderTitle.textContent = 'Native macOS Scale Ladder';

    const scaleTiers = [
      { size: 512, label: '512px @2x', context: 'Launchpad Grid & Large Finder', renderSize: 44 },
      { size: 256, label: '256px @1x', context: 'Standard Finder Item', renderSize: 36 },
      { size: 128, label: '128px @1x', context: 'Finder Column / Tile', renderSize: 28 },
      { size: 64, label: '64px @1x', context: 'Dense Dock Simulator', renderSize: 24 },
      { size: 32, label: '32px @1x', context: 'Sidebar & Spotlight', renderSize: 18 },
      { size: 16, label: '16px @1x', context: 'Window Titlebar Mini', renderSize: 14 },
    ];

    ladderCol.appendChild(ladderTitle);

    for (const tier of scaleTiers) {
      const row = document.createElement('div');
      row.className =
        'flex items-center justify-between gap-3 p-2 rounded-lg bg-surface-container-lowest/70 border border-glass-border hover:bg-surface-container transition-colors';
      row.setAttribute('data-tier-size', String(tier.size));

      const left = document.createElement('div');
      left.className = 'flex items-center gap-2.5 min-w-0';

      const iconThumb = document.createElement('div');
      iconThumb.style.width = `${tier.renderSize}px`;
      iconThumb.style.height = `${tier.renderSize}px`;
      iconThumb.className =
        'rounded-md bg-surface-container flex items-center justify-center overflow-hidden shrink-0 shadow-xs';

      if (previewSrc) {
        const tImg = document.createElement('img');
        tImg.src = previewSrc;
        tImg.alt = `${tier.size}px preview`;
        tImg.className = 'w-full h-full object-contain';
        iconThumb.appendChild(tImg);
      }

      const info = document.createElement('div');
      info.className = 'flex flex-col min-w-0';

      const sizeLabel = document.createElement('span');
      sizeLabel.className = 'text-xs font-semibold text-on-surface truncate';
      sizeLabel.textContent = tier.label;

      const contextLabel = document.createElement('span');
      contextLabel.className = 'text-[10px] text-on-surface-variant truncate';
      contextLabel.textContent = tier.context;

      info.appendChild(sizeLabel);
      info.appendChild(contextLabel);

      left.appendChild(iconThumb);
      left.appendChild(info);

      const pill = document.createElement('span');
      pill.className = 'font-mono text-[10px] px-1.5 py-0.5 rounded bg-surface-container text-on-surface-variant';
      pill.textContent = `${tier.size}px`;

      row.appendChild(left);
      row.appendChild(pill);
      ladderCol.appendChild(row);
    }

    workspace.appendChild(masterCol);
    workspace.appendChild(ladderCol);

    // 3. Action Footer
    const footer = document.createElement('div');
    footer.className = 'flex flex-wrap items-center justify-end gap-2.5 pt-4 border-t border-glass-border';

    // Copy Image Action
    const copyBtn = document.createElement('button');
    copyBtn.id = 'btn-copy-preview-icon';
    copyBtn.className =
      'px-3.5 py-2 rounded-xl text-xs font-semibold bg-surface-container hover:bg-surface-container-high text-on-surface border border-glass-border transition-colors cursor-pointer flex items-center gap-1.5 shadow-sm';
    copyBtn.innerHTML = `
      <span class="material-symbols-outlined text-[16px]">content_copy</span>
      <span>Copy Image</span>
    `;
    copyBtn.addEventListener('click', async () => {
      try {
        if (previewSrc) {
          await navigator.clipboard.writeText(previewSrc);
          showToast({
            title: 'Image URL Copied',
            message: 'Icon asset URL copied to clipboard.',
            type: 'info',
          });
        }
      } catch {
        showToast({ title: 'Copy Failed', message: 'Could not access clipboard.', type: 'warning' });
      }
    });

    // Download ICNS Action
    const dlBtn = document.createElement('a');
    dlBtn.id = 'btn-download-preview-icns';
    dlBtn.className =
      'px-3.5 py-2 rounded-xl text-xs font-semibold bg-surface-container hover:bg-surface-container-high text-on-surface border border-glass-border transition-colors cursor-pointer flex items-center gap-1.5 shadow-sm';
    dlBtn.innerHTML = `
      <span class="material-symbols-outlined text-[16px]">download</span>
      <span>Download .ICNS</span>
    `;
    dlBtn.href = icon.icnsUrl || previewSrc;
    dlBtn.download = `${icon.appName.toLowerCase().replace(/\s+/g, '_')}.icns`;
    dlBtn.target = '_blank';
    dlBtn.rel = 'noopener noreferrer';

    // Send to Studio Canvas Action
    const studioBtn = document.createElement('button');
    studioBtn.id = 'btn-send-to-studio-canvas';
    studioBtn.className =
      'px-4 py-2 rounded-xl text-xs font-semibold bg-surface-container hover:bg-surface-container-high text-on-surface border border-glass-border hover:border-primary/40 transition-colors cursor-pointer flex items-center gap-1.5 shadow-sm';
    studioBtn.innerHTML = `
      <span class="material-symbols-outlined text-[16px] text-primary">palette</span>
      <span>Send to Studio</span>
    `;
    studioBtn.addEventListener('click', () => {
      updateCanvasState({
        solidColor: '#19261c',
        bgType: 'solid',
      });
      setActiveView('studio');
      this.close();
      showToast({
        title: 'Loaded into Studio',
        message: `"${icon.appName}" loaded into Squircle Canvas Studio.`,
        type: 'success',
      });
    });

    // 1-Click Apply Action
    const applyBtn = document.createElement('button');
    applyBtn.id = 'btn-apply-preview-icon';
    applyBtn.className =
      'px-5 py-2 rounded-xl text-xs font-bold bg-primary text-on-primary hover:opacity-90 transition-opacity cursor-pointer flex items-center gap-1.5 shadow-md';
    applyBtn.innerHTML = `
      <span class="material-symbols-outlined text-[16px]">bolt</span>
      <span>1-Click Apply to App</span>
    `;
    applyBtn.addEventListener('click', () => {
      this.handleApplyIcon(icon);
    });

    footer.appendChild(copyBtn);
    footer.appendChild(dlBtn);
    footer.appendChild(studioBtn);
    footer.appendChild(applyBtn);

    card.appendChild(header);
    card.appendChild(workspace);
    card.appendChild(footer);
  }

  private async handleApplyIcon(icon: MacosiconHit): Promise<void> {
    const selectedPaths = Array.from($selectedAppPaths.get());
    const installedApps = $apps.get();

    if (selectedPaths.length > 0) {
      const targetApp = installedApps.find((a) => selectedPaths.includes(a.path));
      if (targetApp) {
        showToast({
          title: 'Injecting Icon',
          message: `Applying "${icon.appName}" to ${targetApp.name}...`,
          type: 'info',
        });

        const res = await InjectionService.injectIcon(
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

        if (res.success) {
          this.close();
        }
        return;
      }
    }

    // If no app selected, show target app picker modal
    this.showAppPicker(icon);
  }

  private showAppPicker(icon: MacosiconHit): void {
    const installedApps = $apps.get();

    const overlay = document.createElement('div');
    overlay.className =
      'fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-enter-scale';

    const pickerCard = document.createElement('div');
    pickerCard.className =
      'max-w-md w-full p-5 rounded-2xl bg-surface-container-lowest border border-glass-border shadow-2xl flex flex-col gap-4';

    pickerCard.innerHTML = `
      <div class="flex items-center justify-between border-b border-glass-border pb-3">
        <div>
          <h3 class="text-sm font-bold text-on-surface">Select Target Application</h3>
          <p class="text-caption text-on-surface-variant truncate">Choose which installed app receives "${icon.appName}"</p>
        </div>
        <button class="picker-close-btn w-7 h-7 rounded-full flex items-center justify-center text-xs text-on-surface-variant hover:text-on-surface bg-surface-container border border-glass-border cursor-pointer">
          ✕
        </button>
      </div>
      <div class="max-h-64 overflow-y-auto flex flex-col gap-1.5 pr-1 no-scrollbar app-list-container"></div>
    `;

    const appList = pickerCard.querySelector('.app-list-container') as HTMLElement;
    const closeBtn = pickerCard.querySelector('.picker-close-btn');

    closeBtn?.addEventListener('click', () => {
      if (document.body.contains(overlay)) document.body.removeChild(overlay);
      this.appPickerOverlay = null;
    });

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

        const res = await InjectionService.injectIcon(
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

        if (res.success) {
          this.close();
        }
      });

      appList.appendChild(item);
    }

    overlay.appendChild(pickerCard);
    this.appPickerOverlay = overlay;
    document.body.appendChild(overlay);
  }

  public override destroy(): void {
    if (this.appPickerOverlay && document.body.contains(this.appPickerOverlay)) {
      document.body.removeChild(this.appPickerOverlay);
      this.appPickerOverlay = null;
    }
    super.destroy();
  }
}
