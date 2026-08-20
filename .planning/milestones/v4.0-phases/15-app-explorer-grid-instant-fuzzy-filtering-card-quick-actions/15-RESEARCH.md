# Phase 15: App Explorer Grid, Instant Fuzzy Filtering & Card Quick-Actions - Research

**Phase:** 15 — App Explorer Grid, Instant Fuzzy Filtering & Card Quick-Actions  
**Domain:** macOS Application Explorer, Fuzzy Search Engine, Selection State, & Liquid Dark Glass UI  
**Researched:** 2026-08-20  
**Confidence:** HIGH (Derived from macOS Sequoia HIG, Electron 39+ Preload IPC, Fuse.js Bitap Engine, Tailwind CSS v4 `@theme`, and Nanostores reactive mesh)

---

## Executive Summary

Phase 15 delivers the core application browsing and discovery hub for Launchpad Icon Studio. It transforms the legacy sidebar-constrained application selector into a dedicated, high-performance **`AppExplorerView`** capable of instantly categorizing, searching, and batch-managing 500+ installed macOS applications across `/Applications`, `~/Applications`, and `/System/Applications`.

The architectural goals for this phase are centered around three requirements:
1. **`EXPL-01` (Dual-Mode Browser & 80px Squircle Cards):** Dual-mode Grid and List layout with compact 80px squircle icon previews, bold application typography, bundle path subtext, running indicators, and status pills (`Custom`, `Native`, `Running`, `System`).
2. **`EXPL-02` (Sub-5ms Fuzzy Search & Filter Chips):** 150ms-debounced Fuse.js multi-field fuzzy search indexing App Name (weight 0.60), Bundle Identifier (weight 0.25), and File Path (weight 0.15), paired with category filter chips (`All`, `Custom Icons`, `Default Icons`, `Running`, `System Apps`) and `⌘K` global search focus shortcut.
3. **`EXPL-03` (Hover Quick-Actions & Batch Operations):** High-speed hover quick-action menu (Edit in Studio, macOSIcons Cloud Search, 1-Click Factory Restore, and Native Finder Reveal via `shell.showItemInFolder`) accompanied by a Shift+Click / ⌘+Click multi-selection model and a floating glass batch action bar.

---

## System Architecture & Component Hierarchy

