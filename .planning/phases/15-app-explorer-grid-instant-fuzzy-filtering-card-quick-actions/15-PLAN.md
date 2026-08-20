---
phase: 15-app-explorer-grid-instant-fuzzy-filtering-card-quick-actions
plan: 15-PLAN
title: App Explorer Grid, Instant Fuzzy Filtering & Card Quick-Actions
status: planned
wave: 1
dependencies:
  - 13-PLAN
  - 14-PLAN
requirements:
  - EXPL-01
  - EXPL-02
  - EXPL-03
decisions:
  - D-01
  - D-02
  - D-03
  - D-04
  - D-05
  - D-06
files_to_modify:
  - src/renderer/src/types/app.ts
  - src/renderer/src/stores/appStore.ts
  - src/renderer/src/services/fuzzySearch.ts
  - src/shared/ipc-config.ts
  - src/main/ipc/system-handlers.ts
  - src/preload/index.ts
  - src/renderer/src/components/Explorer/AppCard.ts
  - src/renderer/src/components/Explorer/AppGrid.ts
  - src/renderer/src/components/Views/AppExplorerView.ts
  - tests/unit/appStore.test.ts
  - tests/unit/ipc-contract.test.ts
  - tests/unit/fuzzySearch.test.ts
files_to_create:
  - src/renderer/src/components/Explorer/FloatingBatchBar.ts
  - tests/unit/appCard.test.ts
  - tests/unit/appExplorerView.test.ts
  - tests/unit/floatingBatchBar.test.ts
---

# Phase 15 Plan: App Explorer Grid, Instant Fuzzy Filtering & Card Quick-Actions

## Objective

Deliver an ultra-fast, responsive macOS application browser and management hub capable of instantly categorizing, searching, and batch-managing 500+ installed applications across `/Applications`, `~/Applications`, and `/System/Applications`. This introduces:
1. **Dual-Mode Browser & 80px Squircle Cards (`EXPL-01`, `D-01`):** Dual-mode Grid and List layout with compact 80px squircle icon previews, bold application typography, bundle path subtext, running status dots, and status indicator pills (`Custom`, `Native`, `Running`, `System`).
2. **Sub-5ms Fuzzy Search & Category Filter Chips (`EXPL-02`, `D-02`, `D-05`):** 150ms-debounced Fuse.js multi-field fuzzy search indexing App Name (0.60), Bundle Identifier (0.25), and Path (0.15), paired with category filter chips (`All`, `Custom Icons`, `Default Icons`, `Running`, `System Apps`) and `⌘K` global search focus shortcut.
3. **Card Hover Quick-Actions & Finder Reveal (`EXPL-03`, `D-03`):** Smooth hover action overlay on squircle previews with "Edit in Studio" (`palette`), "Cloud Search" (`travel_explore`), "Restore Factory" (`undo`), and native Finder reveal (`folder_open` via IPC `app:show-item-in-folder`).
4. **Multi-Selection & Floating Glass Batch Action Bar (`D-04`):** Shift+Click range selection and ⌘+Click selection engine powering a sliding bottom glass bar with selection count badge, "Select All / Deselect", "Batch Auto-Match", "Batch Restore", and "Open in Workbench" actions.
5. **Sleek Glass Empty State (`D-06`):** Centered floating glass card with monochrome illustration, context-aware explanation, and 1-click recovery actions ("Clear Filters", "Reload Applications").
6. **Comprehensive Vitest Suite:** Complete unit test coverage for `appStore`, `AppCard`, `AppExplorerView`, `FloatingBatchBar`, `fuzzySearch`, and IPC contracts.

---

## Requirements & Implementation Decisions Covered

