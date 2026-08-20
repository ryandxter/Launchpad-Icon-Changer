# Phase 20: Streamlined 3-View Desktop Navigation & Shell Routing — Technical Research & Implementation Blueprint

**Phase Directory:** `/Users/chiio/VSCode/launchpad-ico/.planning/phases/20-streamlined-navigation-routing`  
**Execution Context:** Milestone v5.0 (Streamlined Icon Manager & Desktop Accessibility Overhaul)  
**Requirements Addressed:** `STRM-01`, `STRM-02`, `STRM-03`

---

## 1. Executive Summary & Domain Scope

Phase 20 reorganizes the entire desktop shell navigation, view router lifecycle, companion inspector, and global hotkeys around the **3 core workflows** of Launchpad Icon Changer:
1. **App Explorer (`⌘1`)**: Main installed application catalog with instant Fuse.js fuzzy search, category filter chips (All, Custom, Running), and Shift/⌘ multi-selection.
2. **Batch Workbench (`⌘2`)**: Multi-app candidate comparison and bulk injection workflow, accessible as a primary tab and interactive sliding bar from App Explorer.
3. **macOSIcons Cloud Gallery (`⌘3`)**: 10,000+ community icon discovery and 1-click injection hub.

In addition, Phase 20 cleans up all lingering Canvas Studio and AGY AI references from:
- `NavSidebar.ts` (streamlined to 3 core workflows + Library filters + Launchpad Doctor & Shortcuts help in footer).
- `MainViewportRouter.ts` (in-DOM cached 3-view virtual routing with 0ms tab switching and zero CanvasStudioView dependencies).
- `HeaderBar.ts` (traffic light clearance, dynamic view breadcrumbs, quick search `⌘F`/`⌘K`, sidecar health indicator, theme switcher, and Launchpad Doctor action).
- `RightInspector.ts` & `AppMetaInspector.ts` (replaces legacy "Customize in Studio" button with 3 dedicated actions: **Search macOSIcons**, **Reveal in Finder**, and **Restore Factory Icon**).
- `IconSizePreview.ts` (decoupled from purged `canvasStore` to render selected app icon at 128px Launchpad and 64px Dock scale).
- `AppContainer.ts` & `ShortcutsModal.ts` (updated global keymap `⌘1`–`⌘3`, `⌘D`, `⌘F`/`⌘K`, `⌘R`, `⌥⌘R`, `⌘Z`, `⌘/` with interactive modal).

---

## 2. Current vs. Target Architecture Comparison

| Area | Current State (v4.0 Legacy) | Target State (Phase 20 Streamlined) |
|---|---|---|
| **Sidebar Sections** | 4 sections: LIBRARY, STUDIO & CREATION (`⌘2` Studio, `⌘4` Batch), CLOUD & AI (`⌘3` Cloud, AI Generator), SYSTEM. | 2 clean sections: WORKFLOWS (`⌘1` Explorer, `⌘2` Batch, `⌘3` Cloud), SYSTEM (`⌘D` Doctor, `⌘/` Shortcuts), plus Library filter chips. |
| **View Router (`MainViewportRouter`)** | 4 views: `explorer`, `studio` (with CanvasStudioView), `gallery`, `batch`. Passes `canvasGetter` closures. | 3 views: `explorer`, `batch`, `gallery`. Zero Studio imports, 0ms in-DOM visibility toggling (`hidden`/opacity transitions). |
| **Inspector Actions (`AppMetaInspector`)** | "Customize in Studio" (`setActiveView('studio')`) & "Restore Original Icon". | 3 dedicated actions: **Search macOSIcons** (`travel_explore`), **Reveal in Finder** (`folder_open`), **Restore Factory Icon** (`settings_backup_restore`). |
| **Inspector Companion (`RightInspector`)** | Hosts `AppMetaInspector`, `IconSizePreview` (bound to `canvasStore`), `DockSimulator`, and `AgyGeneratorDrawer`. | Hosts `AppMetaInspector` and standalone `IconSizePreview` (bound to `$selectedAppPaths` / `$apps`), 0 AI/Canvas widgets. |
| **Header Bar (`HeaderBar`)** | Breadcrumb displays `Studio / <View>`. Missing direct Launchpad Doctor trigger. | Breadcrumb displays clean `<View>` label (`App Explorer`, `Batch Workbench`, `macOSIcons Cloud`). Quick Doctor action pill added. |
| **Keyboard Shortcuts Keymap** | `⌘1` Explorer, `⌘2` Studio, `⌘3` Gallery, `⌘4` Batch, `⌘K` Search. | `⌘1` Explorer, `⌘2` Batch, `⌘3` Cloud, `⌘D` Doctor, `⌘F`/`⌘K` Search, `⌘R` Reload, `⌥⌘R` Flush Dock, `⌘Z` Undo, `⌘/` Shortcuts Help. |
| **Shortcuts Modal** | None (only in inline comments). | Dedicated Liquid Dark Glass `ShortcutsModal.ts` registered in `MacShell` and toggled via `⌘/` or sidebar click. |