```
┌────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                           MainViewportRouter                                           │
│                                                   │                                                    │
│                                                   ▼                                                    │
│                                            AppExplorerView                                             │
│  ┌──────────────────────────────────────────────────────────────────────────────────────────────────┐  │
│  │  1. ExplorerToolbar                                                                              │  │
│  │  ┌─────────────────────────────────────┬─────────────────────────────────┬────────────────────┐  │  │
│  │  │ Search Input (150ms Debounce + ⌘K)  │ Category Filter Pills (5 modes) │ Grid/List Switcher │  │  │
│  │  └─────────────────────────────────────┴─────────────────────────────────┴────────────────────┘  │  │
│  ├──────────────────────────────────────────────────────────────────────────────────────────────────┤  │
│  │  2. Scrollable App Viewport (`contain: paint layout`, Lenis Scrollable)                          │  │
│  │  ┌────────────────────────────────────────────────────────────────────────────────────────────┐  │  │
│  │  │ Grid Mode (`grid-cols-[repeat(auto-fill,minmax(220px,1fr))]`) OR List Mode (`flex flex-col`)│  │  │
│  │  │ ┌──────────────────────┐  ┌──────────────────────┐  ┌──────────────────────┐               │  │  │
│  │  │ │ AppCard (80px Icon)  │  │ AppCard (80px Icon)  │  │ AppCard (80px Icon)  │               │  │  │
│  │  │ │ - Squircle Preview   │  │ - Squircle Preview   │  │ - Squircle Preview   │               │  │  │
│  │  │ │ - Status Indicator   │  │ - Status Indicator   │  │ - Status Indicator   │               │  │  │
│  │  │ │ - Hover Quick-Action │  │ - Hover Quick-Action │  │ - Hover Quick-Action │               │  │  │
│  │  │ │   (Studio/Cloud/     │  │   (Studio/Cloud/     │  │   (Studio/Cloud/     │               │  │  │
│  │  │ │    Restore/Finder)   │  │    Restore/Finder)   │  │    Restore/Finder)   │               │  │  │
│  │  │ └──────────────────────┘  └──────────────────────┘  └──────────────────────┘               │  │  │
│  │  │                                                                                            │  │  │
│  │  │ [EmptyState: Rendered when 0 results match search/filter criteria]                         │  │  │
│  │  └────────────────────────────────────────────────────────────────────────────────────────────┘  │  │
│  ├──────────────────────────────────────────────────────────────────────────────────────────────────┤  │
│  │  3. FloatingBatchBar (`absolute bottom-4 left-1/2 -translate-x-1/2`, visible when count > 0)    │  │
│  │  ┌────────────────────────────────────────────────────────────────────────────────────────────┐  │  │
│  │  │ [N Selected] │ [Select All / Deselect] │ [Batch Auto-Match] │ [Batch Restore] │ [Workbench]│  │  │
│  │  └────────────────────────────────────────────────────────────────────────────────────────────┘  │  │
│  └──────────────────────────────────────────────────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## Detailed Technical Investigation

### 1. High-Performance AppCard Component & 80px Squircle Geometry

#### Visual Specifications
- **Dimensions:** 
  - **Grid Mode:** Fixed/fluid card (`min-w-[210px]`, `min-h-[220px]`, `p-4`, `rounded-2xl`). Centered vertical layout with 80px squircle preview, title, subtitle, status pills, and floating hover overlay.
  - **List Mode:** Horizontal strip (`w-full`, `h-[72px]`, `px-4 py-2.5`, `rounded-xl`). Left-to-right alignment: selection checkbox $\rightarrow$ 48px squircle preview $\rightarrow$ Name & Bundle ID $\rightarrow$ Status Pills $\rightarrow$ Hover Action Strip.
- **Squircle Icon Container:** 
  - 80px × 80px (`w-20 h-20`) container in Grid mode; 48px × 48px (`w-12 h-12`) in List mode.
  - Rendered with continuous superellipse curvature styling matching Apple macOS icons (`border-radius: 22.5%` or continuous SVG mask) and Doppelrand inset sheen (`box-shadow: inset 0 1px 1px 0 rgba(255,255,255,0.15)`).
  - Background: `rgba(255, 255, 255, 0.04)` on OLED obsidian dark mode.
- **High-DPI Icon Rasterization:**
  - Ingests native icon PNG via `getAppIconUrl(app.path)` connecting to `/api/icon?path=...`.
  - Icon image uses `object-contain w-full h-full drop-shadow-[0_4px_12px_rgba(0,0,0,0.35)]`.
  - Implements image error fallback to a clean macOS application folder icon placeholder.

#### Status Pills Matrix
| Pill Type | Condition | Visual Styling (Dark / Light) | Icon / Label |
|---|---|---|---|
| **Custom** | `app.has_custom_icon === true` | `bg-emerald-500/15 text-emerald-400 border-emerald-500/25` / `bg-emerald-100 text-emerald-700` | `check_circle` "Custom" |
| **Native** | `app.has_custom_icon === false` | `bg-zinc-800/80 text-zinc-400 border-white/10` / `bg-zinc-200 text-zinc-600` | `inventory_2` "Native" |
| **Running** | `app.is_running === true` | `bg-emerald-400/20 text-emerald-300 ring-1 ring-emerald-500/40` with 6px pulsing dot | `fiber_manual_record` "Running" |
| **System** | `app.path.startsWith('/System/')` or `app.category === 'System'` | `bg-sky-500/15 text-sky-400 border-sky-500/25` / `bg-sky-100 text-sky-700` | `shield` "System" |

#### Hover Quick-Action Menu (`EXPL-03`)
On card hover (`group-hover:opacity-100 group-hover:scale-100`), an action surface appears:
1. **"Edit in Studio" (`palette`):** Selects app, transitions `$activeView` to `'studio'`, and loads app metadata into companion inspector.
2. **"Cloud Search" (`travel_explore`):** Sets app as target, pre-populates search query with `app.name`, and transitions `$activeView` to `'gallery'`.
3. **"Restore Factory" (`undo`):** Reverts custom icon to native factory icon via `restoreIconApi(app.path, true)`. Disabled/hidden when `app.has_custom_icon === false`.
4. **"Reveal in Finder" (`folder_open`):** Triggers `window.electronAPI.showItemInFolder(app.path)` to open Finder with the `.app` bundle highlighted.

---

### 2. Dual-Mode Grid & List Layout Architecture (`EXPL-01`)

The view supports seamless toggling between **Grid** and **List** layout modes without reloading the data model or losing the user's scroll position.

```typescript
export type ExplorerLayoutMode = 'grid' | 'list';
```

- **Layout Persistence:** Layout mode preference is stored in `uiStore.ts` or local storage (`launchpad_explorer_layout`) so the view restores the user's preferred layout on launch.
- **CSS Grid Specifications:**
  ```css
  /* Grid Mode */
  .explorer-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
    gap: 16px;
    padding: 16px;
  }

  /* List Mode */
  .explorer-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 16px;
  }
  ```
- **Performance Containment:** Every rendered card enforces `contain: paint layout` to isolate repaint boundaries, ensuring sustained 60fps / 120fps scrolling even with 500+ items.

---

### 3. Sub-5ms Fuse.js Fuzzy Search & Debounce Engine (`EXPL-02`)

#### Fuse.js Configuration
To achieve sub-5ms search execution across 500+ installed applications with zero perceptible typing delay, the search engine indexes three weighted fields:

```typescript
// src/renderer/src/services/fuzzySearch.ts
import Fuse, { type IFuseOptions } from 'fuse.js';
import type { MacApp } from '@/types/app';