| ID | Type | Description | File Targets |
|---|---|---|---|
| **`EXPL-01`** | Req | Dual-mode Grid & List browser with 80px squircle preview cards, status badges, running indicators, and GPU containment. | [`AppCard.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Explorer/AppCard.ts)<br>[`AppGrid.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Explorer/AppGrid.ts)<br>[`AppExplorerView.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Views/AppExplorerView.ts) |
| **`EXPL-02`** | Req | Sub-5ms Fuse.js fuzzy search engine (debounced 150ms) across name, bundle ID, and path, paired with 5 category filter chips and `⌘K` shortcut. | [`fuzzySearch.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/services/fuzzySearch.ts)<br>[`appStore.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/stores/appStore.ts)<br>[`AppGrid.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Explorer/AppGrid.ts) |
| **`EXPL-03`** | Req | Squircle hover quick-actions (Studio, Cloud Gallery, Restore Factory, Finder reveal) and Shift+Click continuous multi-selection range. | [`AppCard.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Explorer/AppCard.ts)<br>[`system-handlers.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/main/ipc/system-handlers.ts)<br>[`preload/index.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/preload/index.ts) |
| **`D-01`** | Dec | Compact Clean Cards: 80px squircle icon preview with continuous curvature, Doppelrand inset sheen, and status badges. | [`AppCard.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Explorer/AppCard.ts) |
| **`D-02`** | Dec | Comprehensive Filter Chips: Horizontal pill bar with `All`, `Custom Icons`, `Default Icons`, `Running`, and `System Apps`. | [`AppGrid.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Explorer/AppGrid.ts)<br>[`appStore.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/stores/appStore.ts) |
| **`D-03`** | Dec | Complete Quick-Actions Hover Overlay with 4 instant actions and native IPC Finder reveal. | [`AppCard.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Explorer/AppCard.ts)<br>[`ipc-config.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/shared/ipc-config.ts) |
| **`D-04`** | Dec | Floating Glass Batch Action Bar sliding up on $\ge 1$ selected apps with Auto-Match, Restore, and Workbench triggers. | [`FloatingBatchBar.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Explorer/FloatingBatchBar.ts) |
| **`D-05`** | Dec | Sub-5ms Fuse.js Fuzzy Search with 150ms debounced keystrokes and 0ms instant clear. | [`fuzzySearch.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/services/fuzzySearch.ts) |
| **`D-06`** | Dec | Sleek Glass Empty State with context query explanation and 1-click recovery actions. | [`AppGrid.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Explorer/AppGrid.ts) |

---

## Waves & Task Breakdown

```mermaid
graph TD
  subgraph Wave1["Wave 1: Data Model, Search Engine & Native Preload IPC Contracts"]
    T1["Task 1: appStore.ts, app.ts & fuzzySearch.ts Multi-Field Filtering & Range Selection"]
    T2["Task 2: Native IPC Finder Reveal (ipc-config.ts, system-handlers.ts, preload/index.ts)"]
  end

  subgraph Wave2["Wave 2: Card Architecture & Floating Batch Bar"]
    T3["Task 3: Refactor AppCard.ts into BaseComponent with 80px Squircle & Quick-Actions"]
    T4["Task 4: Build FloatingBatchBar.ts Sliding Glass Action Capsule"]
  end

  subgraph Wave3["Wave 3: Full AppExplorerView, Toolbar, Shortcuts & Empty State"]
    T5["Task 5: Refactor AppGrid.ts & AppExplorerView.ts with Toolbar, ⌘K, Grid/List & Empty State"]
  end

  subgraph Wave4["Wave 4: Comprehensive Vitest Suite & Verification"]
    T6["Task 6: Vitest Suites (appCard, appExplorerView, floatingBatchBar, appStore, fuzzySearch)"]
  end

  T1 --> T3
  T2 --> T3
  T1 --> T4
  T3 --> T5
  T4 --> T5
  T5 --> T6
```

---

## Detailed Tasks

### Wave 1: Data Model, Search Engine & Native Preload IPC Contracts

#### Task 1: Extend `types/app.ts`, `stores/appStore.ts`, and `services/fuzzySearch.ts` with Category Filters, Layout Mode, and Range Selection
- **Files to Modify**:
  - [`src/renderer/src/types/app.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/types/app.ts)
  - [`src/renderer/src/stores/appStore.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/stores/appStore.ts)
  - [`src/renderer/src/services/fuzzySearch.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/services/fuzzySearch.ts)
