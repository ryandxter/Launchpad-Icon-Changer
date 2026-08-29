import { BaseComponent } from '../Common/BaseComponent';
import { $apps, $selectedAppPaths } from '@/stores/appStore';
import { setActiveView } from '@/stores/uiStore';
import { InjectionService } from '@/services/injectionService';
import type { MacApp } from '@/types/app';

export class AppMetaInspector extends BaseComponent {
  public render(): HTMLElement {
    const card = document.createElement('div');
    card.id = 'app-meta-inspector-card';
    card.className =
      'bg-glass-bg backdrop-blur-[40px] border border-glass-border rounded-xl shadow-[0_8px_30px_rgba(0,0,0,0.04)] p-4 flex flex-col gap-3 select-none';

    this.container = card;

    const renderInspector = () => {
      const allApps = $apps.get();
      const selectedPaths = $selectedAppPaths.get();

      card.innerHTML = '';

      if (selectedPaths.size === 0) {
        // Empty State
        const empty = document.createElement('div');
        empty.className = 'py-6 px-2 flex flex-col items-center justify-center text-center gap-2.5';
        empty.innerHTML = `
          <div class="w-10 h-10 rounded-xl bg-surface-variant flex items-center justify-center text-outline-variant">
            <span class="material-symbols-outlined text-[22px]">info</span>
          </div>
          <div>
            <div class="text-xs font-semibold text-on-surface">No App Selected</div>
            <div class="text-[11px] text-on-surface-variant mt-0.5">
              Select an application in App Explorer to inspect metadata and icon details.
            </div>
          </div>
        `;
        card.appendChild(empty);
        return;
      }

      // Get first selected app
      const firstSelectedPath = Array.from(selectedPaths)[0] || '';
      const selectedApp: MacApp = allApps.find((a) => (a.app_path || a.path) === firstSelectedPath) || {
        name: firstSelectedPath.split('/').pop()?.replace('.app', '') || 'Application',
        app_path: firstSelectedPath,
        path: firstSelectedPath,
        bundle_id: 'com.apple.application',
        version: '1.0',
        architecture: 'Universal',
        icon_url: '',
        has_custom_icon: false,
        is_running: false,
      };

      // Header
      const header = document.createElement('div');
      header.className = 'flex items-center justify-between border-b border-glass-border pb-2.5';
      header.innerHTML = `
        <div class="text-[11px] font-bold text-outline-variant tracking-wider uppercase">App Inspector</div>
        <span class="px-2 py-0.5 rounded-full text-[10px] font-mono bg-surface-container text-on-surface-variant">
          ${selectedPaths.size > 1 ? `${selectedPaths.size} selected` : 'Single'}
        </span>
      `;
      card.appendChild(header);

      // App Profile Row
      const profile = document.createElement('div');
      profile.className = 'flex items-center gap-3 py-1';

      const iconImg = document.createElement('img');
      iconImg.className = 'w-14 h-14 rounded-2xl object-contain bg-surface-container border border-glass-border shrink-0 shadow-xs';
      iconImg.src = selectedApp.icon_url || '';
      iconImg.alt = selectedApp.name;
      iconImg.onerror = () => {
        iconImg.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 24 24'%3E%3Cpath fill='%23666' d='M4 4h16v16H4z'/%3E%3C/svg%3E";
      };

      const meta = document.createElement('div');
      meta.className = 'flex-1 min-w-0';
      meta.innerHTML = `
        <h4 class="text-sm font-bold text-on-surface truncate">${selectedApp.name}</h4>
        <p class="text-[11px] font-mono text-outline-variant truncate">${selectedApp.bundle_id || 'Unknown Bundle ID'}</p>
        <p class="text-[10px] text-on-surface-variant mt-0.5">v${selectedApp.version || '1.0'} ${selectedApp.architecture ? `• ${selectedApp.architecture}` : ''}</p>
      `;

      profile.appendChild(iconImg);
      profile.appendChild(meta);
      card.appendChild(profile);

      // Badges
      const badgesRow = document.createElement('div');
      badgesRow.className = 'flex items-center gap-1.5 flex-wrap';

      const customBadge = document.createElement('span');
      customBadge.className = selectedApp.has_custom_icon
        ? 'px-2 py-0.5 rounded-md text-[10px] font-medium bg-primary-container text-on-primary-container'
        : 'px-2 py-0.5 rounded-md text-[10px] font-medium bg-surface-container text-on-surface-variant';
      customBadge.textContent = selectedApp.has_custom_icon ? 'Custom Squircle' : 'Native Icon';

      const runningBadge = document.createElement('span');
      runningBadge.className = selectedApp.is_running
        ? 'px-2 py-0.5 rounded-md text-[10px] font-medium bg-secondary-container text-on-secondary-container flex items-center gap-1'
        : 'px-2 py-0.5 rounded-md text-[10px] font-medium bg-surface-container text-outline-variant';
      runningBadge.innerHTML = selectedApp.is_running
        ? '<span class="w-1.5 h-1.5 rounded-full bg-secondary"></span>Running'
        : 'Inactive';

      badgesRow.appendChild(customBadge);
      badgesRow.appendChild(runningBadge);

      const isRoot = Boolean(selectedApp.is_root_owned ?? selectedApp.isRootOwned);
      const isWritable = selectedApp.is_writable !== undefined ? selectedApp.is_writable : (selectedApp.isWritable !== undefined ? selectedApp.isWritable : true);

      if (isRoot || !isWritable) {
        const rootBadge = document.createElement('span');
        rootBadge.id = 'badge-inspector-root-elevation';
        rootBadge.className =
          'px-2 py-0.5 rounded-md text-[10px] font-medium bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center gap-1 border border-amber-500/20';
        rootBadge.innerHTML = '<span class="material-symbols-outlined text-[12px]">lock</span>Auto-Elevates on Inject';
        rootBadge.title = 'This app is root-owned. Launchpad Icon Studio will automatically request administrator privileges via macOS Touch ID or Password when injecting icons.';
        badgesRow.appendChild(rootBadge);
      }

      card.appendChild(badgesRow);

      // Path Info
      const pathBox = document.createElement('div');
      pathBox.className = 'p-2 rounded-lg bg-surface-container-lowest border border-glass-border text-[10px] font-mono text-outline-variant break-all';
      pathBox.textContent = selectedApp.app_path || selectedApp.path || 'Unknown path';
      card.appendChild(pathBox);

      // 3 Dedicated Action Buttons
      const actions = document.createElement('div');
      actions.className = 'flex flex-col gap-2 pt-1';

      // 1. Search macOSIcons
      const searchCloudBtn = document.createElement('button');
      searchCloudBtn.id = 'btn-inspector-search-cloud';
      searchCloudBtn.className =
        'w-full py-2 px-3 rounded-lg bg-primary hover:bg-primary-hover text-on-primary text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-xs';
      searchCloudBtn.innerHTML =
        '<span class="material-symbols-outlined text-[16px]">travel_explore</span><span>Search macOSIcons</span>';
      searchCloudBtn.addEventListener('click', () => {
        setActiveView('gallery');
        const galleryInput = document.getElementById('macosicons-search-input') as HTMLInputElement | null;
        if (galleryInput) {
          galleryInput.value = selectedApp.name;
          galleryInput.dispatchEvent(new Event('input', { bubbles: true }));
        }
      });

      // 2. Reveal in Finder
      const revealFinderBtn = document.createElement('button');
      revealFinderBtn.id = 'btn-inspector-reveal-finder';
      revealFinderBtn.className =
        'w-full py-1.5 px-3 rounded-lg border border-glass-border bg-surface-container hover:bg-surface-variant text-on-surface text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer';
      revealFinderBtn.innerHTML =
        '<span class="material-symbols-outlined text-[15px]">folder_open</span><span>Reveal in Finder</span>';
      revealFinderBtn.addEventListener('click', () => {
        const appPath = selectedApp.app_path || selectedApp.path;
        if (appPath && (window as unknown as { electronAPI?: { showItemInFolder?: (p: string) => void } }).electronAPI?.showItemInFolder) {
          (window as unknown as { electronAPI: { showItemInFolder: (p: string) => void } }).electronAPI.showItemInFolder(appPath);
        }
      });

      // 3. Restore Factory Icon
      const restoreBtn = document.createElement('button');
      restoreBtn.id = 'btn-inspector-restore';
      restoreBtn.className =
        'w-full py-1.5 px-3 rounded-lg border border-glass-border bg-surface-container hover:bg-red-500/20 text-on-surface-variant text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer';
      restoreBtn.innerHTML =
        '<span class="material-symbols-outlined text-[15px]">settings_backup_restore</span><span>Restore Factory Icon</span>';
      
      if (!selectedApp.has_custom_icon) {
        restoreBtn.disabled = true;
        restoreBtn.classList.add('opacity-50', 'cursor-not-allowed', 'pointer-events-none');
      } else {
        restoreBtn.addEventListener('click', async () => {
          const appPath = selectedApp.app_path || selectedApp.path;
          if (!appPath) return;
          await InjectionService.restoreIcon(appPath, selectedApp.name, true);
        });
      }

      actions.appendChild(searchCloudBtn);
      actions.appendChild(revealFinderBtn);
      actions.appendChild(restoreBtn);
      card.appendChild(actions);
    };

    this.subscribe($apps, renderInspector);
    this.subscribe($selectedAppPaths, renderInspector);

    return card;
  }
}