const FUSE_OPTIONS: IFuseOptions<MacApp> = {
  keys: [
    { name: 'name', weight: 0.60 },
    { name: 'bundle_id', weight: 0.25 },
    { name: 'path', weight: 0.15 },
  ],
  threshold: 0.35,          // Typo tolerance (0.0 = exact match, 1.0 = match anything)
  distance: 100,            // Proximity of matching characters
  minMatchCharLength: 1,
  ignoreLocation: true,     // Search anywhere within string
  shouldSort: true,
};
```

#### Debounce Strategy
- Search keystroke events in the input field are debounced by **150ms** before mutating `$appSearch`.
- Typing feels immediate because the `<input>` DOM value is updated synchronously on each keystroke, while the Fuse.js search query and subsequent DOM filter execute after the 150ms quiet window.
- Immediate clearing: Clicking the "Clear" ($ \times $) button resets `$appSearch` synchronously with 0ms delay.

---

### 4. Comprehensive Category Filter Chips (`EXPL-02`)

The top toolbar houses 5 distinct category filter chips:
1. **`All` (`all`):** Shows all scanned applications (default).
2. **`Custom Icons` (`custom`):** Filters for applications with `has_custom_icon === true`.
3. **`Default Icons` (`native`):** Filters for applications with `has_custom_icon === false`.
4. **`Running` (`running`):** Filters for applications active in macOS process table (`is_running === true`).
5. **`System Apps` (`system`):** Filters for `/System/Applications` or applications with `category === 'System'`.

#### Reactive Filter Pipeline in `appStore.ts`
```typescript
export const $filteredApps = computed(
  [$apps, $appFilter, $appSearch],
  (apps, filter, search) => {
    // 1. First apply search query via Fuse.js
    let result = apps;
    const query = search.trim();
    if (query) {
      result = fuzzySearchEngine.search(query);
    }

    // 2. Apply category filter
    return result.filter((app) => {
      switch (filter) {
        case 'custom':
          return app.has_custom_icon;
        case 'native':
          return !app.has_custom_icon;
        case 'running':
          return Boolean(app.is_running);
        case 'system':
          return app.path.startsWith('/System/') || app.category?.toLowerCase() === 'system';
        case 'all':
        default:
          return true;
      }
    });
  }
);
```

#### Global `⌘K` Shortcut
- Pressing `⌘K` (or `Ctrl+K` on non-Mac) anywhere in the application:
  1. Switches active view to `'explorer'` if not currently active.
  2. Focuses `#app-search-input`.
  3. Selects all existing text for instant replacement.