---

## 3. Detailed Component Specifications & Code Modifications

### 3.1 `uiStore.ts` (State & Type Streamlining)

#### Modifications:
- Update `StudioView` to represent the 3 core views: `'explorer' | 'gallery' | 'batch'`.
- Define `AppView` alias for future consistency.
- Purge `'lucide-picker'` and `'ai-drawer'` from `ModalType`.
- Add `'shortcuts'` to `ModalType`.
- Remove redundant `$activeTab` atom or keep as legacy alias to prevent breaking any auxiliary imports.

```typescript
// src/renderer/src/stores/uiStore.ts

export type AppView = 'explorer' | 'gallery' | 'batch';
export type StudioView = AppView; // Backwards compatibility alias

export type ModalType =
  | 'system-doctor'
  | 'icon-preview'
  | 'shortcuts'
  | 'api-playground'
  | null;

export const $activeView = atom<StudioView>('explorer');
export const $isSidebarCollapsed = atom<boolean>(false);
export const $isInspectorCollapsed = atom<boolean>(false);
export const $activeModal = atom<ModalType>(null);
export const $previewIcon = atom<MacosiconHit | null>(null);
export const $isBackendOnline = atom<boolean>(true);
export const $backendPort = atom<number>(8999);
export const $lastHeartbeat = atom<number>(Date.now());

export function setActiveView(view: StudioView): void {
  $activeView.set(view);
}
```

---

### 3.2 `NavSidebar.ts` (`src/renderer/src/components/Sidebar/NavSidebar.ts`)

#### Requirements: `STRM-01`
- Streamline navigation sidebar into:
  1. **Primary Navigation / Workflows**:
     - **App Explorer** (`#nav-item-all-apps`, icon `grid_view`, label `App Explorer`, shortcut `⌘1`): sets app filter `all`, switches view to `'explorer'`.
     - **Batch Workbench** (`#nav-item-batch-workbench`, icon `layers`, label `Batch Workbench`, shortcut `⌘2`): switches view to `'batch'`, displays badge count when `$selectedCount > 0`.
     - **macOSIcons Cloud** (`#nav-item-cloud-gallery`, icon `cloud_download`, label `Cloud Gallery`, shortcut `⌘3`): switches view to `'gallery'`.
  2. **Library Filters (Quick Filter Chips)**:
     - **Custom Icons** (`#nav-item-custom-icons`, icon `palette`, label `Custom Icons`): sets filter `custom`, switches view to `'explorer'`.
     - **Running Apps** (`#nav-item-running-apps`, icon `play_circle`, label `Running Apps`): sets filter `running`, switches view to `'explorer'`.
  3. **System & Diagnostics**:
     - **Launchpad Doctor** (`#nav-item-launchpad-doctor`, icon `healing`, label `Launchpad Doctor`, shortcut `⌘D`): opens modal `openModal('system-doctor')`.
     - **Keyboard Shortcuts** (`#nav-item-shortcuts-guide`, icon `keyboard`, label `Shortcuts Help`, shortcut `⌘/`): opens modal `openModal('shortcuts')`.
  4. **Footer**:
     - **Collapse Sidebar** (`#btn-sidebar-collapse-footer`, shortcut `⌘S`): calls `toggleSidebar()`.

#### Reactive Highlights & Badges:
- Subscribes to `$activeView`:
  - `explorer` -> highlights App Explorer.
  - `batch` -> highlights Batch Workbench.
  - `gallery` -> highlights Cloud Gallery.
