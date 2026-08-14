import { $themeMode, setThemeMode } from '@/stores/themeStore';
import { $isBackendOnline, $backendPort, $activeTab, setActiveTab, type StudioTab } from '@/stores/uiStore';
import { openAIDrawer } from '@/stores/aiStore';
import { refreshDockApi } from '@/api/injectApi';
import { lucideSvg, Icons } from '@/utils/icons';

/**
 * IslandNav Component
 * Renders the floating detached glass navigation bar with live status, tabs, theme toggle, and actions.
 */
export class IslandNav {
  private container: HTMLElement | null = null;
  private unsubs: Array<() => void> = [];

  public render(): HTMLElement {
    const nav = document.createElement('header');
    nav.id = 'island-navbar';
    nav.className =
      'sticky top-4 z-40 mx-auto max-w-5xl w-[calc(100%-2rem)] px-5 py-2.5 rounded-full backdrop-blur-2xl bg-[var(--bg-card)] border border-[var(--border-glass)] shadow-[var(--shadow-glass)] flex items-center justify-between transition-spring';

    // Left: Brand identity & Backend status pill
    const leftSection = document.createElement('div');
    leftSection.className = 'flex items-center gap-3';

    const brand = document.createElement('div');
    brand.className = 'flex items-center gap-2.5 cursor-pointer select-none';
    brand.innerHTML = `
      <div class="w-8 h-8 rounded-xl bg-gradient-to-tr from-purple-600 to-cyan-500 flex items-center justify-center shadow-md text-white">
        ${lucideSvg(Icons.Sparkles, { size: 16, strokeWidth: 2.5 })}
      </div>
      <span class="font-bold text-sm tracking-tight text-[var(--text-primary)] inline-block">macOS Icon Studio</span>
    `;

    // Backend status pill
    const statusPill = document.createElement('div');
    statusPill.id = 'nav-backend-status';
    statusPill.className =
      'hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium backdrop-blur-md transition-spring bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
    statusPill.innerHTML = `
      <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
      <span class="status-label">Online</span>
    `;

    leftSection.appendChild(brand);
    leftSection.appendChild(statusPill);

    // Center: Tab switches
    const centerSection = document.createElement('nav');
    centerSection.className = 'flex items-center gap-1 p-1 rounded-full bg-[var(--bg-surface)] border border-[var(--border-hairline)]';

    const studioTabBtn = document.createElement('button');
    studioTabBtn.id = 'nav-tab-studio';
    studioTabBtn.className =
      'flex items-center gap-1.5 px-4 py-1 rounded-full text-xs font-semibold transition-spring text-[var(--text-primary)] bg-[var(--bg-card)] shadow-sm cursor-pointer';
    studioTabBtn.innerHTML = `
      ${lucideSvg(Icons.Paintbrush, { size: 13, className: 'text-purple-400' })}
      <span>Studio</span>
    `;
    studioTabBtn.addEventListener('click', () => setActiveTab('studio'));

    const galleryTabBtn = document.createElement('button');
    galleryTabBtn.id = 'nav-tab-gallery';
    galleryTabBtn.className =
      'flex items-center gap-1.5 px-4 py-1 rounded-full text-xs font-semibold transition-spring text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer';
    galleryTabBtn.innerHTML = `
      ${lucideSvg(Icons.Globe, { size: 13, className: 'text-cyan-400' })}
      <span>Gallery</span>
    `;
    galleryTabBtn.addEventListener('click', () => setActiveTab('gallery'));

    centerSection.appendChild(studioTabBtn);
    centerSection.appendChild(galleryTabBtn);

    // Right: Theme toggle & Refresh dock action
    const rightSection = document.createElement('div');
    rightSection.className = 'flex items-center gap-2';

    // AGY AI Button
    const aiBtn = document.createElement('button');
    aiBtn.id = 'nav-ai-generate';
    aiBtn.className =
      'btn-primary flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold text-white bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 shadow-sm transition-spring cursor-pointer';
    aiBtn.innerHTML = `
      ${lucideSvg(Icons.Sparkles, { size: 14 })}
      <span class="hidden sm:inline">AGY AI</span>
    `;
    aiBtn.addEventListener('click', () => openAIDrawer());

    // API Playground Button
    const apiBtn = document.createElement('button');
    apiBtn.id = 'nav-api-playground';
    apiBtn.className =
      'flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-cyan-400 hover:border-cyan-500/40 transition-spring cursor-pointer';
    apiBtn.innerHTML = `
      ${lucideSvg(Icons.Terminal, { size: 14 })}
      <span class="hidden md:inline">API</span>
    `;
    apiBtn.title = 'Developer REST API Playground';
    apiBtn.addEventListener('click', () => {
      window.dispatchEvent(new CustomEvent('open-api-playground'));
    });

    // Theme toggle button
    const themeBtn = document.createElement('button');
    themeBtn.id = 'nav-theme-toggle';
    themeBtn.className =
      'w-8 h-8 rounded-full flex items-center justify-center text-xs backdrop-blur-md bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-glass)] transition-spring cursor-pointer';
    themeBtn.title = 'Switch Theme (Auto / Dark / Light)';
    themeBtn.setAttribute('aria-label', 'Switch appearance theme');

    themeBtn.addEventListener('click', () => {
      const current = $themeMode.get();
      if (current === 'system') setThemeMode('dark');
      else if (current === 'dark') setThemeMode('light');
      else setThemeMode('system');
    });

    // Refresh Dock action
    const refreshBtn = document.createElement('button');
    refreshBtn.id = 'nav-refresh-dock';
    refreshBtn.className =
      'flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-glass)] transition-spring cursor-pointer';
    refreshBtn.title = 'Refresh macOS Dock & Finder Icon Cache';
    refreshBtn.innerHTML = `
      <span class="refresh-icon inline-flex items-center transition-transform duration-500">
        ${lucideSvg(Icons.RefreshCw, { size: 14 })}
      </span>
      <span class="hidden md:inline">Refresh Dock</span>
    `;

    refreshBtn.addEventListener('click', async () => {
      const iconSpan = refreshBtn.querySelector('.refresh-icon') as HTMLElement | null;
      if (iconSpan) iconSpan.classList.add('rotate-180');
      try {
        await refreshDockApi();
      } catch (err) {
        console.error('Dock refresh failed:', err);
      } finally {
        setTimeout(() => {
          if (iconSpan) iconSpan.classList.remove('rotate-180');
        }, 600);
      }
    });

    rightSection.appendChild(aiBtn);
    rightSection.appendChild(apiBtn);
    rightSection.appendChild(themeBtn);
    rightSection.appendChild(refreshBtn);

    nav.appendChild(leftSection);
    nav.appendChild(centerSection);
    nav.appendChild(rightSection);

    this.container = nav;

    // Reactivity subscriptions
    this.unsubs.push(
      $isBackendOnline.subscribe((online) => {
        const port = $backendPort.get();
        if (online) {
          statusPill.className =
            'hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium backdrop-blur-md transition-spring bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
          statusPill.innerHTML = `
            <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span class="status-label">Online (${port})</span>
          `;
        } else {
          statusPill.className =
            'hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium backdrop-blur-md transition-spring bg-rose-500/10 text-rose-400 border border-rose-500/20';
          statusPill.innerHTML = `
            <span class="w-2 h-2 rounded-full bg-rose-400"></span>
            <span class="status-label">Offline</span>
          `;
        }
      }),

      $activeTab.subscribe((tab: StudioTab) => {
        if (tab === 'studio') {
          studioTabBtn.className =
            'flex items-center gap-1.5 px-4 py-1 rounded-full text-xs font-semibold transition-spring text-[var(--text-primary)] bg-[var(--bg-card)] shadow-sm border border-[var(--border-hairline)] cursor-pointer';
          galleryTabBtn.className =
            'flex items-center gap-1.5 px-4 py-1 rounded-full text-xs font-semibold transition-spring text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer';
        } else {
          galleryTabBtn.className =
            'flex items-center gap-1.5 px-4 py-1 rounded-full text-xs font-semibold transition-spring text-[var(--text-primary)] bg-[var(--bg-card)] shadow-sm border border-[var(--border-hairline)] cursor-pointer';
          studioTabBtn.className =
            'flex items-center gap-1.5 px-4 py-1 rounded-full text-xs font-semibold transition-spring text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer';
        }
      }),

      $themeMode.subscribe((mode) => {
        if (mode === 'system') {
          themeBtn.innerHTML = lucideSvg(Icons.Laptop, { size: 14 });
          themeBtn.title = 'Theme: System (Click for Dark)';
        } else if (mode === 'dark') {
          themeBtn.innerHTML = lucideSvg(Icons.Moon, { size: 14 });
          themeBtn.title = 'Theme: Dark (Click for Light)';
        } else {
          themeBtn.innerHTML = lucideSvg(Icons.Sun, { size: 14 });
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