---

### 5. Multi-Selection Model & Shift+Click Range Selection (`D-04`)

#### Selection Rules & Gestures
1. **Single Selection (Click):** Clicking a card selects it as the active target (clearing previous multi-selections unless modifier keys are pressed).
2. **Toggle Selection (⌘+Click / Ctrl+Click or Checkbox Click):** Toggles the clicked application into/out of `$selectedAppPaths` without clearing other selections. Updates `lastAnchorIndex`.
3. **Continuous Range Selection (Shift+Click):** 
   - Identifies index of clicked item and `lastAnchorIndex` in the current `$filteredApps` array.
   - Adds all applications in the range `[min(anchor, current), max(anchor, current)]` to `$selectedAppPaths`.
4. **Select All (`⌘A`):** Selects all applications in the current `$filteredApps` view.
5. **Deselect All (`Escape`):** Clears `$selectedAppPaths` completely.

#### Keyboard Navigation Support (`EXPL-01`)
- **Arrow Keys (`ArrowUp`, `ArrowDown`, `ArrowLeft`, `ArrowRight`):** Moves visual focus ring between cards based on grid geometry (computed via columns count) or list index.
- **`Space`:** Toggles selection of focused card.
- **`Enter`:** Opens the focused application in Canvas Studio.

---

### 6. Floating Glass Batch Action Bar (`D-04`)

When `$selectedCount > 0`, a bottom-anchored floating glass bar slides up from the bottom of the viewport:

```
┌────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│  [ 12 Apps Selected ]   │   [✓ Select All]   [✕ Deselect]   │   [⚡ Auto-Match]   [↺ Restore]   [Workbench ➔] │
└────────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

#### Bar Specifications
- **Positioning:** `absolute bottom-6 left-1/2 -translate-x-1/2 z-30`.
- **Glass Styling:** Liquid Dark Glass with Doppelrand double-bezel:
  - `bg-surface/85 backdrop-blur-[40px] border border-glass-border shadow-glass rounded-2xl px-5 py-3`
  - Inset specular sheen: `box-shadow: inset 0 1px 1px 0 rgba(255, 255, 255, 0.18), 0 20px 40px rgba(0,0,0,0.6)`
- **Slide-in Animation:** 
  - Active: `transform: translate(-50%, 0); opacity: 1; pointer-events: auto;`
  - Inactive: `transform: translate(-50%, 24px); opacity: 0; pointer-events: none;`
  - Transition: `all 0.3s cubic-bezier(0.16, 1, 0.3, 1)`
- **Integrated Actions:**
  1. **Selection Counter Badge:** Displays `"N Apps Selected"` with emerald badge.
  2. **Select All / Deselect Buttons:** Quick toggles for selection state.
  3. **Batch Auto-Match (`cloud_download`):** Triggers batch community .icns download from macosicons.com.
  4. **Batch Restore Factory (`undo`):** Restores factory icons across all selected apps with a single atomic Dock restart.
  5. **Open in Batch Workbench (`layers` / `arrow_forward`):** Switches `$activeView` to `'batch'` with selection pre-populated.

---

### 7. Sleek Glass Empty State (`D-06`)

When search and category filters result in 0 matching applications:
- **Visual Design:** Centered floating glass card with monochrome icon illustration (`search_off` / `apps`), clear typography, and action buttons.
- **Dynamic Feedback:** Explanatory text shows the query and active filter (e.g., *"No applications match 'Photoshop' under 'Custom Icons'"*).
- **1-Click Recovery Actions:**
  - **"Clear Filters":** Resets `$appSearch` to `""` and `$appFilter` to `'all'`.
  - **"Reload Applications":** Calls `loadApps()` to re-scan `/Applications` and refresh process table.

---

### 8. Native Preload IPC Integration: `showItemInFolder`

To support "Reveal in Finder", the IPC bridge contract must expose Electron's `shell.showItemInFolder(fullPath)`.

#### Channel & Preload Contract
- **IPC Channel:** `app:show-item-in-folder` in `src/shared/ipc-config.ts`.
- **Main Handler:** `ipcMain.handle(IPC_CHANNELS.APP_SHOW_ITEM_IN_FOLDER, (_e, path) => { shell.showItemInFolder(path); return true; })` in `src/main/ipc/system-handlers.ts`.
- **Preload API:** `showItemInFolder: (path: string) => Promise<boolean>` in `src/preload/index.ts`.

---

## Pitfalls & Mitigations for Phase 15

| Potential Pitfall | Risk / Consequence | Mitigation Strategy |
|---|---|---|
| **1. Multi-Card Backdrop Blur GPU Thrashing** | Applying `backdrop-filter: blur(...)` to 500 individual `AppCard` elements causes framerate drops to 15fps on 4K/5K Retina screens. | Strict rule: Cards use semi-transparent solid backgrounds (`rgba(24, 24, 27, 0.75)`) with Doppelrand double bezels (`--shadow-inset-sheen`) and `contain: paint layout`. Only fixed shell headers use `backdrop-filter`. |
| **2. Vanilla TS Memory Leaks on Filter Swapping** | Calling `innerHTML = ''` without destroying child card instances leaves zombie event listeners and store subscriptions in memory. | All components inherit from `BaseComponent` and register subscriptions in `this.unsubs[]`. Parent containers call `child.destroy()` before clearing DOM lists. |
| **3. Search Input Keystroke Freezing** | Running synchronous fuzzy search and DOM re-rendering on every keystroke blocks the UI thread for 100ms+. | Input value updates immediately in DOM, while store query dispatch is debounced by 150ms. Fuse.js search takes <5ms on indexed data. |
| **4. Shift+Click Range Inconsistency** | Shift+Click range indexing against the unfiltered master app list instead of the visible filtered list selects incorrect hidden apps. | Always compute range indices against the current `$filteredApps.get()` array rather than the master `$apps.get()` store. |
| **5. High-DPI Icon Memory Pressure** | Loading 500 icon PNGs simultaneously from localhost API causes memory spikes. | Cards use `loading="lazy"` on `<img>` elements, and browsers handle native viewport image loading. Preload cache handles duplicate URLs. |

---

## Concrete Code Patterns & Reference Implementations

### Pattern 1: Debounced Fuzzy Search with Multi-Field Weights
```typescript
// src/renderer/src/services/fuzzySearch.ts
import Fuse from 'fuse.js';
import type { MacApp } from '@/types/app';

export class FuzzySearchEngine {
  private fuse: Fuse<MacApp> | null = null;
  private appsList: MacApp[] = [];

  public indexApps(apps: MacApp[]): void {
    this.appsList = apps;
    this.fuse = new Fuse(apps, {
      keys: [
        { name: 'name', weight: 0.60 },
        { name: 'bundle_id', weight: 0.25 },
        { name: 'path', weight: 0.15 },
      ],
      threshold: 0.35,
      ignoreLocation: true,
      minMatchCharLength: 1,
    });
  }