- Subscribes to `$apps`: updates counts for total apps, custom icons, and running apps.
- Subscribes to `$selectedCount`: updates Batch Workbench badge (`${count}` when > 0, hidden when 0).
- Subscribes to `$isSidebarCollapsed`: smoothly transitions width `w-[240px]` <-> `w-[68px]`, toggling `.sidebar-label`, `.sidebar-badge-text`, and `.sidebar-section-header` visibility.

---

### 3.3 `MainViewportRouter.ts` (`src/renderer/src/components/Shell/MainViewportRouter.ts`)

#### Requirements: `STRM-02`
- Remove all imports and usages of `CanvasStudioView`.
- Cleanly instantiate and manage the 3 core views:
  - `AppExplorerView` (no constructor arguments needed).
  - `BatchWorkbenchView` (no constructor arguments needed).
  - `CloudGalleryView`.
- Maintain in-DOM caching (`this.views.set(...)`) with CSS display toggling (`hidden`, `opacity-0`, `opacity-100`).
- Switching views updates DOM styles immediately without unmounting, guaranteeing 0ms latency, zero re-renders, and preservation of search input states, filter chips, and scroll positions.

```typescript
// src/renderer/src/components/Shell/MainViewportRouter.ts

import { BaseComponent } from '../Common/BaseComponent';
import { $activeView, type StudioView } from '@/stores/uiStore';
import { AppExplorerView } from '../Views/AppExplorerView';
import { CloudGalleryView } from '../Views/CloudGalleryView';
import { BatchWorkbenchView } from '../Views/BatchWorkbenchView';

export class MainViewportRouter extends BaseComponent {
  private views: Map<StudioView, { instance: BaseComponent; element: HTMLElement }> = new Map();

  public render(): HTMLElement {
    const main = document.createElement('main');
    main.id = 'main-viewport-router';
    main.className = 'flex-1 flex flex-col min-w-0 min-h-0 h-full overflow-hidden relative select-none';

    // 1. Instantiate 3 core view controllers
    const explorer = this.registerChild(new AppExplorerView());
    const gallery = this.registerChild(new CloudGalleryView());
    const batch = this.registerChild(new BatchWorkbenchView());

    const explorerEl = explorer.render();
    const galleryEl = gallery.render();
    const batchEl = batch.render();

    this.views.set('explorer', { instance: explorer, element: explorerEl });
    this.views.set('gallery', { instance: gallery, element: galleryEl });
    this.views.set('batch', { instance: batch, element: batchEl });

    // 2. Append views to DOM with hidden/transition styling
    for (const [, { element }] of this.views) {
      element.classList.add('hidden', 'w-full', 'h-full', 'transition-opacity', 'duration-150');
      main.appendChild(element);
    }

    this.container = main;

    // 3. Initialize view visibility with current $activeView
    this.switchView($activeView.get());

    // 4. Reactively switch views
    this.subscribe($activeView, (targetView) => {
      this.switchView(targetView);
    });

    return main;
  }

  private switchView(targetView: StudioView): void {
    for (const [key, { element }] of this.views) {
      if (key === targetView) {
        element.classList.remove('hidden');
        element.classList.add('opacity-100');
        element.classList.remove('opacity-0');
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

  public override destroy(): void {
    this.views.clear();
    super.destroy();
  }
}
```

---

### 3.4 `HeaderBar.ts` (`src/renderer/src/components/Shell/HeaderBar.ts`)

#### Requirements: `STRM-03`
- **Left**: Sidebar toggle button (`#btn-toggle-sidebar`, `⌘S`).
- **Center**: Breadcrumb view title showing active context (`App Explorer`, `Batch Workbench`, `macOSIcons Cloud`). Purge any `'Studio'` root breadcrumb text.
- **Right Action Cluster**:
  1. **Quick Search Pill** (`#header-search-pill`, `⌘F`/`⌘K`): focuses the active search box (`#app-search-input` or `#macosicons-search-input`).
  2. **Launchpad Doctor Quick Button** (`#header-doctor-btn`): icon `healing`, opens Launchpad SQLite Doctor (`openModal('system-doctor')`).
  3. **Backend Status Indicator** (`#header-backend-status`): reactive badge `Online (${port})` (pulse green) vs `Offline` (solid red).
  4. **Theme Switcher** (`#header-theme-toggle`): cycles `system` -> `dark` -> `light`.
  5. **Refresh Dock Button** (`#header-refresh-dock`, `⌥⌘R`): executes `refreshDockApi()`, animates 180° rotation on click.
  6. **Inspector Toggle** (`#btn-toggle-inspector`, `⌘I`): toggles companion inspector panel.