- **Target Requirements & Decisions**: `EXPL-01`, `EXPL-02`, `D-02`, `D-04`, `D-05`
- **Implementation Details**:
  1. **`types/app.ts`**:
     ```typescript
     export type AppFilterType = 'all' | 'custom' | 'native' | 'running' | 'system';
     export type ExplorerLayoutMode = 'grid' | 'list';
     export type ExplorerSortOption = 'name-asc' | 'name-desc' | 'status' | 'custom-first';
     ```
  2. **`services/fuzzySearch.ts`**:
     - Configure `FuzzySearchEngine` indexing with weighted keys:
       - `name`: weight `0.60`
       - `bundle_id`: weight `0.25`
       - `path`: weight `0.15`
     - Set `threshold: 0.35`, `ignoreLocation: true`, `minMatchCharLength: 1`.
  3. **`stores/appStore.ts`**:
     - Introduce new atom:
       - `export const $explorerLayout = atom<ExplorerLayoutMode>('grid');`
     - Update `$filteredApps` computed store:
       - Run search query through `fuzzySearchEngine.search(search.trim())` when search is non-empty.
       - Filter by `$appFilter`:
         - `'all'`: return all
         - `'custom'`: `app.has_custom_icon === true`
         - `'native'`: `app.has_custom_icon === false`
         - `'running'`: `Boolean(app.is_running)`
         - `'system'`: `app.path.startsWith('/System/') || app.category?.toLowerCase() === 'system'`
     - Actions:
       - `setApps(newApps: MacApp[])`: sets `$apps` and updates `fuzzySearchEngine.indexApps(newApps)`.
       - `setExplorerLayout(layout: ExplorerLayoutMode): void`
       - `selectSingleApp(path: string): void`: sets `$selectedAppPaths` to `new Set([path])`, or clears if already the only selected item.
       - `toggleAppSelection(path: string): void`: toggles `path` in `$selectedAppPaths`.
       - `selectAppRange(fromIndex: number, toIndex: number): void`: adds all paths in `$filteredApps.get()` between `min(from, to)` and `max(from, to)` to `$selectedAppPaths`.
       - `selectAllFiltered(): void`: adds all `$filteredApps` paths to `$selectedAppPaths`.
       - `deselectAll(): void`: resets `$selectedAppPaths` to empty `Set()`.
- **Verification**:
  - Run existing `tests/unit/appStore.test.ts` and `tests/unit/fuzzySearch.test.ts` to confirm no regressions.

---

#### Task 2: Implement Native Preload IPC Channel `app:show-item-in-folder`
- **Files to Modify**:
  - [`src/shared/ipc-config.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/shared/ipc-config.ts)
  - [`src/main/ipc/system-handlers.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/main/ipc/system-handlers.ts)
  - [`src/preload/index.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/preload/index.ts)
- **Target Requirements & Decisions**: `EXPL-03`, `D-03`
- **Implementation Details**:
  1. **`ipc-config.ts`**:
     - Add `APP_SHOW_ITEM_IN_FOLDER: 'app:show-item-in-folder'` to `IPC_CHANNELS`.
  2. **`system-handlers.ts`**:
     - Import `shell` from `'electron'`.
     - Register IPC handler:
       ```typescript
       ipcMain.handle(
         IPC_CHANNELS.APP_SHOW_ITEM_IN_FOLDER,
         async (_event, itemPath: string): Promise<boolean> => {
           try {
             if (itemPath && typeof itemPath === 'string') {
               shell.showItemInFolder(itemPath);
               return true;
             }
             return false;
           } catch (err) {
             console.error('[IPC] Failed to show item in folder:', err);
             return false;
           }
         }
       );
       ```
  3. **`preload/index.ts`**:
     - Extend `ElectronAPI` interface: `showItemInFolder: (path: string) => Promise<boolean>;`
     - Implement: `showItemInFolder: (path) => ipcRenderer.invoke(IPC_CHANNELS.APP_SHOW_ITEM_IN_FOLDER, path)`
- **Verification**:
  - Update and run `tests/unit/ipc-contract.test.ts`.

---

### Wave 2: Card Architecture & Floating Batch Bar

#### Task 3: Refactor `AppCard.ts` into `BaseComponent` with 80px Squircle Geometry, Status Badges & Hover Quick-Actions
- **Files to Modify**:
  - [`src/renderer/src/components/Explorer/AppCard.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Explorer/AppCard.ts)
