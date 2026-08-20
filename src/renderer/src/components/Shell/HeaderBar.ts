import { BaseComponent } from '../Common/BaseComponent';
import {
  $activeView,
  $isBackendOnline,
  $backendPort,
  toggleSidebar,
  toggleInspector,
  openModal,
  type StudioView,
} from '@/stores/uiStore';
import { $themeMode, setThemeMode } from '@/stores/themeStore';
import { refreshDockApi } from '@/api/injectApi';
import { showToast } from '@/stores/toastStore';

export class HeaderBar extends BaseComponent {
  public render(): HTMLElement {
    const header = document.createElement('header');
    header.id = 'app-header-bar';
    header.className =
      'w-full h-[52px] bg-glass-bg backdrop-blur-[40px] border-b border-glass-border flex items-center justify-between px-4 z-40 select-none app-drag-region traffic-light-clearance';

    // 1. Left Section: Sidebar Toggle
    const left = document.createElement('div');
    left.className = 'flex items-center gap-3 app-no-drag';

    const sidebarToggleBtn = document.createElement('button');
    sidebarToggleBtn.id = 'btn-toggle-sidebar';
    sidebarToggleBtn.className =
      'w-8 h-8 rounded-lg flex items-center justify-center text-on-surface-variant hover:text-primary hover:bg-surface-variant/50 transition-colors cursor-pointer';
    sidebarToggleBtn.title = 'Toggle Sidebar (⌘S)';
    sidebarToggleBtn.innerHTML = '<span class="material-symbols-outlined text-[20px]">dock_to_left</span>';
    this.addEventListener(sidebarToggleBtn, 'click', () => toggleSidebar());

    left.appendChild(sidebarToggleBtn);

    // 2. Center Section: Dynamic Breadcrumb View Title (Zero Studio Prefix)
    const center = document.createElement('div');
    center.className = 'flex items-center gap-2 text-xs font-medium text-on-surface-variant app-no-drag';

    const breadcrumbCurrent = document.createElement('span');
    breadcrumbCurrent.id = 'header-breadcrumb-current';
    breadcrumbCurrent.className = 'text-on-surface font-semibold';
    breadcrumbCurrent.textContent = 'App Explorer';

    center.appendChild(breadcrumbCurrent);

    // 3. Right Section: Quick Search Pill, Doctor Button, Health Indicator, Theme Switcher, Refresh Dock, Inspector Toggle
    const right = document.createElement('div');
    right.className = 'flex items-center gap-2 app-no-drag';

    // Quick Search Pill (⌘K)
    const searchPill = document.createElement('button');
    searchPill.id = 'header-search-pill';
    searchPill.className =
      'hidden sm:flex items-center gap-2 px-2.5 py-1 rounded-lg bg-surface-container-lowest border border-glass-border text-xs text-on-surface-variant hover:border-primary/40 transition-all cursor-pointer shadow-xs';
    searchPill.innerHTML = `
      <span class="material-symbols-outlined text-[16px] text-outline-variant">search</span>
      <span class="text-xs">Quick search...</span>
      <kbd class="ml-2 px-1.5 py-0.5 rounded bg-surface-variant font-mono text-[10px] text-on-surface-variant font-medium">⌘K</kbd>
    `;
    this.addEventListener(searchPill, 'click', () => {
      const searchInput = (document.getElementById('app-search-input') ||
        document.getElementById('macosicons-search-input') ||
        document.getElementById('search-box')) as HTMLInputElement | null;
      if (searchInput) {
        searchInput.focus();
        searchInput.select();
      }
    });

    // Launchpad Doctor Quick Button (⌘D)
    const doctorBtn = document.createElement('button');
    doctorBtn.id = 'header-doctor-btn';
    doctorBtn.className =
      'w-8 h-8 rounded-lg flex items-center justify-center text-on-surface-variant hover:text-primary hover:bg-surface-variant/50 transition-colors cursor-pointer';
    doctorBtn.title = 'Launchpad Doctor (⌘D)';
    doctorBtn.innerHTML = '<span class="material-symbols-outlined text-[18px]">healing</span>';
    this.addEventListener(doctorBtn, 'click', () => openModal('system-doctor'));

    // Backend Status Badge
    const statusBadge = document.createElement('div');
    statusBadge.id = 'header-backend-status';
    statusBadge.className = 'flex items-center gap-1.5 px-2 py-1 rounded-md text-[11px] font-medium';

    // Theme Switcher
    const themeBtn = document.createElement('button');
    themeBtn.id = 'header-theme-toggle';
    themeBtn.className =
      'w-8 h-8 rounded-lg flex items-center justify-center text-on-surface-variant hover:text-primary hover:bg-surface-variant/50 transition-colors cursor-pointer';
    themeBtn.title = 'Switch Theme Mode';
    this.addEventListener(themeBtn, 'click', () => {
      const current = $themeMode.get();
      if (current === 'system') setThemeMode('dark');
      else if (current === 'dark') setThemeMode('light');
      else setThemeMode('system');
    });

    // Refresh Dock Button
    const refreshDockBtn = document.createElement('button');
    refreshDockBtn.id = 'header-refresh-dock';
    refreshDockBtn.className =
      'w-8 h-8 rounded-lg flex items-center justify-center text-on-surface-variant hover:text-primary hover:bg-surface-variant/50 transition-all cursor-pointer';
    refreshDockBtn.title = 'Refresh macOS Dock (⌘R)';
    refreshDockBtn.innerHTML = '<span class="material-symbols-outlined text-[18px]">sync</span>';
    this.addEventListener(refreshDockBtn, 'click', async () => {
      refreshDockBtn.classList.add('rotate-180');
      try {
        await refreshDockApi();
        showToast({ title: 'Dock Refreshed', message: 'macOS icon cache flushed.', type: 'success' });
      } catch (err) {
        console.error('Dock refresh failed:', err);
      } finally {
        setTimeout(() => refreshDockBtn.classList.remove('rotate-180'), 500);
      }
    });

    // Inspector Toggle Button (⌘I)
    const inspectorToggleBtn = document.createElement('button');
    inspectorToggleBtn.id = 'btn-toggle-inspector';
    inspectorToggleBtn.className =
      'w-8 h-8 rounded-lg flex items-center justify-center text-on-surface-variant hover:text-primary hover:bg-surface-variant/50 transition-colors cursor-pointer';
    inspectorToggleBtn.title = 'Toggle Inspector (⌘I)';
    inspectorToggleBtn.innerHTML = '<span class="material-symbols-outlined text-[20px]">dock_to_right</span>';
    this.addEventListener(inspectorToggleBtn, 'click', () => toggleInspector());

    right.appendChild(searchPill);
    right.appendChild(doctorBtn);
    right.appendChild(statusBadge);
    right.appendChild(themeBtn);
    right.appendChild(refreshDockBtn);
    right.appendChild(inspectorToggleBtn);

    header.appendChild(left);
    header.appendChild(center);
    header.appendChild(right);

    this.container = header;

    // Reactively update Breadcrumbs
    this.subscribe($activeView, (view: StudioView) => {
      const labels: Record<StudioView, string> = {
        explorer: 'App Explorer',
        gallery: 'macOSIcons Cloud',
        batch: 'Batch Workbench',
      };
      breadcrumbCurrent.textContent = labels[view] || 'App Explorer';
    });

    // Reactively update Backend Status
    const updateBackendBadge = () => {
      const online = $isBackendOnline.get();
      const port = $backendPort.get();
      if (online) {
        statusBadge.className =
          'flex items-center gap-1.5 px-2 py-1 rounded-md text-[11px] font-medium text-primary bg-primary-container/40';
        statusBadge.innerHTML = `<span class="w-2 h-2 rounded-full bg-primary animate-pulse"></span><span>Online (${port})</span>`;
      } else {
        statusBadge.className =
          'flex items-center gap-1.5 px-2 py-1 rounded-md text-[11px] font-medium text-error bg-error-container/40';
        statusBadge.innerHTML = `<span class="w-2 h-2 rounded-full bg-error"></span><span>Offline</span>`;
      }
    };

    this.subscribe($isBackendOnline, updateBackendBadge);
    this.subscribe($backendPort, updateBackendBadge);


    // Reactively update Theme Icon
    this.subscribe($themeMode, (mode) => {
      themeBtn.innerHTML =
        mode === 'dark'
          ? '<span class="material-symbols-outlined text-[18px]">dark_mode</span>'
          : mode === 'light'
          ? '<span class="material-symbols-outlined text-[18px]">light_mode</span>'
          : '<span class="material-symbols-outlined text-[18px]">desktop_windows</span>';
    });

    return header;
  }
}