  public search(query: string): MacApp[] {
    const trimmed = query.trim();
    if (!trimmed) {
      return this.appsList;
    }
    if (!this.fuse) {
      return this.appsList.filter(
        (a) =>
          a.name.toLowerCase().includes(trimmed.toLowerCase()) ||
          a.bundle_id.toLowerCase().includes(trimmed.toLowerCase()) ||
          a.path.toLowerCase().includes(trimmed.toLowerCase())
      );
    }
    return this.fuse.search(trimmed).map((res) => res.item);
  }
}

export const fuzzySearchEngine = new FuzzySearchEngine();
```

### Pattern 2: Shift+Click Range Selection Engine
```typescript
// Selection helper inside AppExplorerView
private lastAnchorIndex: number | null = null;

private handleCardClick(app: MacApp, index: number, event: MouseEvent): void {
  const currentSet = new Set($selectedAppPaths.get());
  const visibleApps = $filteredApps.get();

  if (event.shiftKey && this.lastAnchorIndex !== null) {
    // Shift+Click: Select continuous range between anchor and clicked index
    const start = Math.min(this.lastAnchorIndex, index);
    const end = Math.max(this.lastAnchorIndex, index);

    for (let i = start; i <= end; i++) {
      if (visibleApps[i]) {
        currentSet.add(visibleApps[i].path);
      }
    }
  } else if (event.metaKey || event.ctrlKey) {
    // ⌘+Click: Toggle individual selection
    if (currentSet.has(app.path)) {
      currentSet.delete(app.path);
    } else {
      currentSet.add(app.path);
    }
    this.lastAnchorIndex = index;
  } else {
    // Normal Click: Select single app or toggle
    if (currentSet.has(app.path) && currentSet.size === 1) {
      currentSet.clear();
      this.lastAnchorIndex = null;
    } else {
      currentSet.clear();
      currentSet.add(app.path);
      this.lastAnchorIndex = index;
    }
  }

  $selectedAppPaths.set(currentSet);
}
```

### Pattern 3: Compact 80px Squircle Card Component (`AppCard`)
```typescript
// Excerpt from src/renderer/src/components/Explorer/AppCard.ts
export class AppCard extends BaseComponent {
  private app: MacApp;
  private mode: ExplorerLayoutMode;
  private onClickHandler: (e: MouseEvent) => void;

  constructor(app: MacApp, mode: ExplorerLayoutMode = 'grid', onClick: (e: MouseEvent) => void) {
    super();
    this.app = app;
    this.mode = mode;
    this.onClickHandler = onClick;
  }