- **Target Requirements & Decisions**: `EXPL-01`, `EXPL-03`, `D-01`, `D-03`
- **Implementation Details**:
  1. Inherit from `BaseComponent` (`export class AppCard extends BaseComponent`).
  2. Constructor interface:
     ```typescript
     export class AppCard extends BaseComponent {
       private app: MacApp;
       private mode: ExplorerLayoutMode;
       private onClickCallback?: (e: MouseEvent) => void;
       private isProcessing = false;
       // ...
       constructor(app: MacApp, mode: ExplorerLayoutMode = 'grid', onClick?: (e: MouseEvent) => void)
     ```
  3. **Grid Mode Layout**:
     - Outer Card: `relative flex flex-col items-center text-center p-4 rounded-2xl border transition-all duration-200 cursor-pointer group select-none` with `contain: paint layout`.
     - Selection State:
       - Selected: `bg-zinc-800/90 border-white/40 ring-1 ring-white/30 shadow-lg scale-[1.01]`
       - Unselected: `bg-zinc-900/75 hover:bg-zinc-800/80 border-white/10 hover:border-white/20 shadow-md hover:shadow-xl hover:-translate-y-0.5`
     - **80px Squircle Icon Preview**:
       - Container: `w-20 h-20 rounded-[22.5%] bg-white/5 border border-white/10 p-2 flex items-center justify-center relative overflow-hidden shadow-inset-sheen mb-3`
       - Image: `getAppIconUrl(app.path)`, `loading="lazy"`, `drop-shadow-[0_4px_10px_rgba(0,0,0,0.4)]` with fallback folder icon on error.
     - **Hover Quick-Actions Overlay**:
       - Overlay Surface: `absolute inset-0 bg-black/70 backdrop-blur-md rounded-[22.5%] opacity-0 group-hover:opacity-100 transition-all duration-200 flex items-center justify-center gap-1.5 p-1.5 z-10 scale-95 group-hover:scale-100`
       - Buttons (each `w-7 h-7 rounded-lg bg-white/15 hover:bg-white text-white hover:text-black flex items-center justify-center transition-all shadow-sm cursor-pointer`):
         1. **Edit in Studio** (`palette`): selects app, sets prompt, switches view to `'studio'`.
         2. **Cloud Search** (`travel_explore`): selects app, sets search query in gallery, switches view to `'gallery'`.
         3. **Restore Factory** (`undo`): calls `restoreIconApi(app.path, true)`, hidden when `app.has_custom_icon === false`.
         4. **Reveal in Finder** (`folder_open`): calls `window.electronAPI?.showItemInFolder?.(app.path)`.
     - **Card Typography**:
       - Title: `text-sm font-semibold text-zinc-100 truncate max-w-full tracking-tight mb-0.5`
       - Subtitle: `text-[11px] font-mono text-zinc-400 truncate max-w-full mb-2.5` (`app.bundle_id` or formatted path).
     - **Status Badges Row**:
       - Custom: `bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 px-2 py-0.5 rounded-full text-[10px] font-medium flex items-center gap-1` (`check_circle` "Custom")
       - Native: `bg-zinc-800/80 text-zinc-400 border border-white/10 px-2 py-0.5 rounded-full text-[10px] font-medium flex items-center gap-1` (`inventory_2` "Native")
       - Running: `bg-emerald-400/20 text-emerald-300 ring-1 ring-emerald-500/40 px-2 py-0.5 rounded-full text-[10px] font-medium flex items-center gap-1` (pulsing 6px dot `● Running`)
       - System: `bg-sky-500/15 text-sky-400 border border-sky-500/25 px-2 py-0.5 rounded-full text-[10px] font-medium flex items-center gap-1` (`shield` "System")
  4. **List Mode Layout**:
     - Row Strip: `relative flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl border transition-all duration-150 cursor-pointer group select-none` with `contain: paint layout`.
     - Left Column: Checkbox (`w-4 h-4 rounded accent-white`) + 48px Icon Preview (`w-12 h-12 rounded-[22.5%]`) + Name & Bundle ID.
     - Center Column: Status Badges row.
     - Right Column: Hover Action Strip (`opacity-80 group-hover:opacity-100`).
  5. **Dynamic Selection Reactivity**:
     - Subscribes to `$selectedAppPaths` to toggle `.border-white/40`, `.ring-1`, and checkbox `.checked` dynamically without full component teardown.
- **Verification**:
  - Test rendering in grid and list modes, clicking quick actions, and selection state toggles.

---

