# Phase 13: macOS Sequoia Window Shell, Base Component Lifecycle & Multi-View Navigation - Research

**Domain:** macOS Sequoia Desktop Architecture / Vanilla TypeScript OOP Lifecycle / Multi-View Virtual Router / 3-Pane Adaptive Shell  
**Author:** GSD Phase Researcher & AAS Technical Investigator  
**Target Codebase:** `/Users/chiio/VSCode/launchpad-ico`  
**Date:** 2026-08-20  
**Status:** Completed & Grounded  

---

## 1. Executive Summary

Phase 13 establishes the **foundational desktop shell architecture** for Launchpad Icon Studio Milestone v4.0. Transforming the application from a static 3-column layout into an adaptive, high-performance **3-Pane macOS Sequoia Desktop Studio**, Phase 13 introduces:

1. **`BaseComponent` Lifecycle Foundation (`D-06`):** An abstract Vanilla TypeScript OOP base class standardizing DOM creation (`render()`), container insertion (`mount()`), store subscription tracking (`subscribe()`), DOM event binding (`addEventListener()`), and deterministic teardown (`destroy()`). Automatically eliminates memory leaks and zombie Nanostores subscriptions.
2. **Modern Sequoia Window Shell & Frameless HeaderBar (`D-01`, `D-02`, `SHELL-01`):** A frameless titlebar with strict **84px left traffic-light clearance** (`.traffic-light-clearance`), isolated window drag region (`-webkit-app-region: drag`), explicit non-drag overrides (`.app-no-drag`) on all interactive controls, dynamic view breadcrumbs, quick search trigger (`⌘K`), and system utility controls.
3. **Collapsible Navigation Sidebar (`D-01`, `SHELL-02`):** A categorized left navigation sidebar (`NavSidebar`) with sections for Library, Studio & Canvas, Cloud & AI, and System Maintenance, featuring real-time count badges, keyboard shortcuts (`⌘1`–`⌘4`), and smooth collapse/expand animation (`⌘S`).
4. **Virtual Multi-View Router with DOM Caching (`D-03`, `SHELL-03`):** A high-performance router (`MainViewportRouter`) caching instantiated view controllers (`AppExplorerView`, `CanvasStudioView`, `CloudGalleryView`, `BatchWorkbenchView`) in memory and toggling visibility via CSS classes, guaranteeing **0ms instant view switching** without input loss or scroll reset.
5. **Collapsible Companion Right Inspector (`D-04`, `SHELL-04`):** A contextual third column (`RightInspector`) toggled via `⌘I` and header controls, housing application metadata inspection (`AppMetaInspector`), real-time simulated macOS Dock (`DockSimulator`), and quick AGY AI widget (`AgyDrawerWidget`).
6. **macOS Standard Native Hotkeys (`D-05`):** Comprehensive keyboard navigation engine in `AppContainer` binding `⌘1`–`⌘4` (View switching), `⌘K` (Search focus), `⌘S` (Sidebar toggle), `⌘I` (Inspector toggle), `⌘R` (Apps reload / Dock refresh), and `Escape` (Modal dismiss).

---

## 2. Requirements & Traceability Matrix

| Requirement | Description | Implementation Target | Verification Method |
|---|---|---|---|
| **`SHELL-01`** | Frameless macOS Sequoia desktop shell with 84px traffic-light clearance, non-conflicting drag header, active view breadcrumbs, and window state persistence. | `src/renderer/src/components/Shell/MacShell.ts`<br>`src/renderer/src/components/Shell/HeaderBar.ts` | Vitest layout unit test + visual inspection of traffic light hit testing & window drag. |
| **`SHELL-02`** | Collapsible navigation sidebar with categorized sections (Library, Studio, Cloud & AI, Utilities), count badges, and keyboard navigation (`⌘1`–`⌘4`, `⌘S` collapse toggle). | `src/renderer/src/components/Sidebar/NavSidebar.ts`<br>`src/renderer/src/components/Sidebar/NavItem.ts`<br>`src/renderer/src/components/Sidebar/NavSection.ts` | Vitest state transition test + badge counter reactivity with `$apps` & `$filteredApps`. |
| **`SHELL-03`** | Virtual multi-view viewport router caching instantiated view controllers (`AppExplorerView`, `CanvasStudioView`, `CloudGalleryView`, `BatchWorkbenchView`) for zero-lag instant switching without input loss. | `src/renderer/src/components/Shell/MainViewportRouter.ts`<br>`src/renderer/src/components/Views/*` | Vitest view switching test + DOM persistence test during input & scroll state changes. |
| **`SHELL-04`** | Collapsible companion right inspector panel (`⌘I`) housing app metadata inspection, real-time live Dock preview, and quick AI generator widget. | `src/renderer/src/components/Inspector/RightInspector.ts`<br>`src/renderer/src/components/Inspector/AppMetaInspector.ts` | Vitest inspector toggle test + reactive app selection synchronization. |

