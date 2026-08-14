import { getAppIconUrl } from '@/api/appsApi';
import { injectIconApi, restoreIconApi } from '@/api/injectApi';
import { toggleAppSelection, $selectedAppPaths, setApps, $apps } from '@/stores/appStore';
import { showToast } from '@/stores/toastStore';
import { lucideSvg, Icons } from '@/utils/icons';
import type { MacApp } from '@/types/app';

/**
 * AppCard Component
 * Displays application details, custom icon badge, selection toggle, and 1-click Inject/Restore actions.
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
    const card = document.createElement('div');
    card.className =
      'app-card relative p-4 rounded-3xl bg-[var(--bg-card)] backdrop-blur-xl border border-[var(--border-glass)] hover:border-purple-500/50 hover:shadow-xl hover:shadow-purple-500/10 transition-spring flex flex-col justify-between gap-3.5 group select-none';
    card.style.contain = 'paint';

    const isSelected = $selectedAppPaths.get().has(this.app.path);

    // Top Section: Checkbox + Icon + Info + Badge
    const topSection = document.createElement('div');
    topSection.className = 'flex items-start gap-3';

    // Selection Checkbox
    const checkWrapper = document.createElement('label');
    checkWrapper.className = 'flex items-center cursor-pointer mt-1';
    checkWrapper.setAttribute('aria-label', `Select ${this.app.name}`);

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = isSelected;
    checkbox.className = 'w-4 h-4 rounded-lg accent-purple-600 cursor-pointer';
    checkbox.addEventListener('change', () => {
      toggleAppSelection(this.app.path);
    });

    checkWrapper.appendChild(checkbox);

    // App Icon Preview
    const iconContainer = document.createElement('div');
    iconContainer.className =
      'w-12 h-12 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] flex items-center justify-center p-1.5 shrink-0 overflow-hidden shadow-inner';

    const iconImg = document.createElement('img');
    iconImg.src = getAppIconUrl(this.app.path);
    iconImg.alt = this.app.name;
    iconImg.className = 'w-full h-full object-contain';
    iconImg.loading = 'lazy';
    iconImg.onerror = () => {
      iconImg.style.display = 'none';
      iconContainer.innerHTML = `<span class="text-[var(--text-muted)]">${lucideSvg(Icons.Box, { size: 20 })}</span>`;
    };

    iconContainer.appendChild(iconImg);

    // App Meta Details
    const metaContainer = document.createElement('div');
    metaContainer.className = 'flex-1 min-w-0 flex flex-col gap-0.5';

    const nameRow = document.createElement('div');
    nameRow.className = 'flex items-center gap-1.5';

    const nameSpan = document.createElement('span');
    nameSpan.className = 'text-xs font-bold text-[var(--text-primary)] truncate';
    nameSpan.textContent = this.app.name;

    nameRow.appendChild(nameSpan);

    if (this.app.is_running) {
      const runDot = document.createElement('span');
      runDot.className = 'w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0';
      runDot.title = 'Running';
      nameRow.appendChild(runDot);
    }

    const bundleSpan = document.createElement('span');
    bundleSpan.className = 'text-[11px] font-mono text-[var(--text-muted)] truncate';
    bundleSpan.textContent = this.app.bundle_id || this.app.path;

    // Status Badge
    const badgeSpan = document.createElement('span');
    if (this.app.has_custom_icon) {
      badgeSpan.className =
        'inline-flex items-center gap-1 mt-1 w-max px-2 py-0.5 rounded-md text-[10px] font-semibold bg-purple-500/15 text-purple-400 border border-purple-500/20';
      badgeSpan.innerHTML = `
        ${lucideSvg(Icons.Sparkles, { size: 10 })}
        <span>Custom Icon</span>
      `;
    } else {
      badgeSpan.className =
        'inline-flex items-center mt-1 w-max px-2 py-0.5 rounded-md text-[10px] font-medium text-[var(--text-muted)] bg-[var(--bg-surface)] border border-[var(--border-hairline)]';
      badgeSpan.textContent = 'Native';
    }

    metaContainer.appendChild(nameRow);
    metaContainer.appendChild(bundleSpan);
    metaContainer.appendChild(badgeSpan);

    topSection.appendChild(checkWrapper);
    topSection.appendChild(iconContainer);
    topSection.appendChild(metaContainer);

    // Bottom Action Buttons Row
    const actionRow = document.createElement('div');
    actionRow.className = 'flex items-center gap-2 pt-2 border-t border-[var(--border-hairline)]';

    // 1-Click Inject Button
    const injectBtn = document.createElement('button');
    injectBtn.className =
      'btn-inject btn-primary flex-1 py-1.5 px-3 rounded-xl text-xs font-semibold bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-sm transition-spring cursor-pointer flex items-center justify-center gap-1.5';
    injectBtn.innerHTML = `
      ${lucideSvg(Icons.Zap, { size: 13 })}
      <span>Apply Icon</span>
    `;
    injectBtn.addEventListener('click', () => this.handleInject(card, badgeSpan));

    // Factory Restore Button
    const restoreBtn = document.createElement('button');
    restoreBtn.className =
      'btn-restore py-1.5 px-2.5 rounded-xl text-xs font-medium bg-[var(--bg-surface)] hover:bg-[var(--bg-card-hover)] text-[var(--text-secondary)] hover:text-rose-400 border border-[var(--border-hairline)] transition-spring cursor-pointer flex items-center justify-center';
    restoreBtn.title = 'Restore Factory Default Icon';
    restoreBtn.innerHTML = lucideSvg(Icons.RotateCcw, { size: 13 });
    restoreBtn.addEventListener('click', () => this.handleRestore(card, badgeSpan));

    actionRow.appendChild(injectBtn);
    actionRow.appendChild(restoreBtn);

    card.appendChild(topSection);
    card.appendChild(actionRow);

    return card;
  }

  private async handleInject(card: HTMLElement, badgeSpan: HTMLElement): Promise<void> {
    if (this.isProcessing) return;
    this.isProcessing = true;
    card.style.opacity = '0.6';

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
          message: `Successfully customized icon for ${this.app.name}!`,
          type: 'success',
        });

        // Optimistic state update
        this.app.has_custom_icon = true;
        badgeSpan.className =
          'inline-flex items-center gap-1 mt-1 w-max px-2 py-0.5 rounded-md text-[10px] font-semibold bg-purple-500/15 text-purple-400 border border-purple-500/20';
        badgeSpan.innerHTML = `
          ${lucideSvg(Icons.Sparkles, { size: 10 })}
          <span>Custom Icon</span>
        `;

        // Update in store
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

  private async handleRestore(card: HTMLElement, badgeSpan: HTMLElement): Promise<void> {
    if (this.isProcessing) return;
    this.isProcessing = true;
    card.style.opacity = '0.6';

    try {
      const res = await restoreIconApi(this.app.path, true);

      if (res.success || !res.error) {
        showToast({
          title: 'Icon Restored',
          message: `Restored ${this.app.name} to factory default icon.`,
          type: 'info',
        });

        // Optimistic state update
        this.app.has_custom_icon = false;
        badgeSpan.className =
          'inline-flex items-center mt-1 w-max px-2 py-0.5 rounded-md text-[10px] font-medium text-[var(--text-muted)] bg-[var(--bg-surface)] border border-[var(--border-hairline)]';
        badgeSpan.textContent = 'Native';

        // Update in store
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