#### Task 4: Build `FloatingBatchBar.ts` Sliding Glass Action Capsule
- **Files to Create**:
  - [`src/renderer/src/components/Explorer/FloatingBatchBar.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Explorer/FloatingBatchBar.ts)
- **Target Requirements & Decisions**: `EXPL-03`, `D-04`
- **Implementation Details**:
  1. Inherit from `BaseComponent` (`export class FloatingBatchBar extends BaseComponent`).
  2. Structure:
     - Outer Container: `absolute bottom-6 left-1/2 -translate-x-1/2 z-30 flex items-center gap-3 px-5 py-3 rounded-2xl min-w-[420px] max-w-[92vw] bg-surface/85 backdrop-blur-[40px] border border-glass-border shadow-glass transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]`
     - Doppelrand Sheen: `box-shadow: inset 0 1px 1px 0 rgba(255, 255, 255, 0.18), 0 20px 50px rgba(0, 0, 0, 0.65)`.
     - Visibility State:
       - Active (`$selectedCount > 0`): `transform: translate(-50%, 0); opacity: 1; pointer-events: auto;`
       - Inactive (`$selectedCount === 0`): `transform: translate(-50%, 24px); opacity: 0; pointer-events: none;`
  3. Action Elements:
     - **Selection Counter Badge**: `bg-white text-zinc-950 font-bold text-xs px-2.5 py-1 rounded-full shadow-sm` (`#batch-bar-count` e.g., *"12 Selected"*).
     - **Select All / Deselect Action**: `text-xs text-zinc-300 hover:text-white font-medium transition-colors cursor-pointer`.
     - **Separator**: `w-px h-4 bg-white/15`.
     - **Batch Auto-Match Button**: `bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs px-3 py-1.5 rounded-xl transition-colors flex items-center gap-1.5 shadow-sm cursor-pointer` (`cloud_download` "Auto-Match"). Executes `batchAutoFetchApi` across selected apps.
     - **Batch Restore Button**: `bg-zinc-800 hover:bg-red-500 hover:text-white text-zinc-200 font-semibold text-xs px-3 py-1.5 rounded-xl border border-white/10 transition-colors flex items-center gap-1.5 shadow-sm cursor-pointer` (`undo` "Restore"). Restores factory icons across selected apps.
     - **Open in Workbench Button**: `bg-zinc-800 hover:bg-zinc-700 text-zinc-100 font-semibold text-xs px-3 py-1.5 rounded-xl border border-white/10 transition-colors flex items-center gap-1.5 shadow-sm cursor-pointer` (`layers` "Workbench" `arrow_forward`). Switches `$activeView` to `'batch'`.
     - **Dismiss Button**: `text-zinc-400 hover:text-white p-1 transition-colors cursor-pointer` (`close`). Calls `deselectAll()`.
  4. Subscribes to `$selectedCount` and `$batchProgress`.
- **Verification**:
  - Test mounting, count updates, slide-up animation classes, button clicks executing store mutations and API calls.

---

### Wave 3: Full AppExplorerView, Toolbar, Shortcuts & Empty State

#### Task 5: Refactor `AppGrid.ts` and `AppExplorerView.ts` with Toolbar, Debounced Search, Shift+Click Range, Shortcuts & Empty State
- **Files to Modify**:
  - [`src/renderer/src/components/Explorer/AppGrid.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Explorer/AppGrid.ts)
  - [`src/renderer/src/components/Views/AppExplorerView.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Views/AppExplorerView.ts)