---

## 3. Architecture & Component Topology

```
┌────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                             macOS WINDOW                                               │
│                                (hiddenInset, trafficLightPosition: 18,18)                             │
├────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│  HeaderBar (52px, -webkit-app-region: drag)                                                            │
│  ┌──────────────────────┬───────────────────────────────────────────┬────────────────────────────────┐ │
│  │ 84px Traffic Lights  │ Breadcrumb: Studio / App Explorer         │ [⌘K Search] [Theme] [Dock] [⌘I]│ │
│  │ [.traffic-clearance] │ (Reactive to $activeView)                 │ [.app-no-drag controls]        │ │
│  └──────────────────────┴───────────────────────────────────────────┴────────────────────────────────┘ │
├─────────────────────────┬───────────────────────────────────────────┬──────────────────────────────────┤
│   NavSidebar (240px/68px)│        MainViewportRouter (flex-1)        │      RightInspector (340px/0)    │
│  ┌────────────────────┐ │  ┌─────────────────────────────────────┐  │  ┌─────────────────────────────┐ │
│  │ LIBRARY            │ │  │ AppExplorerView (Grid/List Browser) │  │  │ AppMetaInspector            │ │
│  │ - All Apps (⌘1)    │ │  │ - Active DOM instance (Cached)      │  │  │ - Bundle ID, Arch, Icon     │ │
│  │ - Custom Icons     │ │  ├─────────────────────────────────────┤  │  ├─────────────────────────────┤ │
│  │ - Running Apps     │ │  │ CanvasStudioView (1024px Squircle)  │  │  │ DockSimulator               │ │
│  ├────────────────────┤ │  │ - Hidden DOM instance (Cached)      │  │  │ - Live Squircle Mirror      │ │
│  │ STUDIO & CREATION  │ │  ├─────────────────────────────────────┤  │  ├─────────────────────────────┤ │
│  │ - Squircle (⌘2)    │ │  │ CloudGalleryView (macosicons 10k+)  │  │  │ AgyDrawerWidget             │ │
│  │ - Batch (⌘4)       │ │  │ - Hidden DOM instance (Cached)      │  │  │ - Quick 3D AI Generator     │ │
│  ├────────────────────┤ │  ├─────────────────────────────────────┤  │  └─────────────────────────────┘ │
│  │ CLOUD & AI         │ │  │ BatchWorkbenchView (Multi-Changer)  │  │                                  │
│  │ - Cloud (⌘3)       │ │  │ - Hidden DOM instance (Cached)      │  │                                  │
│  ├────────────────────┤ │  └─────────────────────────────────────┘  │                                  │
│  │ SYSTEM UTILITIES   │ │                                           │                                  │
│  │ - Launchpad Doctor │ │                                           │                                  │
│  │ - API Playground   │ │                                           │                                  │
│  ├────────────────────┤ │                                           │                                  │
│  │ [ Collapse (⌘S) ]  │ │                                           │                                  │
│  └────────────────────┘ │                                           │                                  │
└─────────────────────────┴───────────────────────────────────────────┴──────────────────────────────────┘
```

---

## 4. Technical Integration Research & Code Patterns

### 4.1 BaseComponent Abstract Lifecycle Class (`BaseComponent.ts`)

In pure Vanilla TypeScript applications without a framework runtime (React, Vue, Svelte), component instances must manage their own DOM lifecycle, event listeners, and store subscriptions. Without standard lifecycle contracts, clearing containers with `innerHTML = ''` leaves zombie Nanostores subscribers and detached DOM listeners in memory, causing severe memory leaks (>700MB) and duplicate event dispatches (Pitfall 5).

#### Concrete Contract & Implementation:

```typescript
// src/renderer/src/components/Common/BaseComponent.ts

export abstract class BaseComponent {
  protected container: HTMLElement | null = null;
  protected unsubs: Array<() => void> = [];
  protected children: BaseComponent[] = [];

  /**
   * Constructs and returns the root HTMLElement for this component.
   * Subclasses must implement this method.
   */
  public abstract render(): HTMLElement;

  /**
   * Returns the root HTMLElement, calling render() if not yet constructed.
   */
  public getElement(): HTMLElement {
    if (!this.container) {
      this.container = this.render();
    }
    return this.container;
  }

  /**
   * Mounts the rendered component into a target DOM element.
   */
  public mount(target: HTMLElement, position: 'append' | 'prepend' = 'append'): void {
    const el = this.getElement();
    if (!target.contains(el)) {
      if (position === 'prepend' && target.firstChild) {
        target.insertBefore(el, target.firstChild);
      } else {
        target.appendChild(el);
      }
    }
  }

  /**
   * Subscribes to a Nanostore and automatically registers its unsubscribe callback.
   */
  protected subscribe<T>(
    store: { subscribe: (cb: (val: T) => void) => () => void },
    callback: (val: T) => void
  ): void {
    const unsub = store.subscribe(callback);
    this.unsubs.push(unsub);
  }

  /**
   * Adds an event listener to a target and automatically registers removal on destroy.
   */
  protected addEventListener(
    target: EventTarget,
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions
  ): void {
    target.addEventListener(type, listener, options);
    this.unsubs.push(() => {
      target.removeEventListener(type, listener, options);
    });
  }

  /**
   * Registers a child component whose lifecycle is bound to this component.
   */
  protected registerChild<C extends BaseComponent>(child: C): C {
    this.children.push(child);
    return child;
  }

  /**
   * Destroys all child components, runs all unsubscription callbacks,
   * removes the root DOM node from its parent, and clears internal references.
   */
  public destroy(): void {
    // 1. Teardown children
    for (const child of this.children) {
      try {
        child.destroy();
      } catch (err) {
        console.warn('[BaseComponent] Child destroy error:', err);
      }
    }
    this.children = [];

    // 2. Unsubscribe all store listeners and DOM event listeners
    for (const unsub of this.unsubs) {
      try {
        unsub();
      } catch (err) {
        console.warn('[BaseComponent] Unsub error:', err);
      }
    }
    this.unsubs = [];

    // 3. Remove container node from DOM
    if (this.container && this.container.parentNode) {
      this.container.parentNode.removeChild(this.container);
    }
    this.container = null;
  }
}
```

---

### 4.2 Modern Sequoia HeaderBar with 84px Traffic Light Clearance

macOS Sequoia applications configured with `titleBarStyle: 'hiddenInset'` position window traffic light controls at `{ x: 18, y: 18 }`. The traffic lights occupy approximately 70px of horizontal width. To ensure zero overlap or click interference:
- The top header must enforce an **84px left safe clearance** (`pl-[84px]`).
- The header container must set `-webkit-app-region: drag` (`app-drag-region`) so the user can drag the window anywhere on empty titlebar space.
- All interactive controls (buttons, inputs, tabs, search pills) must explicitly declare `-webkit-app-region: no-drag` (`app-no-drag`) (Pitfall 2).

#### Concrete HeaderBar Pattern:

```typescript
// src/renderer/src/components/Shell/HeaderBar.ts
import { BaseComponent } from '../Common/BaseComponent';
import { $activeView, $isSidebarCollapsed, $isInspectorCollapsed, $isBackendOnline, $backendPort, toggleSidebar, toggleInspector, type StudioView } from '@/stores/uiStore';
import { $themeMode, setThemeMode } from '@/stores/themeStore';
import { refreshDockApi } from '@/api/injectApi';
import { shutdownServerApi } from '@/api/systemApi';
import { showToast } from '@/stores/toastStore';

export class HeaderBar extends BaseComponent {
  public render(): HTMLElement {
    const header = document.createElement('header');
    header.id = 'app-header-bar';
    header.className =
      'w-full h-[52px] bg-glass-bg backdrop-blur-[40px] border-b border-glass-border flex items-center justify-between px-4 z-40 select-none app-drag-region traffic-light-clearance';

    // 1. Left Section: Sidebar Toggle & Brand Title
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

    // 2. Center Section: Dynamic Breadcrumb View Title
    const center = document.createElement('div');
    center.className = 'flex items-center gap-2 text-xs font-medium text-on-surface-variant app-no-drag';
    
    const breadcrumbRoot = document.createElement('span');
    breadcrumbRoot.className = 'hover:text-on-surface transition-colors cursor-pointer';
    breadcrumbRoot.textContent = 'Studio';

    const separator = document.createElement('span');
    separator.className = 'text-outline-variant';
    separator.textContent = '/';

    const breadcrumbCurrent = document.createElement('span');
    breadcrumbCurrent.className = 'text-on-surface font-semibold';
    breadcrumbCurrent.textContent = 'App Explorer';

    center.appendChild(breadcrumbRoot);
    center.appendChild(separator);
    center.appendChild(breadcrumbCurrent);

    // 3. Right Section: Quick Search Pill, Health Indicator, Theme Switcher, Inspector Toggle, Shutdown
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
        document.getElementById('macosicons-search-input')) as HTMLInputElement | null;
      if (searchInput) {
        searchInput.focus();
        searchInput.select();
      }
    });

    // Backend Status Badge
    const statusBadge = document.createElement('div');
    statusBadge.id = 'header-backend-status';
    statusBadge.className = 'flex items-center gap-1.5 px-2 py-1 rounded-md text-[11px] font-medium';

    // Theme Switcher
    const themeBtn = document.createElement('button');
    themeBtn.id = 'header-theme-toggle';
    themeBtn.className =
      'w-8 h-8 rounded-lg flex items-center justify-center text-on-surface-variant hover:text-primary hover:bg-surface-variant/50 transition-colors cursor-pointer';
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
    right.appendChild(statusBadge);
    right.appendChild(themeBtn);
    right.appendChild(refreshDockBtn);
    right.appendChild(inspectorToggleBtn);

    header.appendChild(left);
    header.appendChild(center);
    header.appendChild(right);

    this.container = header;

    // Reactively update Breadcrumbs
    this.subscribe($activeView, (view) => {
      const labels: Record<StudioView, string> = {
        explorer: 'App Explorer',
        studio: 'Squircle Canvas Studio',
        gallery: 'macOSIcons Cloud',
        batch: 'Batch Workbench'
      };
      breadcrumbCurrent.textContent = labels[view] || 'App Explorer';
    });

    // Reactively update Backend Status
    this.subscribe($isBackendOnline, (online) => {
      const port = $backendPort.get();
      if (online) {
        statusBadge.className = 'flex items-center gap-1.5 px-2 py-1 rounded-md text-[11px] font-medium text-primary bg-primary-container/40';
        statusBadge.innerHTML = `<span class="w-2 h-2 rounded-full bg-primary animate-pulse"></span><span>Online (${port})</span>`;
      } else {
        statusBadge.className = 'flex items-center gap-1.5 px-2 py-1 rounded-md text-[11px] font-medium text-error bg-error-container/40';
        statusBadge.innerHTML = `<span class="w-2 h-2 rounded-full bg-error"></span><span>Offline</span>`;
      }
    });

    // Reactively update Theme Icon
    this.subscribe($themeMode, (mode) => {
      themeBtn.innerHTML = mode === 'dark' 
        ? '<span class="material-symbols-outlined text-[18px]">dark_mode</span>'
        : mode === 'light' 
        ? '<span class="material-symbols-outlined text-[18px]">light_mode</span>'
        : '<span class="material-symbols-outlined text-[18px]">desktop_windows</span>';
    });

    return header;
  }
}
```