---

### 3.5 `AppMetaInspector.ts` (`src/renderer/src/components/Inspector/AppMetaInspector.ts`)

#### Requirements: `STRM-03`
- When **no app is selected** (`$selectedAppPaths.size === 0`):
  - Renders a clean glass card with icon `touch_app` or `info`, header "No App Selected", and helpful guidance: *"Select an application in App Explorer to inspect bundle metadata and manage icons."*
- When **app is selected**:
  - **Header**: Section label "APP INSPECTOR" + badge ("Single" / `${size} selected`).
  - **Profile Row**: 56×56px app icon (`icon_url` with fallback), Application Name, Bundle ID, Version & Architecture.
  - **Status Badges**: Custom Squircle vs Native Icon, Running vs Inactive.
  - **Path Box**: Full `.app` filesystem path.
  - **3 Dedicated Action Buttons**:
    1. **Search macOSIcons** (`#btn-inspector-search-cloud`):
       - Icon: `travel_explore`, Label: "Search macOSIcons".
       - Class: `w-full py-2 px-3 rounded-lg bg-primary hover:bg-primary-hover text-on-primary text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-xs`.
       - Behavior: Switches view to `'gallery'`, sets search query to `selectedApp.name`, and initiates search.
    2. **Reveal in Finder** (`#btn-inspector-reveal-finder`):
       - Icon: `folder_open`, Label: "Reveal in Finder".
       - Class: `w-full py-1.5 px-3 rounded-lg border border-glass-border bg-surface-container hover:bg-surface-variant text-on-surface text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer`.
       - Behavior: Calls `window.electronAPI?.showItemInFolder?.(selectedApp.app_path || selectedApp.path)`.
    3. **Restore Factory Icon** (`#btn-inspector-restore`):
       - Icon: `settings_backup_restore`, Label: "Restore Factory Icon".
       - Class: `w-full py-1.5 px-3 rounded-lg border border-glass-border bg-surface-container hover:bg-red-500/20 text-on-surface-variant text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer`.
       - Behavior: Calls `InjectionService.restoreIcon(appPath, selectedApp.name, true)`.
       - Visible/enabled when `selectedApp.has_custom_icon` is true, disabled/hidden when false.

---

### 3.6 `RightInspector.ts` & `IconSizePreview.ts`

#### Requirements: `STRM-03`
- `RightInspector.ts`:
  - Mounts `AppMetaInspector`.
  - Mounts `IconSizePreview`.
  - Removes `DockSimulator` and `AgyGeneratorDrawer`.
  - Reactive width collapse: `w-[340px]` <-> `w-0 opacity-0 overflow-hidden` on `$isInspectorCollapsed`.
- `IconSizePreview.ts`:
  - Refactored to eliminate all imports from `@/stores/canvasStore` and `@/types/canvas`.
  - Subscribes to `$selectedAppPaths` and `$apps`.
  - When an app is selected, renders the app's icon at:
    - 128×128px (Launchpad scale)
    - 64×64px (macOS Dock scale)
  - When no app is selected, displays a subtle empty placeholder tile.

---

### 3.7 `AppContainer.ts` (Global Keyboard Shortcut Engine)

#### Keymap Table:

| Hotkey | Action / Destination | Target Handler |
|---|---|---|
| `⌘1` | Switch to **App Explorer** | `setActiveView('explorer')` |
| `⌘2` | Open **Batch Workbench** Mode | `setActiveView('batch')` |
| `⌘3` | Switch to **Cloud Gallery** | `setActiveView('gallery')` |
| `⌘D` | Open **Launchpad Doctor** Modal | `openModal('system-doctor')` |
| `⌘F` / `⌘K` | Focus App Search Input Box | `#app-search-input` / `#macosicons-search-input` focus |
| `⌘R` | Reload Application Inventory | `loadApps()` |
| `⌥⌘R` | Restart & Flush macOS Dock Cache | `refreshDockApi()` |
| `⌘Z` | Undo Last Icon Injection | `InjectionService.undoLast()` / restore rollback |
| `⌘/` | Open Keyboard Shortcuts Cheat-sheet | `openModal('shortcuts')` |
| `⌘S` | Toggle Navigation Sidebar Collapse | `toggleSidebar()` |
| `⌘I` | Toggle Companion Inspector Panel | `toggleInspector()` |
| `Escape` | Dismiss Active Modal / Drawer | `closeModal()` |

