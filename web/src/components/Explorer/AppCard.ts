import { getAppIconUrl } from '@/api/appsApi';
import { injectIconApi, restoreIconApi, batchAutoFetchApi } from '@/api/injectApi';
import { toggleAppSelection, $selectedAppPaths, setApps, $apps } from '@/stores/appStore';
import { showToast } from '@/stores/toastStore';
import { setAIPrompt } from '@/stores/aiStore';
import { setActiveTab } from '@/stores/uiStore';
import type { MacApp } from '@/types/app';

/**
 * AppCard Component
 * Displays application details, custom icon badge, selection checkbox,
 * and granular 1-by-1 manual action controls:
 * 1. Apply from Studio Canvas
 * 2. Generate with AGY AI Generator
 * 3. Search & Pick from macosicons.com Cloud Gallery
 * 4. 1-Click Auto-Fetch from macosicons.com
 * 5. 1-Click Restore Factory Icon
 */
export class AppCard {
  private app: MacApp;
  private canvasGetter?: () => HTMLCanvasElement | null;
  private isProcessing = false;

  constructor(app: MacApp, canvasGetter?: () => HTMLCanvasElement | null) {
    this.app = app;
    this.canvasGetter = canvasGetter;
  }

  public render(): HTMLElement {
    const isSelected = $selectedAppPaths.get().has(this.app.path);

    const card = document.createElement('div');
    card.className = `flex flex-col gap-2 p-2.5 rounded-xl border transition-all duration-200 cursor-pointer group select-none ${
      isSelected
        ? 'bg-primary-container/60 border-primary/40 shadow-sm ring-1 ring-primary/30'
        : 'bg-surface-container-lowest/80 hover:bg-surface-container/70 border-glass-border shadow-sm'
    }`;
    card.style.contain = 'paint';

    // Top Section: Checkbox + Icon + Details
    const topRow = document.createElement('div');
    topRow.className = 'flex items-center gap-2.5';

    // Selection Checkbox
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = isSelected;
    checkbox.className = 'w-3.5 h-3.5 rounded accent-primary cursor-pointer shrink-0';
    checkbox.setAttribute('aria-label', `Select ${this.app.name}`);
    checkbox.addEventListener('click', (e) => e.stopPropagation());
    checkbox.addEventListener('change', () => {
      toggleAppSelection(this.app.path);
    });

    // App Icon Container
    const iconBox = document.createElement('div');
    iconBox.className =
      'w-9 h-9 rounded-lg bg-surface-container flex items-center justify-center border border-glass-border shadow-inner overflow-hidden shrink-0';

    const iconImg = document.createElement('img');
    iconImg.src = getAppIconUrl(this.app.path);
    iconImg.alt = this.app.name;
    iconImg.className = 'w-full h-full object-contain';
    iconImg.loading = 'lazy';
    iconImg.onerror = () => {
      iconImg.style.display = 'none';
      iconBox.innerHTML = `<span class="material-symbols-outlined text-secondary text-[20px]">folder</span>`;
    };
    iconBox.appendChild(iconImg);

    // App Meta
    const metaBox = document.createElement('div');
    metaBox.className = 'flex-1 min-w-0 flex flex-col justify-center';

    const nameRow = document.createElement('div');
    nameRow.className = 'flex items-center gap-1.5';

    const nameSpan = document.createElement('span');
    nameSpan.className = `font-medium text-xs truncate ${
      isSelected ? 'text-on-primary-container font-bold' : 'text-on-surface'
    }`;
    nameSpan.textContent = this.app.name;
    nameRow.appendChild(nameSpan);

    if (this.app.is_running) {
      const runDot = document.createElement('span');
      runDot.className = 'w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0';
      runDot.title = 'Running Application';
      nameRow.appendChild(runDot);
    }

    const subRow = document.createElement('div');
    subRow.className = 'flex items-center gap-1.5 text-[10px] text-on-surface-variant/80 truncate';

    if (this.app.has_custom_icon) {
      subRow.innerHTML = `<span class="text-primary font-semibold flex items-center gap-0.5"><span class="material-symbols-outlined text-[11px]">check_circle</span> Custom Icon</span>`;
    } else {
      subRow.innerHTML = `<span>Native Bundle</span>`;
    }

    metaBox.appendChild(nameRow);
    metaBox.appendChild(subRow);

    topRow.appendChild(checkbox);
    topRow.appendChild(iconBox);
    topRow.appendChild(metaBox);

    // Granular Manual Action Toolbar (Visible on hover or selection)
    const actionToolbar = document.createElement('div');
    actionToolbar.className =
      'flex items-center justify-between gap-1 pt-1.5 border-t border-glass-border/60 opacity-90 group-hover:opacity-100 transition-opacity';

    // 1. Apply Studio Canvas Action Button
    const btnApplyStudio = document.createElement('button');
    btnApplyStudio.className =
      'p-1 px-1.5 rounded-md bg-surface-container hover:bg-primary hover:text-on-primary text-on-surface-variant text-[10px] font-medium transition-colors flex items-center gap-1 shadow-sm cursor-pointer';
    btnApplyStudio.title = `Apply current Studio Canvas design to ${this.app.name}`;
    btnApplyStudio.innerHTML = `<span class="material-symbols-outlined text-[13px]">palette</span><span>Studio</span>`;
    btnApplyStudio.addEventListener('click', (e) => {
      e.stopPropagation();
      this.handleApplyStudio(card);
    });

    // 2. Generate with AGY AI Action Button
    const btnAiGenerate = document.createElement('button');
    btnAiGenerate.className =
      'p-1 px-1.5 rounded-md bg-surface-container hover:bg-primary-container hover:text-on-primary-container text-on-surface-variant text-[10px] font-medium transition-colors flex items-center gap-1 shadow-sm cursor-pointer';
    btnAiGenerate.title = `Send ${this.app.name} to AGY AI Generator`;
    btnAiGenerate.innerHTML = `<span class="material-symbols-outlined text-[13px] text-primary">auto_awesome</span><span>AI</span>`;
    btnAiGenerate.addEventListener('click', (e) => {
      e.stopPropagation();
      this.handleSendToAI();
    });

    // 3. Search on macosicons.com Gallery Button
    const btnCloudSearch = document.createElement('button');
    btnCloudSearch.className =
      'p-1 px-1.5 rounded-md bg-surface-container hover:bg-primary-container hover:text-on-primary-container text-on-surface-variant text-[10px] font-medium transition-colors flex items-center gap-1 shadow-sm cursor-pointer';
    btnCloudSearch.title = `Search macosicons.com community gallery for ${this.app.name}`;
    btnCloudSearch.innerHTML = `<span class="material-symbols-outlined text-[13px] text-tertiary">cloud</span><span>Cloud</span>`;
    btnCloudSearch.addEventListener('click', (e) => {
      e.stopPropagation();
      this.handleSearchCloud();
    });

    // 4. 1-Click Auto-Fetch from macosicons.com Button
    const btnAutoFetch = document.createElement('button');
    btnAutoFetch.className =
      'p-1 px-1.5 rounded-md bg-surface-container hover:bg-primary hover:text-on-primary text-on-surface-variant text-[10px] font-medium transition-colors flex items-center gap-1 shadow-sm cursor-pointer';
    btnAutoFetch.title = `1-Click Auto-Fetch official .icns from macosicons.com for ${this.app.name}`;
    btnAutoFetch.innerHTML = `<span class="material-symbols-outlined text-[13px]">bolt</span>`;
    btnAutoFetch.addEventListener('click', (e) => {
      e.stopPropagation();
      this.handleSingleAutoFetch(card);
    });

    // 5. Restore Button (if custom icon is present)
    const btnRestore = document.createElement('button');
    btnRestore.className =
      'p-1 px-1.5 rounded-md bg-surface-container hover:bg-error hover:text-on-error text-on-surface-variant text-[10px] font-medium transition-colors flex items-center gap-1 shadow-sm cursor-pointer';
    btnRestore.title = `Restore ${this.app.name} to original factory icon`;
    btnRestore.innerHTML = `<span class="material-symbols-outlined text-[13px]">undo</span>`;
    btnRestore.addEventListener('click', (e) => {
      e.stopPropagation();
      this.handleRestore(card);
    });

    actionToolbar.appendChild(btnApplyStudio);
    actionToolbar.appendChild(btnAiGenerate);
    actionToolbar.appendChild(btnCloudSearch);
    actionToolbar.appendChild(btnAutoFetch);
    if (this.app.has_custom_icon) {
      actionToolbar.appendChild(btnRestore);
    }

    card.appendChild(topRow);
    card.appendChild(actionToolbar);

    // Clicking card marks it as selected target
    card.addEventListener('click', () => {
      toggleAppSelection(this.app.path);
    });

    return card;
  }