---

### 4.3 Collapsible NavSidebar Architecture (`NavSidebar.ts`)

The navigation sidebar houses 4 categorized groups with live badge counts and keyboard hotkey indicators:
1. **Library**: All Applications (`⌘1`), Custom Icons, Running Apps.
2. **Studio & Creation**: Squircle Studio (`⌘2`), Batch Workbench (`⌘4`).
3. **Cloud & AI**: macOSIcons Cloud (`⌘3`), AGY AI Generator.
4. **System & Utilities**: Launchpad Doctor, API Playground.

#### Layout States:
- **Expanded State (`w-[240px]`):** Displays full group titles, item icons, item labels, badge counters, and keyboard hints.
- **Collapsed State (`w-[68px]`):** Transforms into an icon rail displaying only icons and compact badge indicators, with tooltips on hover.
- **Transition:** `transition-all duration-200 cubic-bezier(0.16, 1, 0.3, 1)`.

#### Concrete NavSidebar Pattern:

```typescript
// src/renderer/src/components/Sidebar/NavSidebar.ts
import { BaseComponent } from '../Common/BaseComponent';
import { $activeView, $isSidebarCollapsed, setActiveView, toggleSidebar, type StudioView } from '@/stores/uiStore';
import { $apps, $selectedCount, setAppFilter } from '@/stores/appStore';
import { openModal } from '@/stores/uiStore';

export class NavSidebar extends BaseComponent {
  public render(): HTMLElement {
    const aside = document.createElement('aside');
    aside.id = 'app-nav-sidebar';
    aside.className =
      'h-full bg-glass-bg/60 backdrop-blur-[40px] border-r border-glass-border flex flex-col justify-between p-3 select-none transition-all duration-200 ease-spring-snappy shrink-0 overflow-y-auto overflow-x-hidden no-scrollbar';

    // Top: Navigation Sections
    const navContent = document.createElement('div');
    navContent.className = 'flex flex-col gap-4';

    // 1. Section: Library
    const libraryGroup = this.createSectionGroup('LIBRARY');
    const itemAllApps = this.createNavItem('grid_view', 'All Applications', '⌘1', () => {
      setAppFilter('all');
      setActiveView('explorer');
    });
    const itemCustom = this.createNavItem('palette', 'Custom Icons', '', () => {
      setAppFilter('custom');
      setActiveView('explorer');
    });
    const itemRunning = this.createNavItem('play_circle', 'Running Apps', '', () => {
      setAppFilter('running');
      setActiveView('explorer');
    });

    libraryGroup.itemsContainer.appendChild(itemAllApps.element);
    libraryGroup.itemsContainer.appendChild(itemCustom.element);
    libraryGroup.itemsContainer.appendChild(itemRunning.element);
    navContent.appendChild(libraryGroup.element);

    // 2. Section: Studio & Creation
    const studioGroup = this.createSectionGroup('STUDIO & CREATION');
    const itemStudio = this.createNavItem('brush', 'Squircle Canvas', '⌘2', () => setActiveView('studio'));
    const itemBatch = this.createNavItem('layers', 'Batch Workbench', '⌘4', () => setActiveView('batch'));
    
    studioGroup.itemsContainer.appendChild(itemStudio.element);
    studioGroup.itemsContainer.appendChild(itemBatch.element);
    navContent.appendChild(studioGroup.element);

    // 3. Section: Cloud & AI
    const cloudGroup = this.createSectionGroup('CLOUD & AI');
    const itemCloud = this.createNavItem('cloud_download', 'macOSIcons Cloud', '⌘3', () => setActiveView('gallery'));
    const itemAI = this.createNavItem('auto_awesome', 'AGY AI Generator', '', () => openModal('ai-drawer'));

    cloudGroup.itemsContainer.appendChild(itemCloud.element);
    cloudGroup.itemsContainer.appendChild(itemAI.element);
    navContent.appendChild(cloudGroup.element);

    // 4. Section: Utilities
    const systemGroup = this.createSectionGroup('SYSTEM');
    const itemDoctor = this.createNavItem('healing', 'Launchpad Doctor', '', () => openModal('system-doctor'));
    const itemApi = this.createNavItem('code', 'API Playground', '', () => openModal('api-playground'));

    systemGroup.itemsContainer.appendChild(itemDoctor.element);
    systemGroup.itemsContainer.appendChild(itemApi.element);
    navContent.appendChild(systemGroup.element);

    // Bottom: Collapse Toggle & App Info
    const bottomBar = document.createElement('div');
    bottomBar.className = 'pt-3 border-t border-glass-border flex items-center justify-between';

    const collapseBtn = document.createElement('button');
    collapseBtn.className =
      'w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-on-surface-variant hover:text-primary hover:bg-surface-variant/40 transition-colors cursor-pointer';
    collapseBtn.innerHTML = `
      <span class="material-symbols-outlined text-[18px]">keyboard_double_arrow_left</span>
      <span class="sidebar-label">Collapse Sidebar</span>
      <kbd class="ml-auto px-1.5 py-0.5 rounded bg-surface-variant font-mono text-[9px] text-on-surface-variant">⌘S</kbd>
    `;
    this.addEventListener(collapseBtn, 'click', () => toggleSidebar());

    bottomBar.appendChild(collapseBtn);

    aside.appendChild(navContent);
    aside.appendChild(bottomBar);

    this.container = aside;

    // Reactively toggle sidebar collapsed width & label visibility
    this.subscribe($isSidebarCollapsed, (collapsed) => {
      if (collapsed) {
        aside.classList.remove('w-[240px]');
        aside.classList.add('w-[68px]');
        aside.querySelectorAll('.sidebar-label').forEach((el) => el.classList.add('hidden'));
        aside.querySelectorAll('.sidebar-badge-text').forEach((el) => el.classList.add('hidden'));
        aside.querySelectorAll('.sidebar-section-header').forEach((el) => el.classList.add('hidden'));
      } else {
        aside.classList.remove('w-[68px]');
        aside.classList.add('w-[240px]');
        aside.querySelectorAll('.sidebar-label').forEach((el) => el.classList.remove('hidden'));
        aside.querySelectorAll('.sidebar-badge-text').forEach((el) => el.classList.remove('hidden'));
        aside.querySelectorAll('.sidebar-section-header').forEach((el) => el.classList.remove('hidden'));
      }
    });

    // Reactively update active item highlight based on $activeView
    this.subscribe($activeView, (view) => {
      [itemAllApps, itemCustom, itemRunning, itemStudio, itemBatch, itemCloud].forEach((item) => {
        item.setActive(false);
      });
      if (view === 'explorer') itemAllApps.setActive(true);
      else if (view === 'studio') itemStudio.setActive(true);
      else if (view === 'gallery') itemCloud.setActive(true);
      else if (view === 'batch') itemBatch.setActive(true);
    });

    // Reactively update badge counters
    this.subscribe($apps, (apps) => {
      itemAllApps.setBadge(apps.length.toString());
      itemCustom.setBadge(apps.filter((a) => a.has_custom_icon).length.toString());
      itemRunning.setBadge(apps.filter((a) => a.is_running).length.toString());
    });

    this.subscribe($selectedCount, (count) => {
      if (count > 0) itemBatch.setBadge(count.toString());
      else itemBatch.setBadge('');
    });

    return aside;
  }

  private createSectionGroup(title: string) {
    const group = document.createElement('div');
    group.className = 'flex flex-col gap-1';

    const header = document.createElement('div');
    header.className = 'sidebar-section-header px-2.5 py-1 text-[10px] font-bold tracking-wider text-outline-variant uppercase';
    header.textContent = title;

    const itemsContainer = document.createElement('div');
    itemsContainer.className = 'flex flex-col gap-0.5';

    group.appendChild(header);
    group.appendChild(itemsContainer);

    return { element: group, itemsContainer };
  }

  private createNavItem(iconName: string, label: string, shortcut: string, onClick: () => void) {
    const btn = document.createElement('button');
    btn.className =
      'w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-on-surface-variant hover:text-primary hover:bg-surface-variant/40 transition-colors cursor-pointer';

    const icon = document.createElement('span');
    icon.className = 'material-symbols-outlined text-[18px] shrink-0';
    icon.textContent = iconName;

    const labelSpan = document.createElement('span');
    labelSpan.className = 'sidebar-label truncate text-left flex-1';
    labelSpan.textContent = label;

    const badge = document.createElement('span');
    badge.className = 'sidebar-badge-text px-1.5 py-0.5 rounded-full text-[10px] font-mono bg-surface-variant text-on-surface-variant';

    btn.appendChild(icon);
    btn.appendChild(labelSpan);
    btn.appendChild(badge);

    if (shortcut) {
      const kbd = document.createElement('kbd');
      kbd.className = 'sidebar-label ml-auto px-1 py-0.5 rounded bg-surface-container font-mono text-[9px] text-outline-variant';
      kbd.textContent = shortcut;
      btn.appendChild(kbd);
    }

    this.addEventListener(btn, 'click', onClick);

    return {
      element: btn,
      setActive: (active: boolean) => {
        if (active) {
          btn.className =
            'w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-semibold text-on-primary-container bg-primary-container/80 transition-colors cursor-pointer shadow-xs';
        } else {
          btn.className =
            'w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-on-surface-variant hover:text-primary hover:bg-surface-variant/40 transition-colors cursor-pointer';
        }
      },
      setBadge: (text: string) => {
        if (!text || text === '0') {
          badge.classList.add('hidden');
        } else {
          badge.classList.remove('hidden');
          badge.textContent = text;
        }
      }
    };
  }
}
```