- **Target Requirements & Decisions**: `EXPL-01`, `EXPL-02`, `EXPL-03`, `D-01`, `D-02`, `D-04`, `D-05`, `D-06`
- **Implementation Details**:
  1. **`AppGrid.ts` / `AppExplorerView.ts` Architecture**:
     - `AppExplorerView` acts as the primary view controller inheriting from `BaseComponent`.
     - Houses three sections:
       1. **Explorer Toolbar (`h-14`, sticky top, backdrop blur)**:
          - Search input box `#app-search-input` with 150ms debounce keystroke timer, `⌘K` keyboard shortcut badge, and instant clear `✕` button.
          - Category Filter Chips Bar: `All` (`all`), `Custom Icons` (`custom`), `Default Icons` (`native`), `Running` (`running`), `System Apps` (`system`). Active pill highlighted with `bg-white text-zinc-950 font-semibold px-3 py-1 rounded-full text-xs`.
          - Layout Switcher: Segmented buttons for Grid (`grid_view`) and List (`view_list`) binding to `$explorerLayout`.
          - App Count Summary: `"Showing X of Y apps"`.
       2. **Scrollable Application Viewport**:
          - Grid Mode: `grid grid-cols-[repeat(auto-fill,minmax(210px,1fr))] gap-4 p-4 md:p-6`.
          - List Mode: `flex flex-col gap-2.5 p-4 md:p-6`.
          - Enforces `contain: paint layout`.
          - Renders `AppCard` instances registered as child components in `this.children`.
          - Efficient card lifecycle: calls `child.destroy()` before clearing and rendering updated card sets.
       3. **Floating Batch Bar Integration**:
          - Registers `FloatingBatchBar` as child component, mounted at bottom of the explorer view.
  2. **Multi-Selection & Keyboard Navigation**:
     - Maintains `private lastAnchorIndex: number | null = null`.
     - Card click handler:
       - `event.shiftKey`: selects range in `$filteredApps` between `lastAnchorIndex` and current index.
       - `event.metaKey || event.ctrlKey`: toggles clicked item in `$selectedAppPaths`.
       - Normal Click: selects single item (or toggles off if already the sole selected item). Updates `lastAnchorIndex`.
     - Global Keyboard Handlers (attached within view lifecycle):
       - `⌘K` / `Ctrl+K`: focuses `#app-search-input` and selects all text.
       - `⌘A` / `Ctrl+A`: when search input is not focused, selects all visible filtered apps (`selectAllFiltered()`).
       - `Escape`: if search input focused, clears search; if viewport focused, deselects all apps (`deselectAll()`).
  3. **Sleek Glass Empty State (`D-06`)**:
     - Rendered when `$filteredApps.get().length === 0`.
     - Centered glass card (`max-w-[440px] mx-auto my-16 p-8 rounded-2xl bg-zinc-900/60 border border-white/10 backdrop-blur-xl shadow-glass flex flex-col items-center text-center`).
     - Illustration: `search_off` material symbol.
     - Dynamic Headline & Subtext: `"No Applications Found"`, `"No installed applications match '<query>' under '<filter>'."`
     - Recovery Action Buttons:
       - `"Clear Filters"`: resets `$appSearch` to `""` and `$appFilter` to `'all'`.
       - `"Reload Apps"`: calls `loadApps()`.
- **Verification**:
  - Verify layout switching, debounced search execution, category filtering, Shift+Click multi-selection, Empty State rendering and recovery, and keyboard shortcuts.

---

### Wave 4: Comprehensive Vitest Suite & Verification

