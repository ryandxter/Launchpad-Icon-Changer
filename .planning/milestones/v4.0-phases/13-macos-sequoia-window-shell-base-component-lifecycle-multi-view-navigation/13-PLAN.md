---
phase: 13-macos-sequoia-window-shell-base-component-lifecycle-multi-view-navigation
plan: 13-PLAN
title: macOS Sequoia Window Shell, Base Component Lifecycle & Multi-View Navigation
status: planned
wave: 1
dependencies: []
requirements:
  - SHELL-01
  - SHELL-02
  - SHELL-03
  - SHELL-04
files_to_modify:
  - src/renderer/src/stores/uiStore.ts
  - src/renderer/src/components/Shell/AppContainer.ts
  - src/renderer/src/main.ts
files_to_create:
  - src/renderer/src/components/Common/BaseComponent.ts
  - src/renderer/src/components/Shell/HeaderBar.ts
  - src/renderer/src/components/Sidebar/NavSidebar.ts
  - src/renderer/src/components/Views/AppExplorerView.ts
  - src/renderer/src/components/Views/CanvasStudioView.ts
  - src/renderer/src/components/Views/CloudGalleryView.ts
  - src/renderer/src/components/Views/BatchWorkbenchView.ts
  - src/renderer/src/components/Inspector/AppMetaInspector.ts
  - src/renderer/src/components/Inspector/RightInspector.ts
  - src/renderer/src/components/Shell/MainViewportRouter.ts
  - src/renderer/src/components/Shell/MacShell.ts
  - tests/unit/uiStore.test.ts
  - tests/unit/baseComponent.test.ts
  - tests/unit/headerBar.test.ts
  - tests/unit/navSidebar.test.ts
  - tests/unit/mainViewportRouter.test.ts
  - tests/unit/rightInspector.test.ts
  - tests/unit/keyboardShortcuts.test.ts
  - tests/unit/macShell.test.ts
---

# Phase 13 Plan: macOS Sequoia Window Shell, Base Component Lifecycle & Multi-View Navigation

## Objective
Establish the foundational 3-pane macOS Sequoia desktop studio shell layout, abstract OOP component lifecycle base class (`BaseComponent`), traffic-light safe region clearance (`84px`), collapsible navigation sidebar (`NavSidebar`), multi-view virtual router with zero-latency DOM instance caching (`MainViewportRouter`), companion right inspector panel (`RightInspector`), native macOS keyboard shortcut engine (`AppContainer`), and entry-point orchestration (`main.ts`).

---

## Requirements Covered
- **`SHELL-01`**: Frameless macOS Sequoia desktop shell with 84px traffic-light clearance, non-conflicting drag header, active view breadcrumbs, and window state persistence.
- **`SHELL-02`**: Collapsible navigation sidebar with categorized sections (Library, Studio, Cloud & AI, Utilities), count badges, and keyboard navigation (`⌘1`–`⌘4`, `⌘S` collapse toggle).
- **`SHELL-03`**: Virtual multi-view viewport router caching instantiated view controllers (`AppExplorerView`, `CanvasStudioView`, `CloudGalleryView`, `BatchWorkbenchView`) for zero-lag instant switching without input loss.
- **`SHELL-04`**: Collapsible companion right inspector panel (`⌘I`) housing app metadata inspection, real-time live Dock preview, and quick AI generator widget.

---

## Waves & Task Breakdown

```mermaid
graph TD
  subgraph Wave1["Wave 1: Core Foundation & Store Lifecycle"]
    T1["Task 1: uiStore.ts Extensions & Unit Tests"]
    T2["Task 2: BaseComponent.ts Lifecycle Base Class & Unit Tests"]
  end

  subgraph Wave2["Wave 2: 3-Pane Shell Components & View Router"]
    T3["Task 3: Modern HeaderBar.ts & Traffic Light Clearance"]
    T4["Task 4: Collapsible NavSidebar.ts & Section Groups"]
    T5["Task 5: View Controllers, RightInspector.ts & MainViewportRouter.ts"]
  end

  subgraph Wave3["Wave 3: Root MacShell Integration, Shortcuts & End-to-End Validation"]
    T6["Task 6: Root MacShell.ts, AppContainer.ts Hotkeys, main.ts & Vitest Suites"]
  end

  T1 --> T3
  T1 --> T4
  T1 --> T5
  T2 --> T3
  T2 --> T4
  T2 --> T5
  T3 --> T6
  T4 --> T6
  T5 --> T6
```