---

### 4.4 Multi-View Virtual Router with DOM Instance Caching (`MainViewportRouter.ts`)

Destroying and re-creating DOM trees on tab switches drops user scroll positions, loses text typed into search inputs, and resets canvas rotation or undo histories. `MainViewportRouter` caches initialized view instances in memory and controls visibility via CSS classes (`hidden`, `opacity-0`, `opacity-100`).

```
Switch View ($activeView -> 'studio')
├── 1. Iterate cached view Map:
│      ├── key === 'studio'  -> remove '.hidden', requestAnimationFrame -> add '.opacity-100'
│      └── key !== 'studio'  -> add '.hidden', remove '.opacity-100'
└── 2. Result: 0ms switch time, zero layout recalculation overhead, preserved ephemeral state.
```

#### Dedicated View Controllers:
1. `AppExplorerView.ts`: Encapsulates `AppGrid`, search debouncing, category pills, card multi-selection.
2. `CanvasStudioView.ts`: Encapsulates `StudioWorkspace`, Retina 1024×1024 canvas, gradient editor, toolbar.
3. `CloudGalleryView.ts`: Encapsulates `MacosiconsGallery`, cloud icon search, 1-click install.
4. `BatchWorkbenchView.ts`: Encapsulates multi-app batch changer workbench, dropzones, auto-fetch queue.