  /**
   * Mode 1: Apply current Studio Canvas design
   */
  private async handleApplyStudio(card: HTMLElement): Promise<void> {
    if (this.isProcessing) return;
    this.isProcessing = true;
    card.style.opacity = '0.5';

    try {
      const canvas = this.canvasGetter ? this.canvasGetter() : null;
      const iconB64 = canvas ? canvas.toDataURL('image/png') : undefined;

      const res = await injectIconApi({
        app_path: this.app.path,
        app_name: this.app.name,
        icon_b64: iconB64,
        refresh: true,
      });

      if (res.success || !res.error) {
        showToast({
          title: 'Studio Icon Applied',
          message: `Retina Studio artwork injected into ${this.app.name}!`,
          type: 'success',
        });

        this.app.has_custom_icon = true;
        const apps = $apps.get().map((a) => (a.path === this.app.path ? { ...a, has_custom_icon: true } : a));
        setApps(apps);
      } else {
        showToast({
          title: 'Injection Failed',
          message: res.error || 'Could not inject icon',
          type: 'error',
        });
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unknown error';
      showToast({ title: 'Injection Error', message: msg, type: 'error' });
    } finally {
      this.isProcessing = false;
      card.style.opacity = '1';
    }
  }

  /**
   * Mode 2: Send app name to AGY AI Generator
   */
  private handleSendToAI(): void {
    // Select this app as the active target
    $selectedAppPaths.set(new Set([this.app.path]));

    const promptText = `3D glass icon for ${this.app.name} with vibrant neon accents and soft organic shadow`;
    setAIPrompt(promptText);

    // Scroll and highlight AI panel in right column
    const aiPanel = document.getElementById('agy-ai-generator-panel');
    if (aiPanel) {
      aiPanel.scrollIntoView({ behavior: 'smooth' });
      aiPanel.classList.add('ring-2', 'ring-primary');
      setTimeout(() => aiPanel.classList.remove('ring-2', 'ring-primary'), 1400);
    }

    showToast({
      title: 'AGY AI Ready',
      message: `Prompt pre-filled for ${this.app.name}. Click "Generate Icon" in Right Column!`,
      type: 'info',
    });
  }

  /**
   * Mode 3: Search macosicons.com gallery specifically for this app
   */
  private handleSearchCloud(): void {
    // Select this app as the active target
    $selectedAppPaths.set(new Set([this.app.path]));

    // Switch to cloud gallery tab
    setActiveTab('gallery');

    // Trigger cloud search with app name
    const gallerySearchInput = document.getElementById('macosicons-search-input') as HTMLInputElement | null;
    if (gallerySearchInput) {
      gallerySearchInput.value = this.app.name;
    }

    const gallerySection = document.getElementById('macosicons-gallery-section');
    if (gallerySection) {
      const btnSearch = gallerySection.querySelector('button');
      if (btnSearch) btnSearch.click();
    }

    showToast({
      title: 'Community Gallery',
      message: `Searching macosicons.com for "${this.app.name}"... Click Inject on your favorite icon!`,
      type: 'info',
    });
  }

  /**
   * Mode 4: 1-Click Auto-Fetch from macosicons.com
   */
  private async handleSingleAutoFetch(card: HTMLElement): Promise<void> {
    if (this.isProcessing) return;
    this.isProcessing = true;
    card.style.opacity = '0.5';

    showToast({
      title: 'Auto-Fetching Icon',
      message: `Searching and downloading .icns for ${this.app.name}...`,
      type: 'info',
    });

    try {
      const res = await batchAutoFetchApi(
        [{ app_path: this.app.path, app_name: this.app.name }],
        true
      );

      if (res.success || !res.error) {
        showToast({
          title: 'Cloud Icon Injected',
          message: `Official community .icns downloaded & applied to ${this.app.name}!`,
          type: 'success',
        });

        this.app.has_custom_icon = true;
        const apps = $apps.get().map((a) => (a.path === this.app.path ? { ...a, has_custom_icon: true } : a));
        setApps(apps);
      } else {
        showToast({
          title: 'Auto-Fetch Failed',
          message: res.error || `No matching cloud icon found for ${this.app.name}`,
          type: 'warning',
        });
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error auto-fetching icon';
      showToast({ title: 'Error', message: msg, type: 'error' });
    } finally {
      this.isProcessing = false;
      card.style.opacity = '1';
    }
  }

  /**
   * Restore factory default icon
   */
  private async handleRestore(card: HTMLElement): Promise<void> {
    if (this.isProcessing) return;
    this.isProcessing = true;
    card.style.opacity = '0.5';

    try {
      const res = await restoreIconApi(this.app.path, true);

      if (res.success || !res.error) {
        showToast({
          title: 'Icon Restored',
          message: `Restored ${this.app.name} to factory default icon.`,
          type: 'info',
        });

        this.app.has_custom_icon = false;
        const apps = $apps.get().map((a) => (a.path === this.app.path ? { ...a, has_custom_icon: false } : a));
        setApps(apps);
      } else {
        showToast({
          title: 'Restore Failed',
          message: res.error || 'Could not restore icon',
          type: 'error',
        });
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unknown error';
      showToast({ title: 'Restore Error', message: msg, type: 'error' });
    } finally {
      this.isProcessing = false;
      card.style.opacity = '1';
    }
  }
}