#### Task 6: Implement Comprehensive Unit Test Suite & Verify 100% Green
- **Files to Create**:
  - [`tests/unit/appCard.test.ts`](file:///Users/chiio/VSCode/launchpad-ico/tests/unit/appCard.test.ts)
  - [`tests/unit/appExplorerView.test.ts`](file:///Users/chiio/VSCode/launchpad-ico/tests/unit/appExplorerView.test.ts)
  - [`tests/unit/floatingBatchBar.test.ts`](file:///Users/chiio/VSCode/launchpad-ico/tests/unit/floatingBatchBar.test.ts)
- **Files to Modify**:
  - [`tests/unit/appStore.test.ts`](file:///Users/chiio/VSCode/launchpad-ico/tests/unit/appStore.test.ts)
  - [`tests/unit/fuzzySearch.test.ts`](file:///Users/chiio/VSCode/launchpad-ico/tests/unit/fuzzySearch.test.ts)
  - [`tests/unit/ipc-contract.test.ts`](file:///Users/chiio/VSCode/launchpad-ico/tests/unit/ipc-contract.test.ts)
- **Target Requirements & Decisions**: `EXPL-01`, `EXPL-02`, `EXPL-03`, `D-01`–`D-06`
- **Implementation Details**:
  1. **`tests/unit/appCard.test.ts`**:
     - Verifies `AppCard` extends `BaseComponent`.
     - Verifies Grid mode DOM structure: 80px squircle container (`w-20 h-20`), title, subtitle, status pills (`Custom`, `Native`, `Running`, `System`).
     - Verifies List mode DOM structure: 48px squircle container (`w-12 h-12`), selection checkbox, horizontal strip layout.
     - Verifies hover quick-action buttons: Edit in Studio, Cloud Search, Restore Factory, Reveal in Finder.
     - Verifies clicking Reveal in Finder calls `window.electronAPI.showItemInFolder(app.path)`.
     - Verifies selection state reactivity when `$selectedAppPaths` updates.
     - Verifies teardown on `destroy()`.
  2. **`tests/unit/appExplorerView.test.ts`**:
     - Verifies `AppExplorerView` renders Toolbar, Viewport, and FloatingBatchBar.
     - Verifies debounced search input (150ms) filtering apps.
     - Verifies category filter chip switching (`all`, `custom`, `native`, `running`, `system`).
     - Verifies Grid / List layout switching updating viewport classes.
     - Verifies Shift+Click continuous range selection logic.
     - Verifies ⌘+Click multi-selection toggle.
     - Verifies Empty State rendering when 0 apps match and "Clear Filters" button resets search/filter.
     - Verifies `⌘K`, `⌘A`, and `Escape` keyboard shortcuts.
  3. **`tests/unit/floatingBatchBar.test.ts`**:
     - Verifies `FloatingBatchBar` extends `BaseComponent`.
     - Verifies visibility: hidden (`opacity-0 pointer-events-none`) when `$selectedCount === 0`, visible (`opacity-100`) when `$selectedCount > 0`.
     - Verifies selection counter text (e.g. `"3 Selected"`).
     - Verifies Select All and Deselect buttons mutate `$selectedAppPaths`.
     - Verifies Workbench button switches `$activeView` to `'batch'`.
     - Verifies teardown on `destroy()`.
  4. **`tests/unit/appStore.test.ts`**:
     - Add tests for `system` category filtering.
     - Add tests for `$explorerLayout` atom (`grid` vs `list`).
     - Add tests for `selectAppRange`, `selectSingleApp`, and `selectAllFiltered`.
  5. **`tests/unit/fuzzySearch.test.ts`**:
     - Add tests verifying search matches on `name`, `bundle_id`, and `path`.
     - Verify sub-millisecond execution across mock app collections.
  6. **`tests/unit/ipc-contract.test.ts`**:
     - Verify `IPC_CHANNELS.APP_SHOW_ITEM_IN_FOLDER === 'app:show-item-in-folder'`.
  7. **Full Test Suite Run**:
     - Run `npm test` and assert all 30+ test suites pass with 100% green status.
- **Verification**:
  - Vitest output reports 100% passing tests with zero regressions.

---

## Test & Quality Assurance Strategy

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  Phase 15 Test Verification Matrix                                          │
├──────────────────────────┬──────────────────────────────────────────────────┤
│ appCard.test.ts          │ 80px squircle, quick-actions, pills & Finder IPC │
│ appExplorerView.test.ts  │ Toolbar, 150ms search, 5 filters, Shift+Click, ⌘K│
│ floatingBatchBar.test.ts │ Sliding glass bar, count badge, batch triggers   │
│ appStore.test.ts         │ System filter, layout mode, range selection      │
│ fuzzySearch.test.ts      │ Fuse.js multi-field weighted search              │
│ ipc-contract.test.ts     │ app:show-item-in-folder contract check           │
│ full test suite          │ npm test (all 30+ test files green)              │
└──────────────────────────┴──────────────────────────────────────────────────┘
```

---

## Pitfall Prevention Checklist

- [x] **No Multi-Card `backdrop-filter` Thrashing (Pitfall 1):** Grid cards strictly use solid translucent backgrounds (`rgba(24, 24, 27, 0.75)`) and `contain: paint layout`. Only fixed chrome and the floating batch bar use backdrop blur.
- [x] **No Vanilla TS Memory Leaks on Filter Swapping (Pitfall 2):** All components inherit from `BaseComponent`. Card instances are tracked in `this.children` and destroyed via `child.destroy()` before clearing DOM lists.
- [x] **No Keystroke Freezing (Pitfall 3):** DOM input value updates immediately, while store search mutations are debounced by 150ms. Clear button resets immediately (0ms).
- [x] **Shift+Click Range Consistency (Pitfall 4):** Shift+Click range indexing computes against the visible `$filteredApps.get()` array rather than master `$apps`.
- [x] **High-DPI Icon Image Lazy Loading:** All icon `<img>` elements use `loading="lazy"` to prevent network/memory bottlenecks.