#### Concrete MainViewportRouter Pattern:

```typescript
// src/renderer/src/components/Shell/MainViewportRouter.ts
import { BaseComponent } from '../Common/BaseComponent';
import { $activeView, type StudioView } from '@/stores/uiStore';
import { AppExplorerView } from '../Views/AppExplorerView';
import { CanvasStudioView } from '../Views/CanvasStudioView';
import { CloudGalleryView } from '../Views/CloudGalleryView';
import { BatchWorkbenchView } from '../Views/BatchWorkbenchView';

export class MainViewportRouter extends BaseComponent {
  private views: Map<StudioView, { instance: BaseComponent; element: HTMLElement }> = new Map();

  public render(): HTMLElement {
    const main = document.createElement('main');
    main.id = 'main-viewport-router';
    main.className = 'flex-1 flex flex-col min-w-0 min-h-0 h-full overflow-hidden relative select-none';

    // 1. Instantiate view controllers
    const explorer = this.registerChild(new AppExplorerView());
    const studio = this.registerChild(new CanvasStudioView());
    const gallery = this.registerChild(new CloudGalleryView());
    const batch = this.registerChild(new BatchWorkbenchView());

    this.views.set('explorer', { instance: explorer, element: explorer.render() });
    this.views.set('studio', { instance: studio, element: studio.render() });
    this.views.set('gallery', { instance: gallery, element: gallery.render() });
    this.views.set('batch', { instance: batch, element: batch.render() });

    // 2. Append all views to DOM with hidden & transition classes
    for (const [, { element }] of this.views) {
      element.classList.add('hidden', 'w-full', 'h-full', 'transition-opacity', 'duration-150');
      main.appendChild(element);
    }

    this.container = main;

    // 3. Reactively switch views
    this.subscribe($activeView, (targetView) => {
      this.switchView(targetView);
    });

    return main;
  }

  private switchView(targetView: StudioView): void {
    for (const [key, { element }] of this.views) {
      if (key === targetView) {
        element.classList.remove('hidden');
        requestAnimationFrame(() => {
          element.classList.add('opacity-100');
          element.classList.remove('opacity-0');
        });
      } else {
        element.classList.add('hidden', 'opacity-0');
        element.classList.remove('opacity-100');
      }
    }
  }

  public getViewInstance<T extends BaseComponent>(view: StudioView): T | null {
    const entry = this.views.get(view);
    return entry ? (entry.instance as T) : null;
  }
}
```