  public render(): HTMLElement {
    const isSelected = $selectedAppPaths.get().has(this.app.path);

    const card = document.createElement('div');
    card.className = this.mode === 'grid'
      ? `relative flex flex-col items-center p-4 rounded-2xl border transition-all duration-200 cursor-pointer group select-none ${
          isSelected
            ? 'bg-zinc-800/90 border-white/40 ring-1 ring-white/30 shadow-lg scale-[1.01]'
            : 'bg-zinc-900/75 hover:bg-zinc-800/80 border-white/10 hover:border-white/20 shadow-md'
        }`
      : `relative flex items-center gap-3.5 px-4 py-2.5 rounded-xl border transition-all duration-200 cursor-pointer group select-none ${
          isSelected
            ? 'bg-zinc-800/90 border-white/40 ring-1 ring-white/30 shadow-sm'
            : 'bg-zinc-900/75 hover:bg-zinc-800/80 border-white/10 hover:border-white/20 shadow-sm'
        }`;

    card.style.contain = 'paint layout';

    // 80px Squircle Icon Container (Grid Mode)
    const iconContainer = document.createElement('div');
    iconContainer.className = this.mode === 'grid'
      ? 'w-20 h-20 rounded-[22.5%] bg-white/5 border border-white/10 p-2 flex items-center justify-center relative overflow-hidden shadow-inset-sheen'
      : 'w-12 h-12 rounded-[22.5%] bg-white/5 border border-white/10 p-1 flex items-center justify-center relative overflow-hidden shrink-0';

    const img = document.createElement('img');
    img.src = getAppIconUrl(this.app.path);
    img.alt = this.app.name;
    img.className = 'w-full h-full object-contain drop-shadow-md';
    img.loading = 'lazy';
    iconContainer.appendChild(img);

    // Hover Quick-Actions Overlay (Grid Mode)
    const hoverOverlay = document.createElement('div');
    hoverOverlay.className =
      'absolute inset-0 bg-black/65 backdrop-blur-sm rounded-[22.5%] opacity-0 group-hover:opacity-100 transition-all duration-200 flex items-center justify-center gap-1.5 p-1 z-10';

    // 1. Edit in Studio
    const btnStudio = this.createActionButton('palette', 'Edit in Studio', () => {
      $selectedAppPaths.set(new Set([this.app.path]));
      setActiveView('studio');
    });

    // 2. Cloud Search
    const btnCloud = this.createActionButton('travel_explore', 'Search macOSIcons', () => {
      $selectedAppPaths.set(new Set([this.app.path]));
      setActiveView('gallery');
    });

    // 3. Restore Factory
    const btnRestore = this.createActionButton('undo', 'Restore Factory Icon', async () => {
      await this.handleRestore();
    });
    if (!this.app.has_custom_icon) btnRestore.classList.add('hidden');

    // 4. Reveal in Finder
    const btnFinder = this.createActionButton('folder_open', 'Reveal in Finder', () => {
      window.electronAPI?.showItemInFolder?.(this.app.path);
    });

    hoverOverlay.appendChild(btnStudio);
    hoverOverlay.appendChild(btnCloud);
    hoverOverlay.appendChild(btnRestore);
    hoverOverlay.appendChild(btnFinder);
    iconContainer.appendChild(hoverOverlay);

    // Assemble Card Layout...
    card.appendChild(iconContainer);
    card.addEventListener('click', (e) => this.onClickHandler(e));

    this.container = card;
    return card;
  }
}
```

---

## State Model Modifications & Types

### Type Additions in `src/renderer/src/types/app.ts`
```typescript
export type AppFilterType = 'all' | 'custom' | 'native' | 'running' | 'system';
export type ExplorerLayoutMode = 'grid' | 'list';
export type ExplorerSortOption = 'name-asc' | 'name-desc' | 'status' | 'custom-first';
```

### Store Extensions in `src/renderer/src/stores/appStore.ts`
- `$appFilter`: atom initialized to `'all'`.
- `$appSearch`: atom for search string.
- `$explorerLayout`: atom initialized to `'grid'`.
- `$explorerSort`: atom initialized to `'name-asc'`.
- `$filteredApps`: computed store applying Fuse.js search, category filtering, and sorting.

---

## Verification & Performance Benchmarking Plan

1. **Dataset Scaling Test:** Verify fluid 60fps / 120fps scrolling with 500+ installed macOS applications in both Grid and List modes using Chrome DevTools Performance monitor.
2. **Search Latency Benchmark:** Assert that Fuse.js fuzzy search query execution time is strictly $<5\text{ms}$ on a 500-app dataset.
3. **Memory Leak Audit:** Measure JavaScript heap size across 50 rapid filter transitions and search queries; confirm that heap size does not continuously drift upwards.
4. **IPC Finder Reveal Test:** Click "Reveal in Finder" on 5 distinct `.app` bundles across `/Applications` and `/System/Applications`; confirm macOS Finder opens and highlights each application bundle correctly.
5. **Selection State Integrity:** Verify Shift+Click range selection across both Grid and List modes selects only visible filtered applications.

---

*Research document for: Launchpad Icon Studio Milestone v4.0 (Phase 15)*  
*Prepared: 2026-08-20*