---

## Detailed Tasks

### Wave 1: Core Foundation & Store Lifecycle

#### Task 1: Extend `uiStore.ts` & Implement Unit Test Suite
- **Files**:
  - Modify: [`src/renderer/src/stores/uiStore.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/stores/uiStore.ts)
  - Create: [`tests/unit/uiStore.test.ts`](file:///Users/chiio/VSCode/launchpad-ico/tests/unit/uiStore.test.ts)
- **Requirements**: `SHELL-01`, `SHELL-02`, `SHELL-03`, `SHELL-04`
- **Details**:
  1. Define `StudioView` union type: `'explorer' | 'studio' | 'gallery' | 'batch'`.
  2. Maintain `StudioTab` (`'studio' | 'gallery'`) and `$activeTab` for backward compatibility.
  3. Export atoms:
     - `$activeView = atom<StudioView>('explorer')`
     - `$isSidebarCollapsed = atom<boolean>(false)`
     - `$isInspectorCollapsed = atom<boolean>(false)`
     - `$activeModal = atom<ModalType>(null)`
     - `$isBackendOnline = atom<boolean>(true)`
     - `$backendPort = atom<number>(8999)`
     - `$lastHeartbeat = atom<number>(Date.now())`
  4. Export actions:
     - `setActiveView(view: StudioView): void`: Updates `$activeView` (and synchronizes `$activeTab`).
     - `toggleSidebar(): void`: Toggles `$isSidebarCollapsed`.
     - `setSidebarCollapsed(collapsed: boolean): void`: Explicit setter for `$isSidebarCollapsed`.
     - `toggleInspector(): void`: Toggles `$isInspectorCollapsed`.
     - `setInspectorCollapsed(collapsed: boolean): void`: Explicit setter for `$isInspectorCollapsed`.
     - `openModal(modal: ModalType): void`, `closeModal(): void`, `setBackendStatus(online: boolean, port?: number): void`.
  5. In `tests/unit/uiStore.test.ts`, write comprehensive Vitest tests verifying all initial states, mutations, toggle actions, modal operations, and backend status updates.
- **Verification**: `npm test tests/unit/uiStore.test.ts` passes with 100% green assertions.

---

#### Task 2: Build `BaseComponent.ts` Abstract Lifecycle Base Class
- **Files**:
  - Create: [`src/renderer/src/components/Common/BaseComponent.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Common/BaseComponent.ts)
  - Create: [`tests/unit/baseComponent.test.ts`](file:///Users/chiio/VSCode/launchpad-ico/tests/unit/baseComponent.test.ts)
- **Requirements**: `SHELL-01`, `SHELL-03`
- **Details**:
  1. Implement abstract `BaseComponent` with:
     ```typescript
     export abstract class BaseComponent {
       protected container: HTMLElement | null = null;
       protected unsubs: Array<() => void> = [];
       protected children: BaseComponent[] = [];

       public abstract render(): HTMLElement;
       public getElement(): HTMLElement;
       public mount(target: HTMLElement, position?: 'append' | 'prepend'): void;
       protected subscribe<T>(store: { subscribe: (cb: (val: T) => void) => () => void }, callback: (val: T) => void): void;
       protected addEventListener(target: EventTarget, type: string, listener: EventListenerOrEventListenerObject, options?: boolean | AddEventListenerOptions): void;
       protected registerChild<C extends BaseComponent>(child: C): C;
       public destroy(): void;
     }
     ```
  2. Implement safe unsubscription tracking in `this.unsubs` to prevent memory leaks and zombie Nanostores subscribers.
  3. Implement deterministic recursive child component teardown in `destroy()`.
  4. Implement automatic container detachment from its DOM parent upon `destroy()`.
  5. In `tests/unit/baseComponent.test.ts`, verify:
     - `render()`, `getElement()`, `mount()` attach correctly to DOM targets.
     - Store subscriptions automatically detach when `destroy()` is called.
     - DOM event listeners automatically remove when `destroy()` is called.
     - Registered child components recursively invoke `destroy()`.
     - Container DOM node is removed from parent on destroy.
- **Verification**: `npm test tests/unit/baseComponent.test.ts` passes with 100% green assertions.

---

### Wave 2: 3-Pane Shell Components & View Router

#### Task 3: Build Modern Frameless `HeaderBar.ts`
- **Files**:
  - Create: [`src/renderer/src/components/Shell/HeaderBar.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Shell/HeaderBar.ts)
  - Create: [`tests/unit/headerBar.test.ts`](file:///Users/chiio/VSCode/launchpad-ico/tests/unit/headerBar.test.ts)
- **Requirements**: `SHELL-01`
- **Details**:
  1. Extend `BaseComponent`.
  2. Root element: `<header id="app-header-bar" class="w-full h-[52px] bg-glass-bg backdrop-blur-[40px] border-b border-glass-border flex items-center justify-between px-4 z-40 select-none app-drag-region traffic-light-clearance">`.
  3. Enforce **84px left traffic-light clearance** (`traffic-light-clearance`, `pl-[84px]`).
  4. Left Region (`.app-no-drag`):
     - Sidebar toggle button (`#btn-toggle-sidebar`, icon `dock_to_left`, tooltip `Toggle Sidebar (⌘S)`).
  5. Center Region (`.app-no-drag`):
     - Dynamic breadcrumb navigation (`Studio / <CurrentView>`), reactively bound to `$activeView`:
       - `explorer`: `'App Explorer'`
       - `studio`: `'Squircle Canvas Studio'`
       - `gallery`: `'macOSIcons Cloud'`
       - `batch`: `'Batch Workbench'`
  6. Right Region (`.app-no-drag`):
     - Quick search pill (`#header-search-pill`, `⌘K` trigger, focuses search input).
     - Backend status badge (`#header-backend-status`, reactive pulsing green online vs red offline).
     - Theme switcher toggle button (`#header-theme-toggle`, cycles `system` -> `dark` -> `light`, reactive icon).
     - Refresh macOS Dock button (`#header-refresh-dock`, icon `sync`, triggers `refreshDockApi()`, rotation feedback).
     - Inspector toggle button (`#btn-toggle-inspector`, icon `dock_to_right`, tooltip `Toggle Inspector (⌘I)`).
  7. In `tests/unit/headerBar.test.ts`, test layout classes, traffic light safe area, breadcrumb reactivity, toggle button dispatches, theme switching, and non-drag isolation.
- **Verification**: `npm test tests/unit/headerBar.test.ts` passes.

---

#### Task 4: Build Collapsible `NavSidebar.ts`
- **Files**:
  - Create: [`src/renderer/src/components/Sidebar/NavSidebar.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Sidebar/NavSidebar.ts)
  - Create: [`tests/unit/navSidebar.test.ts`](file:///Users/chiio/VSCode/launchpad-ico/tests/unit/navSidebar.test.ts)
- **Requirements**: `SHELL-02`
- **Details**:
  1. Extend `BaseComponent`.
  2. Root element: `<aside id="app-nav-sidebar" class="h-full bg-glass-bg/60 backdrop-blur-[40px] border-r border-glass-border flex flex-col justify-between p-3 select-none transition-all duration-200 ease-spring-snappy shrink-0 overflow-y-auto overflow-x-hidden no-scrollbar w-[240px]">`.
  3. Render 4 categorized navigation sections:
     - **LIBRARY**:
       - `All Applications` (icon `grid_view`, shortcut `⌘1`, sets filter `'all'`, switches to `'explorer'`).
       - `Custom Icons` (icon `palette`, sets filter `'custom'`, switches to `'explorer'`).
       - `Running Apps` (icon `play_circle`, sets filter `'running'`, switches to `'explorer'`).
     - **STUDIO & CREATION**:
       - `Squircle Canvas` (icon `brush`, shortcut `⌘2`, switches to `'studio'`).
       - `Batch Workbench` (icon `layers`, shortcut `⌘4`, switches to `'batch'`).
     - **CLOUD & AI**:
       - `macOSIcons Cloud` (icon `cloud_download`, shortcut `⌘3`, switches to `'gallery'`).
       - `AGY AI Generator` (icon `auto_awesome`, triggers `openModal('ai-drawer')`).
     - **SYSTEM**:
       - `Launchpad Doctor` (icon `healing`, triggers `openModal('system-doctor')`).
       - `API Playground` (icon `code`, triggers `openModal('api-playground')`).
  4. Render bottom sidebar collapse button (`#btn-sidebar-collapse-footer`, shortcut `⌘S`, invokes `toggleSidebar()`).
  5. Reactive store subscriptions:
     - `$isSidebarCollapsed`: Toggles width (`w-[240px]` vs `w-[68px]`) and hides/shows `.sidebar-label`, `.sidebar-badge-text`, and `.sidebar-section-header`.
     - `$activeView`: Highlights active nav item with `bg-primary-container text-on-primary-container font-semibold`.
     - `$apps`: Updates live badge counts on All Applications, Custom Icons, and Running Apps.
     - `$selectedCount`: Updates live badge on Batch Workbench when `> 0`.
  6. In `tests/unit/navSidebar.test.ts`, verify navigation item click handlers, view & filter updates, badge reactive counts, and collapse class transitions.
- **Verification**: `npm test tests/unit/navSidebar.test.ts` passes.

---

#### Task 5: Build View Controllers, `RightInspector.ts` & `MainViewportRouter.ts`
- **Files**:
  - Create: [`src/renderer/src/components/Views/AppExplorerView.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Views/AppExplorerView.ts)
  - Create: [`src/renderer/src/components/Views/CanvasStudioView.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Views/CanvasStudioView.ts)
  - Create: [`src/renderer/src/components/Views/CloudGalleryView.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Views/CloudGalleryView.ts)
  - Create: [`src/renderer/src/components/Views/BatchWorkbenchView.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Views/BatchWorkbenchView.ts)
  - Create: [`src/renderer/src/components/Inspector/AppMetaInspector.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Inspector/AppMetaInspector.ts)
  - Create: [`src/renderer/src/components/Inspector/RightInspector.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Inspector/RightInspector.ts)
  - Create: [`src/renderer/src/components/Shell/MainViewportRouter.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Shell/MainViewportRouter.ts)
  - Create: [`tests/unit/mainViewportRouter.test.ts`](file:///Users/chiio/VSCode/launchpad-ico/tests/unit/mainViewportRouter.test.ts)
  - Create: [`tests/unit/rightInspector.test.ts`](file:///Users/chiio/VSCode/launchpad-ico/tests/unit/rightInspector.test.ts)
- **Requirements**: `SHELL-03`, `SHELL-04`
- **Details**:
  1. **View Controllers**:
     - `AppExplorerView`: Extends `BaseComponent`. Houses `AppGrid` in a responsive full-height viewport with search bar and filter chips.
     - `CanvasStudioView`: Extends `BaseComponent`. Houses `StudioWorkspace`, Retina 1024x1024 Squircle canvas, gradient/color editor, and toolbar. Exposes `getCanvas(): HTMLCanvasElement | null`.
     - `CloudGalleryView`: Extends `BaseComponent`. Houses `MacosiconsGallery` (10k+ community icons).
     - `BatchWorkbenchView`: Extends `BaseComponent`. Multi-app batch changer workbench with bulk injection actions, auto-fetch queue, and progress indicator.
  2. **`MainViewportRouter`**:
     - Extends `BaseComponent`.
     - Maintains in-memory map of instantiated view controllers (`views: Map<StudioView, { instance: BaseComponent, element: HTMLElement }>`).
     - Appends all 4 view elements to container DOM on initialization.
     - Subscribes to `$activeView`:
       - Active view: removes `.hidden`, adds `.opacity-100`.
       - Inactive views: adds `.hidden`, removes `.opacity-100`.
       - Guarantees 0ms instant view switching without input loss, canvas reset, or scroll jump.
     - Exposes `getViewInstance<T>(view: StudioView): T | null`.
  3. **`AppMetaInspector`**:
     - Extends `BaseComponent`.
     - Subscribes to `$apps` and `$selectedAppPaths`.
     - When an app is selected: Renders high-res icon preview, app name, bundle ID, version, architecture, running status badge, custom icon badge, path, and action buttons ("Customize in Studio Canvas", "Restore Native Icon").
     - When no app is selected: Renders empty state card prompting user to select an application.
  4. **`RightInspector`**:
     - Extends `BaseComponent`.
     - Houses `AppMetaInspector`, `DockSimulator`, and `AgyGeneratorDrawer`.
     - Subscribes to `$isInspectorCollapsed`: toggles between expanded (`w-[340px] p-4`) and collapsed (`w-0 p-0 opacity-0 pointer-events-none overflow-hidden`).
  5. In `tests/unit/mainViewportRouter.test.ts` and `tests/unit/rightInspector.test.ts`, test view switching, DOM caching, inspector collapse states, and metadata synchronization.
- **Verification**: `npm test tests/unit/mainViewportRouter.test.ts tests/unit/rightInspector.test.ts` passes.

---

### Wave 3: Root MacShell Integration, Shortcuts & End-to-End Validation

#### Task 6: Build Root `MacShell.ts`, Update `main.ts` & `AppContainer.ts` Hotkeys
- **Files**:
  - Create: [`src/renderer/src/components/Shell/MacShell.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Shell/MacShell.ts)
  - Modify: [`src/renderer/src/components/Shell/AppContainer.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Shell/AppContainer.ts)
  - Modify: [`src/renderer/src/main.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/main.ts)
  - Create: [`tests/unit/keyboardShortcuts.test.ts`](file:///Users/chiio/VSCode/launchpad-ico/tests/unit/keyboardShortcuts.test.ts)
  - Create: [`tests/unit/macShell.test.ts`](file:///Users/chiio/VSCode/launchpad-ico/tests/unit/macShell.test.ts)
- **Requirements**: `SHELL-01`, `SHELL-02`, `SHELL-03`, `SHELL-04`
- **Details**:
  1. **`MacShell.ts`**:
     - Root component extending `BaseComponent`.
     - Assembles 3-Pane Sequoia layout:
       - `AmbientBackdrop`
       - `HeaderBar` (`h-[52px]`)
       - Main middle flex row (`w-full h-[calc(100vh-52px)] flex overflow-hidden`):
         - `NavSidebar` (Left)
         - `MainViewportRouter` (Center)
         - `RightInspector` (Right)
       - Modals & Drawers: `ApiPlaygroundDrawer`, `MaintenanceHub`, `ToastSystem`.
     - Window Resize Listener: Auto-collapses sidebar when `window.innerWidth < 1100`.
     - Full recursive `destroy()` teardown.
  2. **`AppContainer.ts` Keyboard Navigation**:
     - Supports macOS native hotkeys:
       - `⌘1`: `setActiveView('explorer')`
       - `⌘2`: `setActiveView('studio')`
       - `⌘3`: `setActiveView('gallery')`
       - `⌘4`: `setActiveView('batch')`
       - `⌘S`: `toggleSidebar()`
       - `⌘I`: `toggleInspector()`
       - `⌘K`: Quick search focus (focuses `#app-search-input` or `#macosicons-search-input`)
       - `⌘R`: Reload applications list (`loadApps()`)
       - `⌥⌘R`: Refresh macOS Dock (`refreshDockApi()`)
       - `Escape`: Close active modal / overlay (`closeModal()`)
     - Protects active typing in `<input>`/`<textarea>` elements.
  3. **`main.ts`**:
     - Cleans up legacy layout instantiation.
     - Mounts `new MacShell()` to `#app`.
     - Initializes theme listener, health monitor, motion engine, magnetic elements, and sidecar app scan.
     - Configures HMR cleanup handler invoking `macShell.destroy()`.
  4. In `tests/unit/keyboardShortcuts.test.ts` and `tests/unit/macShell.test.ts`, test hotkey dispatches, root layout hierarchy, and teardown lifecycle.
- **Verification**: Run `npm test` across entire project to verify all unit test suites pass with zero regressions.

---

## Verification Criteria & Sign-Off Checklist
- [ ] `src/renderer/src/stores/uiStore.ts` provides `$activeView`, `$isSidebarCollapsed`, `$isInspectorCollapsed`, and toggle actions.
- [ ] `BaseComponent.ts` provides strict lifecycle contract (`render`, `mount`, `subscribe`, `addEventListener`, `registerChild`, `destroy`) eliminating memory leaks.
- [ ] `HeaderBar.ts` implements 84px traffic-light safe region (`traffic-light-clearance`), drag background (`app-drag-region`), non-drag controls (`app-no-drag`), and dynamic view breadcrumb.
- [ ] `NavSidebar.ts` supports expanded (`240px`) and collapsed (`68px`) modes with 4 categorized sections and live badge counters.
- [ ] `MainViewportRouter.ts` caches all 4 view instances in DOM and performs zero-latency CSS visibility toggling without destroying view state.
- [ ] `RightInspector.ts` houses `AppMetaInspector`, `DockSimulator`, and `AgyGeneratorDrawer` with smooth collapse/expand toggling (`⌘I`).
- [ ] `AppContainer.ts` handles `⌘1`–`⌘4`, `⌘S`, `⌘I`, `⌘K`, `⌘R`, `⌥⌘R`, `Escape` hotkeys.
- [ ] `MacShell.ts` is mounted in `main.ts` with responsive breakpoint adaptation (`< 1100px`).
- [ ] All Vitest test suites in `tests/unit/` pass successfully (`npm test`).