---

### 4.5 Collapsible Companion Right Inspector (`RightInspector.ts`)

The Right Inspector houses contextual metadata for the selected application, the live macOS Dock simulation mirror, and the compact AGY AI generator widget.

#### Layout States:
- **Expanded State (`w-[340px]`):** Renders full inspection cards, live Dock canvas, and AI controls.
- **Collapsed State (`w-0 opacity-0 pointer-events-none overflow-hidden`):** Completely hides the panel, maximizing main viewport width.
- **Toggle Mechanism:** `⌘I` shortcut, HeaderBar inspector toggle button, or Nanostores `$isInspectorCollapsed` atom.

#### Concrete RightInspector Pattern:

```typescript
// src/renderer/src/components/Inspector/RightInspector.ts
import { BaseComponent } from '../Common/BaseComponent';
import { $isInspectorCollapsed } from '@/stores/uiStore';
import { AppMetaInspector } from './AppMetaInspector';
import { DockSimulator } from '../Dock/DockSimulator';
import { AgyGeneratorDrawer } from '../AI/AgyGeneratorDrawer';

export class RightInspector extends BaseComponent {
  private metaInspector: AppMetaInspector | null = null;
  private dockSimulator: DockSimulator | null = null;
  private agyWidget: AgyGeneratorDrawer | null = null;

  public render(): HTMLElement {
    const aside = document.createElement('aside');
    aside.id = 'app-right-inspector';
    aside.className =
      'w-[340px] h-full bg-glass-bg/60 backdrop-blur-[40px] border-l border-glass-border flex flex-col gap-4 p-4 shrink-0 overflow-y-auto overflow-x-hidden no-scrollbar select-none transition-all duration-200 ease-spring-snappy';

    // 1. Application Metadata Inspector Card
    this.metaInspector = this.registerChild(new AppMetaInspector());
    aside.appendChild(this.metaInspector.render());

    // 2. Live macOS Dock Simulator Card
    this.dockSimulator = this.registerChild(new DockSimulator());
    aside.appendChild(this.dockSimulator.render());

    // 3. Quick AGY AI Generator Widget Card
    this.agyWidget = this.registerChild(new AgyGeneratorDrawer());
    aside.appendChild(this.agyWidget.render());

    this.container = aside;

    // Reactively toggle inspector collapsed state
    this.subscribe($isInspectorCollapsed, (collapsed) => {
      if (collapsed) {
        aside.classList.remove('w-[340px]', 'p-4');
        aside.classList.add('w-0', 'p-0', 'opacity-0', 'pointer-events-none', 'overflow-hidden');
      } else {
        aside.classList.remove('w-0', 'p-0', 'opacity-0', 'pointer-events-none', 'overflow-hidden');
        aside.classList.add('w-[340px]', 'p-4');
      }
    });

    return aside;
  }
}
```

---

### 4.6 Global Keyboard Shortcuts Engine (`AppContainer.ts`)

Standard macOS keyboard shortcuts provide rapid navigation without requiring mouse interaction:

| Shortcut | Action | Implementation |
|---|---|---|
| `⌘1` | Switch to **App Explorer** view | `setActiveView('explorer')` |
| `⌘2` | Switch to **Squircle Canvas Studio** view | `setActiveView('studio')` |
| `⌘3` | Switch to **macOSIcons Cloud** view | `setActiveView('gallery')` |
| `⌘4` | Switch to **Batch Workbench** view | `setActiveView('batch')` |
| `⌘S` | **Toggle Sidebar** collapse / expand | `toggleSidebar()` |
| `⌘I` | **Toggle Right Inspector** collapse / expand | `toggleInspector()` |
| `⌘K` | **Focus Search Input** | Focuses `#app-search-input` or `#macosicons-search-input` |
| `⌘R` | **Reload Applications** list | `loadApps()` |
| `⌥⌘R` | **Refresh macOS Dock** & icon cache | `refreshDockApi()` |
| `Escape` | **Dismiss Modal / Overlay / Drawer** | `closeModal()` |

#### Hotkey Isolation Pattern:
When an `<input>` or `<textarea>` is actively focused, view-switching hotkeys (`⌘1`..`⌘4`) should still work, but plain alphanumeric keys must not trigger shortcuts. Hotkeys using `metaKey` or `ctrlKey` are safely dispatched while preventing browser default events (e.g. `e.preventDefault()`).

---

## 5. Reactive State Additions (`uiStore.ts`)

```typescript
// src/renderer/src/stores/uiStore.ts
import { atom } from 'nanostores';

export type StudioView = 'explorer' | 'studio' | 'gallery' | 'batch';
export type ModalType = 'lucide-picker' | 'api-playground' | 'system-doctor' | 'ai-drawer' | null;

// Atoms
export const $activeView = atom<StudioView>('explorer');
export const $isSidebarCollapsed = atom<boolean>(false);
export const $isInspectorCollapsed = atom<boolean>(false);
export const $activeModal = atom<ModalType>(null);
export const $isBackendOnline = atom<boolean>(true);
export const $backendPort = atom<number>(8999);
export const $lastHeartbeat = atom<number>(Date.now());

// Actions
export function setActiveView(view: StudioView): void {
  $activeView.set(view);
}

export function toggleSidebar(): void {
  $isSidebarCollapsed.set(!$isSidebarCollapsed.get());
}

export function toggleInspector(): void {
  $isInspectorCollapsed.set(!$isInspectorCollapsed.get());
}

export function openModal(modal: ModalType): void {
  $activeModal.set(modal);
}

export function closeModal(): void {
  $activeModal.set(null);
}

export function setBackendStatus(online: boolean, port: number = 8999): void {
  $isBackendOnline.set(online);
  $backendPort.set(port);
  $lastHeartbeat.set(Date.now());
}
```

---

## 6. Testing & Verification Strategy

### Unit Test Suites to Implement:
1. `tests/unit/baseComponent.test.ts`:
   - Verifies `render()`, `mount()`, and DOM tree creation.
   - Tests automatic store unsubscription via `subscribe()`.
   - Tests automatic DOM event listener removal via `addEventListener()`.
   - Tests recursive destruction of registered child components via `destroy()`.
2. `tests/unit/uiStore.test.ts`:
   - Tests view switching (`setActiveView`), sidebar toggling (`toggleSidebar`), inspector toggling (`toggleInspector`), and modal management.
3. `tests/unit/mainViewportRouter.test.ts`:
   - Tests in-memory view controller instantiation and caching.
   - Tests CSS class switching (`hidden`, `opacity-100`, `opacity-0`) on view transitions.
   - Verifies child view teardown on router `destroy()`.
4. `tests/unit/keyboardShortcuts.test.ts`:
   - Tests `⌘1`–`⌘4`, `⌘S`, `⌘I`, `⌘K`, `⌘R`, and `Escape` key event dispatching.

---

## 7. Critical Pitfalls & Mitigation Checklists

- [x] **Pitfall 2 (Drag Region Click Hijacking):** Ensure `-webkit-app-region: drag` is applied only to the top header bar background, and all buttons, inputs, pills, and breadcrumbs have `.app-no-drag` (`-webkit-app-region: no-drag`).
- [x] **Pitfall 5 (Memory Leaks & Zombie Subscribers):** Standardize all UI components on `BaseComponent`. Never use raw `$store.subscribe()` without tracking unsubscriptions in `this.unsubs`.
- [x] **Responsive Layout Reflow Jitter:** Use fixed pixel basis (`w-[240px]`, `w-[68px]`, `w-[340px]`) and CSS transitions with `cubic-bezier(0.16, 1, 0.3, 1)` and `contain: layout paint` to keep animations on GPU threads.
- [x] **Traffic Light Safe Area:** Maintain fixed 84px left padding (`traffic-light-clearance`) on HeaderBar to prevent DOM overlays on macOS native close/minimize/maximize buttons.