---

### 3.8 `ShortcutsModal.ts` (`src/renderer/src/components/Modals/ShortcutsModal.ts`)

#### Requirements: `STRM-03`
- Subscribes to `$activeModal`. When `$activeModal.get() === 'shortcuts'`, transitions opacity to 1 and enables pointer events.
- Modal structure:
  - Header: Icon `keyboard`, Title "Keyboard Shortcuts & Navigation", Esc button.
  - Section 1: **Primary Navigation** (`⌘1` App Explorer, `⌘2` Batch Workbench, `⌘3` Cloud Gallery, `⌘S` Toggle Sidebar, `⌘I` Toggle Inspector).
  - Section 2: **Actions & Maintenance** (`⌘F`/`⌘K` Quick Search, `⌘D` Launchpad Doctor, `⌘R` Reload Apps, `⌥⌘R` Flush Dock Cache, `⌘Z` Undo Injection).
  - Section 3: **App Explorer Selection** (`Click` Single Select, `⌘+Click` Toggle Multi-Select, `⇧+Click` Range Select, `⌘A` Select All Filtered).
- Dismisses on `Escape` key, click outside modal card, or click on close button.

---

### 3.9 `MacShell.ts` (`src/renderer/src/components/Shell/MacShell.ts`)

- Mounts `ShortcutsModal`.
- Mounts `DoctorModal`, `IconPreviewModal`, `ToastSystem`, `ApiPlaygroundDrawer`.
- Removes `AgyGeneratorModal`.

---

## 4. IPC and External API Contracts

### 4.1 Native Finder Reveal (`showItemInFolder`)
- Exists in `src/preload/index.ts`:
  ```typescript
  showItemInFolder: (path: string) => ipcRenderer.invoke(IPC_CHANNELS.APP_SHOW_ITEM_IN_FOLDER, path)
  ```
- Backend main process handler (`src/main/ipc/system-handlers.ts`) calls Electron `shell.showItemInFolder(path)`.
- Invocation in UI:
  ```typescript
  if (window.electronAPI?.showItemInFolder) {
    window.electronAPI.showItemInFolder(appPath);
  }
  ```

### 4.2 Inter-View Cloud Search Pre-filtering
- When user clicks "Search macOSIcons" in `AppMetaInspector` or `AppCard`:
  ```typescript
  setActiveView('gallery');
  const galleryInput = document.getElementById('macosicons-search-input') as HTMLInputElement | null;
  if (galleryInput) {
    galleryInput.value = app.name;
    galleryInput.dispatchEvent(new Event('input', { bubbles: true }));
  }
  ```
- Alternatively, `MacosiconsGallery` exposes `public searchCloud(query: string): void` which can be invoked directly from the view router instance.

---

## 5. Testing & Quality Assurance Strategy

### 5.1 Unit Tests Matrix

