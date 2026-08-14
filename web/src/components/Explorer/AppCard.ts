import { getAppIconUrl } from '@/api/appsApi';
import { injectIconApi, restoreIconApi } from '@/api/injectApi';
import { toggleAppSelection, $selectedAppPaths, setApps, $apps } from '@/stores/appStore';
import { showToast } from '@/stores/toastStore';
import type { MacApp } from '@/types/app';

/**
 * AppCard Component
 * Displays application details, custom icon badge, checkbox selection, and 1-click Inject/Restore actions.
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
    card.className = `flex flex-col gap-2 p-2.5 rounded-lg border transition-all duration-200 cursor-pointer group select-none ${
      isSelected
        ? 'bg-primary-container/70 border-primary/40 shadow-sm'
        : 'bg-surface-container-lowest/70 hover:bg-surface-container/60 border-glass-border shadow-sm'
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
      'w-9 h-9 rounded-lg bg-surface-container-lowest flex items-center justify-center border border-glass-border shadow-sm overflow-hidden shrink-0';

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
      isSelected ? 'text-on-primary-container font-semibold' : 'text-on-surface'
    }`;
    nameSpan.textContent = this.app.name;
    nameRow.appendChild(nameSpan);

    if (this.app.is_running) {
      const runDot = document.createElement('span');
      runDot.className = 'w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0';
      runDot.title = 'Running';
      nameRow.appendChild(runDot);
    }

    const subRow = document.createElement('div');
    subRow.className = 'flex items-center gap-1.5 text-[10px] text-on-surface-variant/80 truncate';

    if (this.app.has_custom_icon) {
      subRow.innerHTML = `<span class="text-primary font-semibold">Custom Icon</span>`;
    } else {
      subRow.innerHTML = `<span>Native</span>`;
    }

    metaBox.appendChild(nameRow);
    metaBox.appendChild(subRow);

    // Quick Action Trigger Button (Inject icon)
    const injectBtn = document.createElement('button');
    injectBtn.className =
      'opacity-0 group-hover:opacity-100 p-1 rounded-md bg-primary text-on-primary text-[10px] font-semibold transition-opacity flex items-center justify-center shrink-0 shadow-sm hover:scale-105';
    injectBtn.title = `Apply studio icon to ${this.app.name}`;
    injectBtn.innerHTML = `<span class="material-symbols-outlined text-[14px]">bolt</span>`;
    injectBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.handleInject(card);
    });

    // Restore button if custom icon
    const restoreBtn = document.createElement('button');
    restoreBtn.className =
      'opacity-0 group-hover:opacity-100 p-1 rounded-md bg-surface-container text-on-surface-variant hover:text-error text-[10px] transition-opacity flex items-center justify-center shrink-0 border border-glass-border';
    restoreBtn.title = 'Restore factory default icon';
    restoreBtn.innerHTML = `<span class="material-symbols-outlined text-[14px]">undo</span>`;
    restoreBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.handleRestore(card);
    });

    topRow.appendChild(checkbox);
    topRow.appendChild(iconBox);
    topRow.appendChild(metaBox);
    topRow.appendChild(injectBtn);
    if (this.app.has_custom_icon) {
      topRow.appendChild(restoreBtn);
    }

    card.appendChild(topRow);

    // Clicking card toggles selection
    card.addEventListener('click', () => {
      toggleAppSelection(this.app.path);
    });

    return card;
  }

  private async handleInject(card: HTMLElement): Promise<void> {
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
          title: 'Icon Injected',
          message: `Successfully updated icon for ${this.app.name}!`,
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
      showToast({
        title: 'Injection Error',
        message: msg,
        type: 'error',
      });
    } finally {
      this.isProcessing = false;
      card.style.opacity = '1';
    }
  }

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
      showToast({
        title: 'Restore Error',
        message: msg,
        type: 'error',
      });
    } finally {
      this.isProcessing = false;
      card.style.opacity = '1';
    }
  }
}
