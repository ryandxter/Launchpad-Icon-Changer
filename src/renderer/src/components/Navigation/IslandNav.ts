import { $themeMode, setThemeMode } from '@/stores/themeStore';
import { $isBackendOnline, $backendPort, $activeTab, setActiveTab, type StudioTab } from '@/stores/uiStore';
import { refreshDockApi } from '@/api/injectApi';
import { shutdownServerApi } from '@/api/systemApi';
import { showToast } from '@/stores/toastStore';

/**
 * TopNavBar / IslandNav Component
 * Sticky top frosted glass bar with brand identity, view switcher tabs, backend health, and quick actions.
 */
export class IslandNav {
  private container: HTMLElement | null = null;
  private unsubs: Array<() => void> = [];

  public render(): HTMLElement {
    const nav = document.createElement('nav');
    nav.id = 'top-navbar';
    nav.className =
      'bg-glass-bg backdrop-blur-[50px] w-full h-16 sticky top-0 border-b border-glass-border shadow-sm flex justify-between items-center px-4 md:px-6 z-40 select-none app-drag-region traffic-light-clearance';

    // Left: Brand Title & Navigation Tabs
    const leftSection = document.createElement('div');
    leftSection.className = 'flex items-center gap-6 lg:gap-8';

    const brand = document.createElement('div');
    brand.className = 'flex items-center gap-2.5 cursor-pointer app-no-drag';
    brand.innerHTML = `
      <h1 class="font-display text-2xl font-extrabold tracking-tight text-primary">Icon Studio</h1>
    `;
    brand.addEventListener('click', () => setActiveTab('studio'));

    // Navigation Tabs
    const tabList = document.createElement('ul');
    tabList.className = 'hidden md:flex items-center gap-6 app-no-drag';

    const studioTab = document.createElement('li');
    studioTab.id = 'nav-tab-studio';
    studioTab.className =
      'font-semibold text-sm text-primary border-b-2 border-primary pb-1 cursor-pointer transition-colors';
    studioTab.textContent = 'Editor';
    studioTab.addEventListener('click', () => setActiveTab('studio'));

    const canvasTab = document.createElement('li');
    canvasTab.id = 'nav-tab-canvas';
    canvasTab.className =
      'font-semibold text-sm text-on-surface-variant hover:text-primary transition-colors cursor-pointer';
    canvasTab.textContent = 'Canvas';
    canvasTab.addEventListener('click', () => setActiveTab('studio'));

    const galleryTab = document.createElement('li');
    galleryTab.id = 'nav-tab-gallery';
    galleryTab.className =
      'font-semibold text-sm text-on-surface-variant hover:text-primary transition-colors cursor-pointer';
    galleryTab.textContent = 'macosicons.com';
    galleryTab.addEventListener('click', () => setActiveTab('gallery'));

    const apiTab = document.createElement('li');
    apiTab.id = 'nav-tab-api';
    apiTab.className =
      'font-semibold text-sm text-on-surface-variant hover:text-primary transition-colors cursor-pointer';
    apiTab.textContent = 'API Playground';
    apiTab.addEventListener('click', () => {
      window.dispatchEvent(new CustomEvent('open-api-playground'));
    });

    tabList.appendChild(studioTab);
    tabList.appendChild(canvasTab);
    tabList.appendChild(galleryTab);
    tabList.appendChild(apiTab);

    leftSection.appendChild(brand);
    leftSection.appendChild(tabList);

    // Right: Status Icon, Theme Toggle, Refresh Dock & Shutdown Server
    const rightSection = document.createElement('div');
    rightSection.className = 'flex items-center gap-3 md:gap-4 app-no-drag';

    // Cloud Status Icon (Material Symbol)
    const statusIcon = document.createElement('button');
    statusIcon.id = 'nav-status-icon';
    statusIcon.className =
      'material-symbols-outlined text-primary hover:opacity-80 transition-colors cursor-pointer text-[20px] bg-transparent border-0 p-1 flex items-center justify-center';
    statusIcon.textContent = 'cloud_done';
    statusIcon.title = 'Server Online';

    // System Maintenance / Notifications Icon (Material Symbol)
    const notifyIcon = document.createElement('button');
    notifyIcon.id = 'nav-maintenance-icon';
    notifyIcon.className =
      'material-symbols-outlined text-on-surface-variant hover:text-primary transition-colors cursor-pointer text-[20px] bg-transparent border-0 p-1 flex items-center justify-center';
    notifyIcon.textContent = 'notifications';
    notifyIcon.title = 'System Maintenance';
    notifyIcon.addEventListener('click', () => {
      window.dispatchEvent(new CustomEvent('open-maintenance-hub'));
    });

    // Theme Switcher Icon (Material Symbol)
    const themeBtn = document.createElement('button');
    themeBtn.id = 'nav-theme-toggle';
    themeBtn.className =
      'material-symbols-outlined text-on-surface-variant hover:text-primary transition-colors cursor-pointer text-[20px] bg-transparent border-0 p-1 flex items-center justify-center';
    themeBtn.textContent = 'light_mode';
    themeBtn.title = 'Switch Theme (Auto / Dark / Light)';
    themeBtn.addEventListener('click', () => {
      const current = $themeMode.get();
      if (current === 'system') setThemeMode('dark');
      else if (current === 'dark') setThemeMode('light');
      else setThemeMode('system');
    });

    // Refresh Dock Icon Button
    const refreshBtn = document.createElement('button');
    refreshBtn.id = 'nav-refresh-dock';
    refreshBtn.className =
      'material-symbols-outlined text-on-surface-variant hover:text-primary transition-all duration-300 cursor-pointer text-[20px] bg-transparent border-0 p-1 flex items-center justify-center';
    refreshBtn.textContent = 'sync';
    refreshBtn.title = 'Refresh macOS Dock & Clear Icon Cache';
    refreshBtn.addEventListener('click', async () => {
      refreshBtn.classList.add('rotate-180');
      try {
        await refreshDockApi();
        showToast({
          title: 'Dock Refreshed',
          message: 'macOS icon cache flushed successfully.',
          type: 'success',
        });
      } catch (err) {
        console.error('Dock refresh failed:', err);
      } finally {
        setTimeout(() => {
          refreshBtn.classList.remove('rotate-180');
        }, 600);
      }
    });

    // Shutdown Server Button (Power off / Kill process)
    const shutdownBtn = document.createElement('button');
    shutdownBtn.id = 'nav-shutdown-btn';
    shutdownBtn.className =
      'material-symbols-outlined text-error hover:text-white bg-error/10 hover:bg-error border border-error/30 transition-all duration-200 cursor-pointer text-[18px] w-8 h-8 rounded-full ml-1 flex items-center justify-center shadow-sm hover:scale-105 active:scale-95';
    shutdownBtn.textContent = 'power_settings_new';
    shutdownBtn.title = 'Shutdown Server (Exit Background Process)';
    shutdownBtn.setAttribute('aria-label', 'Shutdown Server');
    shutdownBtn.addEventListener('click', async () => {
      const confirmed = window.confirm(
        '⚠️ Are you sure you want to shut down the macOS Icon Studio backend server?\n\nThis will terminate the background Python process and release port 3000.'
      );
      if (!confirmed) return;

      shutdownBtn.disabled = true;
      shutdownBtn.classList.add('opacity-50', 'animate-pulse');

      showToast({
        title: 'Server Shutting Down',
        message: 'The background server process is exiting cleanly.',
        type: 'warning',
      });

      try {
        await shutdownServerApi();
      } catch (err) {
        console.warn('Shutdown triggered (connection closed):', err);
      }

      $isBackendOnline.set(false);

      // Display an in-page modal/overlay notifying the user
      const overlay = document.createElement('div');
      overlay.id = 'server-shutdown-overlay';
      overlay.className =
        'fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4 select-none animate-fade-in';
      overlay.innerHTML = `
        <div class="bg-surface border border-glass-border rounded-2xl p-6 md:p-8 max-w-md w-full text-center shadow-2xl space-y-4">
          <div class="w-14 h-14 rounded-full bg-error/15 border border-error/30 text-error mx-auto flex items-center justify-center text-3xl">
            <span class="material-symbols-outlined text-[32px]">power_settings_new</span>
          </div>
          <h2 class="text-xl font-bold text-on-surface">Server Shutdown Complete</h2>
          <p class="text-sm text-on-surface-variant leading-relaxed">
            The macOS Icon Studio server has terminated cleanly and released port 3000. You no longer need to use <code class="px-1.5 py-0.5 rounded bg-surface-variant font-mono text-xs text-primary">lsof</code>.
          </p>
          <div class="pt-2 flex justify-center">
            <button id="btn-close-window" class="px-5 py-2.5 rounded-xl bg-primary text-on-primary font-semibold text-sm hover:opacity-90 transition-all cursor-pointer">
              Close Window
            </button>
          </div>
        </div>
      `;
      document.body.appendChild(overlay);
      overlay.querySelector('#btn-close-window')?.addEventListener('click', () => {
        window.close();
      });
    });

    rightSection.appendChild(statusIcon);
    rightSection.appendChild(notifyIcon);
    rightSection.appendChild(themeBtn);
    rightSection.appendChild(refreshBtn);
    rightSection.appendChild(shutdownBtn);

    nav.appendChild(leftSection);
    nav.appendChild(rightSection);

    this.container = nav;

    // Reactivity subscriptions
    this.unsubs.push(
      $isBackendOnline.subscribe((online) => {
        const port = $backendPort.get();
        if (online) {
          statusIcon.textContent = 'cloud_done';
          statusIcon.className =
            'material-symbols-outlined text-primary hover:opacity-80 transition-colors cursor-pointer text-[20px] bg-transparent border-0 p-1 flex items-center justify-center';
          statusIcon.title = `Server Online (Port ${port})`;
        } else {
          statusIcon.textContent = 'cloud_off';
          statusIcon.className =
            'material-symbols-outlined text-error hover:opacity-80 transition-colors cursor-pointer text-[20px] bg-transparent border-0 p-1 flex items-center justify-center';
          statusIcon.title = 'Server Offline';
        }
      }),

      $activeTab.subscribe((tab: StudioTab) => {
        if (tab === 'studio') {
          studioTab.className =
            'font-semibold text-sm text-primary border-b-2 border-primary pb-1 cursor-pointer transition-colors';
          canvasTab.className =
            'font-semibold text-sm text-primary border-b-2 border-primary pb-1 cursor-pointer transition-colors';
          galleryTab.className =
            'font-semibold text-sm text-on-surface-variant hover:text-primary transition-colors cursor-pointer';
        } else {
          galleryTab.className =
            'font-semibold text-sm text-primary border-b-2 border-primary pb-1 cursor-pointer transition-colors';
          studioTab.className =
            'font-semibold text-sm text-on-surface-variant hover:text-primary transition-colors cursor-pointer';
          canvasTab.className =
            'font-semibold text-sm text-on-surface-variant hover:text-primary transition-colors cursor-pointer';
        }
      }),

      $themeMode.subscribe((mode) => {
        if (mode === 'system') {
          themeBtn.textContent = 'desktop_windows';
          themeBtn.title = 'Theme: System (Click for Dark)';
        } else if (mode === 'dark') {
          themeBtn.textContent = 'dark_mode';
          themeBtn.title = 'Theme: Dark (Click for Light)';
        } else {
          themeBtn.textContent = 'light_mode';
          themeBtn.title = 'Theme: Light (Click for System)';
        }
      })
    );

    return nav;
  }

  public mount(target: HTMLElement = document.body): void {
    if (!this.container) {
      this.render();
    }
    if (this.container && !target.contains(this.container)) {
      target.insertBefore(this.container, target.firstChild);
    }
  }

  public destroy(): void {
    this.unsubs.forEach((unsub) => unsub());
    this.unsubs = [];
    if (this.container && this.container.parentNode) {
      this.container.parentNode.removeChild(this.container);
      this.container = null;
    }
  }
}