| Test File | Target Requirements | Key Assertions |
|---|---|---|
| [`tests/unit/mainViewportRouter.test.ts`](file:///Users/chiio/VSCode/launchpad-ico/tests/unit/mainViewportRouter.test.ts) | `STRM-02` | - Instantiates 3 views (`explorer`, `batch`, `gallery`) in DOM.<br>- Zero `CanvasStudioView` instances or DOM elements.<br>- Reactively toggles `hidden` class on `$activeView` mutation.<br>- Preserves DOM nodes across view transitions. |
| [`tests/unit/navSidebar.test.ts`](file:///Users/chiio/VSCode/launchpad-ico/tests/unit/navSidebar.test.ts) | `STRM-01` | - Renders 3 workflow buttons (`⌘1`, `⌘2`, `⌘3`).<br>- Renders system buttons (`⌘D` Doctor, `⌘/` Shortcuts).<br>- Updates active highlight on `$activeView` change.<br>- Updates badge counters on `$apps` and `$selectedCount` changes.<br>- Toggles width `w-[240px]` vs `w-[68px]` on `$isSidebarCollapsed`. |
| [`tests/unit/headerBar.test.ts`](file:///Users/chiio/VSCode/launchpad-ico/tests/unit/headerBar.test.ts) | `STRM-03` | - Renders traffic light clearance and drag region classes.<br>- Dynamic breadcrumb updates: `App Explorer`, `Batch Workbench`, `macOSIcons Cloud`.<br>- Quick search pill focuses input.<br>- Doctor button opens `system-doctor` modal.<br>- Theme toggle cycles theme modes. |
| [`tests/unit/rightInspector.test.ts`](file:///Users/chiio/VSCode/launchpad-ico/tests/unit/rightInspector.test.ts) | `STRM-03` | - Renders `AppMetaInspector` and `IconSizePreview`.<br>- 0 AI/DockSimulator widgets.<br>- Empty state displayed when 0 apps selected.<br>- Displays metadata when app selected.<br>- Verifies 3 action buttons: Search macOSIcons, Reveal in Finder, Restore Factory Icon. |
| [`tests/unit/keyboardShortcuts.test.ts`](file:///Users/chiio/VSCode/launchpad-ico/tests/unit/keyboardShortcuts.test.ts) | `STRM-01`, `STRM-03` | - `⌘1` -> switches to `explorer`.<br>- `⌘2` -> switches to `batch`.<br>- `⌘3` -> switches to `gallery`.<br>- `⌘D` -> opens `system-doctor`.<br>- `⌘/` -> opens `shortcuts`.<br>- `⌘F`/`⌘K` -> focuses search input.<br>- `Escape` -> closes active modal. |
| [`tests/unit/uiStore.test.ts`](file:///Users/chiio/VSCode/launchpad-ico/tests/unit/uiStore.test.ts) | `STRM-01` | - `setActiveView` transitions between `explorer`, `batch`, and `gallery`.<br>- `openModal` supports `system-doctor`, `shortcuts`, `icon-preview`. |

---

## 6. Implementation Sequence & Step-by-Step Plan

```mermaid
flowchart TD
    S1["Step 1: Update uiStore.ts & Types<br/>• Streamline StudioView to 'explorer'|'gallery'|'batch'<br/>• Add 'shortcuts' modal type"] --> S2["Step 2: Refactor MainViewportRouter.ts<br/>• Remove CanvasStudioView<br/>• Cache 3 views in DOM with CSS display toggles"]
    S2 --> S3["Step 3: Refactor NavSidebar.ts<br/>• 3 Core Tabs (⌘1 Explorer, ⌘2 Batch, ⌘3 Cloud)<br/>• System items (⌘D Doctor, ⌘/ Shortcuts)<br/>• Reactive badges & collapse handling"]
    S3 --> S4["Step 4: Refactor AppMetaInspector & RightInspector<br/>• 3 Actions: Cloud Search, Finder Reveal, Factory Restore<br/>• Decouple IconSizePreview from canvasStore<br/>• Purge DockSimulator & AgyDrawer"]
    S4 --> S5["Step 5: Refactor HeaderBar.ts & AppContainer.ts<br/>• Clean breadcrumbs, Doctor button in header<br/>• Keymap: ⌘1 Explorer, ⌘2 Batch, ⌘3 Cloud, ⌘D, ⌘F/⌘K, ⌘R, ⌥⌘R, ⌘Z, ⌘/"]
    S5 --> S6["Step 6: Create ShortcutsModal.ts & Mount in MacShell.ts<br/>• Liquid Dark Glass cheat-sheet modal<br/>• Integrated Esc and backdrop dismissal"]
    S6 --> S7["Step 7: Update Unit Test Suites & Verify<br/>• Update 6 test suites<br/>• Run full Vitest suite to 100% pass"]
```

---

## 7. Verification Checklist

- [ ] Navigation sidebar renders 3 core tabs with shortcuts `⌘1` (Explorer), `⌘2` (Batch Workbench), `⌘3` (Cloud Gallery).
- [ ] View router manages only 3 views with zero CanvasStudioView references and instant 0ms switching.
- [ ] Header bar displays clean breadcrumbs without Studio text and features Launchpad Doctor action.
- [ ] `AppMetaInspector` features Search macOSIcons, Reveal in Finder, and Restore Factory Icon with 0 Studio buttons.
- [ ] `RightInspector` contains no AI or Canvas Studio widgets.
- [ ] `IconSizePreview` renders 128px and 64px previews for selected app without `canvasStore`.
- [ ] `ShortcutsModal` displays complete keymap on `⌘/` or sidebar click.
- [ ] All TypeScript unit tests in `tests/unit/` pass 100% without errors.
