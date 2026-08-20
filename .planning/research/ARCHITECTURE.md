# Architecture Research

**Domain:** macOS Sequoia Desktop Application / Electron + Vanilla TypeScript + Nanostores + Python Cocoa Sidecar  
**Researched:** 2026-08-20  
**Confidence:** HIGH  

---

## Standard Architecture

### System Overview

Milestone v5.0 refactors Launchpad Icon Studio from a multi-purpose creation canvas and AI synthesizer into a **streamlined, ultra-fast macOS application icon manager, batch injector, and Launchpad maintenance suite**.

All generative AI subsystems (`core/agy_engine.py`, `/api/generate-ai`, AI drawer/modal components) and manual Canvas Studio tools (squircle editor, Lucide vector picker, gradient editor, canvas ICNS downsampler) are cleanly removed. The remaining system operates across three tightly integrated layers:
1. **Electron Host & Native Shell Layer**: Handles frameless macOS Sequoia window geometry, native file dialogs, Finder drag-and-drop, and child process lifecycle management.
2. **Presentation & State Layer (Vanilla TS + Tailwind v4 + Nanostores)**: High-performance, zero-framework UI with native macOS momentum scrolling, high-contrast monochrome design tokens, and atomic store reactivity.
3. **Native macOS Cocoa Sidecar (`mac_icon_studio.py` + Swift Mach-O)**: Manages `NSWorkspace` icon injection, multi-resolution `.icns` priority downloads from macosicons.com, and SQLite Launchpad database repairs.

```
┌────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                       macOS HOST & ELECTRON RUNTIME                                    │
│  src/main/ (Node.js Main Process)  ◄── IPC Bridge (contextBridge) ──►  src/preload/ (Preload API)      │
│  - Sidecar Process Supervisor (Python daemon lifecycle)                                                │
│  - Native Dialogs, Finder Item Reveal, Drag-and-Drop Ingestion                                         │
└───────────────────────────────────────────────────┬────────────────────────────────────────────────────┘
                                                    │
                                                    ▼
┌────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                   PRESENTATION LAYER (ELECTRON RENDERER)                               │
│  src/renderer/                                                                                         │
│  ┌──────────────────────────────────────────────────────────────────────────────────────────────────┐  │
│  │                        macOS Sequoia Window Shell (`components/Shell/`)                          │  │
│  │  - Frameless HiddenInset Titlebar (84px Traffic Light Clearance + Window Drag Region)            │  │
│  │  - Universal HeaderBar (View Breadcrumbs, Search Trigger, Refresh Dock, Inspector Toggle)        │  │
│  └──────────────────────────────────────────────────────────────────────────────────────────────────┘  │
│  ┌─────────────────────────┬──────────────────────────────────────────┬─────────────────────────────┐  │
│  │   Collapsible Sidebar   │       Streamlined Viewport Router        │     Companion Inspector     │  │
│  │  (`components/Sidebar`) │         (`components/Views/`)            │   (`components/Inspector`) │  │
│  │  ┌───────────────────┐  │  ┌────────────────────────────────────┐  │  ┌────────────────────────┐ │  │
│  │  │ Library           │  │  │ 1. AppExplorerView                 │  │  │ AppMetaInspector       │ │  │
│  │  │ - All Apps (⌘1)   │  │  │    (Grid/List, Filter, Search,     │  │  │ - App Identity & Path  │ │  │
│  │  │ - Custom Icons    │  │  │     FloatingBatchBar)              │  │  │ - Custom / Native Pill │ │  │
│  │  │ - Running Apps    │  │  ├────────────────────────────────────┤  │  │ - Quick macOSIcons Link│ │  │
│  │  ├───────────────────┤  │  │ 2. BatchWorkbenchView (⌘2)         │  │  │ - Restore Factory Icon │ │  │
│  │  │ Workbench         │  │  │    (Target vs Candidate Table,     │  │  ├────────────────────────┤ │  │
│  │  │ - Batch Apply (⌘2)│  │  │     Community Auto-Match, Inject)  │  │  │ IconTierPreview        │ │  │
│  │  │ - Cloud (⌘3)      │  │  ├────────────────────────────────────┤  │  │ - 512 / 128 / 64 / 32px│ │  │
│  │  ├───────────────────┤  │  │ 3. CloudGalleryView (⌘3)           │  │  │   Multi-Resolution DPI │ │  │
│  │  │ System Tools      │  │  │    (10,000+ macosicons.com Grid,   │  │  └────────────────────────┘ │  │
│  │  │ - Doctor Modal    │  │  │     Fuzzy Search, 1-Click Inject)  │  │                             │  │
│  │  └───────────────────┘  │  └────────────────────────────────────┘  │  [ Collapse Inspector ]     │  │
│  │  [ Collapse Sidebar ]   │                                          │                             │  │
│  └─────────────────────────┴──────────────────────────────────────────┴─────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────────────────────────────────────────────────┐  │
│  │                         Modals & Portals (`components/Modals/`, `Feedback/`)                     │  │
│  │  - Launchpad Doctor Modal (`DoctorModal`)   - Multi-Res Icon Preview Modal (`IconPreviewModal`)  │  │
│  │  - API Playground Drawer (`ApiPlaygroundDrawer`) - Fluid Toast Notification System (`ToastSystem`)│  │
│  └──────────────────────────────────────────────────────────────────────────────────────────────────┘  │
├────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│                                    REACTIVE STATE & STORE LAYER (Nanostores)                           │
│  src/renderer/src/stores/                                                                              │
│  ┌─────────────────────────┬──────────────────────────┬────────────────────────┬─────────────────────┐ │
│  │       `uiStore.ts`      │       `appStore.ts`      │      `themeStore.ts`   │    `toastStore.ts`  │ │
│  │ - $activeView           │ - $apps ($filteredApps)  │ - $themeMode           │ - $toasts           │ │
│  │   ('explorer'|'batch'|  │ - $selectedAppPaths      │ - $resolvedTheme       │ - showToast()       │ │
│  │    'gallery')           │ - $appFilter / $appSearch│ - initThemeListener()  │ - removeToast()     │ │
│  │ - $isSidebarCollapsed   │ - $explorerLayout        │                        │                     │ │
│  │ - $isInspectorCollapsed │ - $batchProgress         │                        │                     │ │
│  │ - $activeModal          │ - loadApps() / select*   │                        │                     │ │
│  └─────────────────────────┴──────────────────────────┴────────────────────────┴─────────────────────┘ │
├────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│                                       BACKEND PYTHON COCOA SIDECAR                                     │
│  mac_icon_studio.py (Threaded HTTP Server on Ephemeral Port)                                           │
│  ┌─────────────────────────┬──────────────────────────┬────────────────────────┬─────────────────────┐ │
│  │    Application Core     │   Cocoa Bridge Helper    │    macOSIcons Client   │   Launchpad SQLite  │ │
│  │  - GET /api/apps        │  - POST /api/inject      │  - GET /api/macosicons/│  - POST /api/clean- │ │
│  │  - GET /api/icon        │  - POST /api/restore     │    search              │    launchpad        │ │
│  │  - GET /api/health      │  - POST /api/refresh-dock│  - POST /api/autofetch │  - SQLite orphaned  │ │
│  │  - POST /api/shutdown   │  - Swift Mach-O Helper   │  - .icns Multi-DPI fetch│   record cleanup   │ │
│  └─────────────────────────┴──────────────────────────┴────────────────────────┴─────────────────────┘ │
└────────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

---

### Component Responsibilities

| Component | Responsibility | Implementation |
|-----------|----------------|----------------|
| **`MacShell`** | Mounts 3-pane responsive grid, ambient lighting backdrop, and modal containers. | Pure Vanilla TS OOP component registered to `#app`. |
| **`NavSidebar`** | 3-section navigation (Library, Workbench, System) with badge counters and collapse state. | Nanostores subscription to `$activeView`, `$isSidebarCollapsed`, `$apps`. |
| **`MainViewportRouter`** | Switches active view between Explorer, Batch, and Cloud Gallery. | Cached DOM nodes toggled via CSS classes (`opacity-100` / `hidden`). |
| **`AppExplorerView`** | Filterable app catalog, search debouncer, layout toggles (Grid/List), and batch triggers. | Responsive grid rendering `AppCard` instances with virtualized selection. |
| **`AppCard`** | Displays 80px squircle app icon, name, category, status pills, and hover quick-actions. | Streamlined 2-3 action overlay (Cloud Search, Restore, Reveal in Finder). |
| **`FloatingBatchBar`** | Slides up when $\ge 1$ apps selected to perform bulk Auto-Match or Restore. | Bottom-anchored floating glass capsule. |
| **`BatchWorkbenchView`** | Multi-app comparison table with candidate swapping, skip toggling, and bulk injection. | Side-by-side Target vs Candidate layout with parallel fetching. |
| **`CloudGalleryView`** | Search 10,000+ community icons from macosicons.com with LRU thumbnail caching. | Grid layout with category chips and 1-Click injection. |
| **`DoctorModal`** | Diagnostic scorecard scanning Launchpad SQLite database and repairing anomalies. | Fullscreen accessible modal dialog. |
| **`RightInspector`** | Contextual metadata inspector and multi-resolution icon preview for selected app. | Collapsible right sidebar reacting to `$selectedAppPaths`. |

---

## Recommended Project Structure

```
launchpad-ico/
├── .planning/                     # GSD milestone specs, plans, and research
│   └── research/
│       └── ARCHITECTURE.md        # System architecture specification
├── core/                          # Python backend Cocoa core modules
│   ├── __init__.py
│   ├── api_client.py              # macosicons.com REST API client & cache
│   ├── bridge.py                  # PyObjC NSWorkspace icon bridge
│   ├── config.py                  # Port, directory, and SSL configuration
│   ├── mac_utils.py               # App scanning, cache flushing, SQLite DB cleanup
│   ├── menu_bar.py                # Optional rumps/AppKit menubar status item
│   ├── watchdog.py                # Process healthcheck & parent PID watchdog
│   └── swift/
│       └── launchpad_helper.swift # Native Swift Mach-O icon injector
├── mac_icon_studio.py             # Sidecar HTTP server daemon (port negotiated)
├── launchpad_ico.spec             # PyInstaller standalone sidecar spec
├── src/
│   ├── main/                      # Electron Main Process (Node.js)
│   │   ├── index.ts               # App startup, window instantiation, IPC setup
│   │   ├── menu.ts                # Native macOS application menu
│   │   ├── ipc/                   # Typed IPC handlers (dialogs, system)
│   │   │   ├── dialog-handlers.ts
│   │   │   └── system-handlers.ts
│   │   ├── services/              # Sidecar supervisor and port negotiation
│   │   │   ├── binary-service.ts
│   │   │   ├── port-service.ts
│   │   │   └── sidecar-service.ts
│   │   └── windows/
│   │       └── main-window.ts     # BrowserWindow setup with traffic light clearance
│   ├── preload/                   # Electron Preload Scripts
│   │   └── index.ts               # contextBridge exposure of native APIs
│   └── renderer/                  # Electron Renderer Process (Vanilla TS + Tailwind v4)
│       ├── index.html             # Single-page shell with squircle SVG defs
│       └── src/
│           ├── api/               # REST API Client & Service endpoints
│           │   ├── appsApi.ts     # Apps listing & icon extraction
│           │   ├── client.ts      # Fetch wrapper with bearer auth & port discovery
│           │   ├── injectApi.ts   # Icon injection, restore, and dock refresh
│           │   ├── macosiconsApi.ts # Cloud gallery search & catalog fallback
│           │   └── systemApi.ts   # Launchpad SQLite cleanup & server shutdown
│           ├── components/
│           │   ├── Common/        # BaseComponent lifecycle class
│           │   │   └── BaseComponent.ts
│           │   ├── Explorer/      # App Explorer grid & cards
│           │   │   ├── AppCard.ts
│           │   │   ├── AppGrid.ts
│           │   │   └── FloatingBatchBar.ts
│           │   ├── Feedback/      # Toast notification system
│           │   │   └── ToastSystem.ts
│           │   ├── Gallery/       # macosicons.com gallery browser
│           │   │   └── MacosiconsGallery.ts
│           │   ├── Inspector/     # Contextual Right Inspector
│           │   │   ├── AppMetaInspector.ts
│           │   │   └── RightInspector.ts
│           │   ├── Modals/        # Accessible modal dialogs
│           │   │   ├── DoctorModal.ts
│           │   │   └── IconPreviewModal.ts
│           │   ├── Playground/    # Interactive REST API playground
│           │   │   └── ApiPlaygroundDrawer.ts
│           │   ├── Shell/         # Window layout shell & routing
│           │   │   ├── AmbientBackdrop.ts
│           │   │   ├── AppContainer.ts
│           │   │   ├── HeaderBar.ts
│           │   │   ├── MacShell.ts
│           │   │   └── MainViewportRouter.ts
│           │   ├── Sidebar/       # Navigation sidebar
│           │   │   └── NavSidebar.ts
│           │   └── Views/         # Top-level view controllers
│           │       ├── AppExplorerView.ts
│           │       ├── BatchWorkbenchView.ts
│           │       └── CloudGalleryView.ts
│           ├── main.ts            # Renderer bootstrap entry point
│           ├── services/          # Pure client services
│           │   ├── batchService.ts
│           │   ├── doctorService.ts
│           │   ├── fuzzySearch.ts
│           │   ├── healthMonitor.ts
│           │   ├── injectionService.ts
│           │   ├── lruCacheService.ts
│           │   └── motionEngine.ts # Native smooth scroll & reduced-motion service
│           ├── stores/            # Nanostores micro-reactive state
│           │   ├── appStore.ts
│           │   ├── themeStore.ts
│           │   ├── toastStore.ts
│           │   └── uiStore.ts
│           ├── styles/            # Tailwind CSS v4 & design tokens
│           │   ├── animations.css
│           │   ├── theme.css
│           │   └── tokens.css
│           ├── types/             # TypeScript domain definitions
│           │   ├── api.ts
│           │   └── app.ts
│           └── utils/             # Drag guard, debounce, magnetic physics
│               ├── dragGuard.ts
│               ├── magnetic.ts
│               └── scrollObserver.ts
└── tests/                         # Full Pytest and Vitest test suites
    ├── unit/                      # Vitest UI & service unit tests
    │   ├── appCard.test.ts
    │   ├── appExplorerView.test.ts
    │   ├── appStore.test.ts
    │   ├── batchService.test.ts
    │   ├── batchWorkbenchView.test.ts
    │   ├── doctorModal.test.ts
    │   ├── headerBar.test.ts
    │   ├── injectionService.test.ts
    │   ├── macShell.test.ts
    │   ├── macosiconsGallery.test.ts
    │   ├── motionEngine.test.ts
    │   ├── navSidebar.test.ts
    │   ├── rightInspector.test.ts
    │   ├── themeStore.test.ts
    │   ├── toastStore.test.ts
    │   └── uiStore.test.ts
    ├── test_api_client.py
    ├── test_bridge.py
    ├── test_cli.py
    ├── test_config.py
    ├── test_launchpad_db.py
    ├── test_mac_utils.py
    ├── test_macosicons_integration.py
    └── test_studio_server.py
```

### Complete File Deletion & Purge Inventory

To complete Milestone v5.0, the following dead files and obsolete components MUST be deleted:

#### 1. Backend AI & Studio Files to Delete
- `core/agy_engine.py` (AI icon prompt formatting and generation engine)
- `tests/test_agy_engine.py` (Pytest AI engine test suite)
- `generate_lucide_dataset.py` (Lucide icons dataset generator)
- `tests/test_lucide_icons.py` (Lucide catalog tests)
- `assets/lucide-icons.json` & `src/renderer/public/lucide-icons.json` (Obsolete glyph dataset)

#### 2. Frontend AI & Canvas Studio Files to Delete
- `src/renderer/src/components/AI/AgyGeneratorDrawer.ts`
- `src/renderer/src/components/Modals/AgyGeneratorModal.ts`
- `src/renderer/src/components/Studio/AngleDial.ts`
- `src/renderer/src/components/Studio/CanvasToolbar.ts`
- `src/renderer/src/components/Studio/GradientEditor.ts`
- `src/renderer/src/components/Studio/LucidePickerModal.ts`
- `src/renderer/src/components/Studio/SquircleCanvas.ts`
- `src/renderer/src/components/Studio/StudioWorkspace.ts`
- `src/renderer/src/components/Views/CanvasStudioView.ts`
- `src/renderer/src/components/Dock/DockSimulator.ts` (Mirror of squircle canvas)
- `src/renderer/src/api/aiApi.ts`
- `src/renderer/src/stores/aiStore.ts`
- `src/renderer/src/stores/canvasStore.ts`
- `src/renderer/src/services/exportService.ts`
- `src/renderer/src/types/canvas.ts`
- `src/renderer/src/utils/squircleMath.ts`

#### 3. Test Suites to Delete
- `tests/unit/agyGeneratorModal.test.ts`
- `tests/unit/aiStore.test.ts`
- `tests/unit/angleDial.test.ts`
- `tests/unit/canvasStore.test.ts`
- `tests/unit/canvasToolbar.test.ts`
- `tests/unit/gradientEditor.test.ts`
- `tests/unit/lucidePickerModal.test.ts`
- `tests/unit/squircleCanvas.test.ts`
- `tests/unit/squircleMath.test.ts`
- `tests/unit/exportService.test.ts`

#### 4. Obsolete Alias / Duplicate Files to Remove
- `src/renderer/src/components/Navigation/` (Re-exports superseded by `Sidebar/` and `Shell/`)
- `src/renderer/src/components/Router/` (Re-exports superseded by `Shell/MainViewportRouter.ts`)
- `src/renderer/src/components/System/MaintenanceHub.ts` (Redundant with `DoctorModal.ts`)

---

## Architectural Patterns

### Pattern 1: Native macOS Momentum Scroll Engine (Fixing Scroll Traps)

**What:** Replaces global `Lenis` window-level wheel interception with scoped, native macOS momentum scrolling.  
**When to use:** In desktop Electron applications featuring multi-pane viewports (`overflow: hidden` on root window with independent `overflow-y: auto` sub-panes).  
**Trade-offs:** Gives up simulated smooth momentum scrolling on the main window (which was non-scrollable anyway) in exchange for 100% reliable, zero-latency trackpad inertia and mouse wheel scrolling on all viewports, modals, and drawers.

**Root Cause Diagnosis:**
Lenis was initialized globally on `window`:
```typescript
// Obsolete: Attaches non-passive 'wheel' listener to window
this.lenis = new Lenis({ smoothWheel: true });
```
Because the Electron app root (`html, body, #app, #mac-shell-root`) is fixed at `100vh` with `overflow: hidden`, `window` has 0 scrollable distance. Lenis captured all `wheel` events, called `event.preventDefault()`, and tried to scroll `window`. Inner containers (`#app-explorer-viewport`, `#gallery-results-grid`, `#doctor-modal-card`) never received the default wheel events, freezing the UI.

**Recommended Solution:**
1. Decommission global `Lenis` instance from `MotionEngine`.
2. Standardize all scrollable panes with macOS-native CSS scroll properties:
   - `overflow-y: auto`
   - `overscroll-behavior-y: contain` (prevents scroll chaining)
   - `-webkit-overflow-scrolling: touch`
3. Provide programmatic smooth scrolling via standard element APIs (`element.scrollTo({ behavior: 'smooth' })`).

```typescript
// src/renderer/src/services/motionEngine.ts
export class MotionEngine {
  private static instance: MotionEngine | null = null;

  public static getInstance(): MotionEngine {
    if (!MotionEngine.instance) {
      MotionEngine.instance = new MotionEngine();
    }
    return MotionEngine.instance;
  }

  public isReducedMotion(): boolean {
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  }

  public init(): void {
    // Native macOS scrolling is handled directly by WebKit/Blink layout engine.
    // Ensure document root prevents accidental window rubberbanding.
    if (typeof document !== 'undefined' && document.documentElement) {
      document.documentElement.style.overscrollBehavior = 'none';
    }
  }

  public scrollTo(target: string | HTMLElement, options?: { offset?: number; behavior?: ScrollBehavior }): void {
    const el = typeof target === 'string' ? document.querySelector(target) : target;
    if (!el) return;
    const behavior = this.isReducedMotion() ? 'auto' : (options?.behavior ?? 'smooth');
    el.scrollIntoView({ behavior, block: 'start' });
  }

  public destroy(): void {}
}
```

---

### Pattern 2: Streamlined Card Quick-Actions & Floating Contextual Menus

**What:** Redesigns `AppCard` hover quick-actions to prevent action clipping inside 80px squircle thumbnails and eliminates CSS containment traps.  
**When to use:** On grid cards with interactive hover actions, badges, or contextual dropdowns.  
**Trade-offs:** Moves secondary actions to clean, unambiguous buttons while reserving the squircle thumbnail exclusively for icon presentation.

**Root Cause Diagnosis:**
1. In `AppCard.ts` (grid mode), the squircle container was fixed at `w-20 h-20` (80px × 80px) with `rounded-[22.5%]` and `overflow-hidden`.
2. 4 buttons of 28px width + 6px gaps = ~130px width. In an 80px container, they wrapped into 2 rows, where the corner buttons were clipped by the 22.5% squircle corner radius.
3. Cards and viewports used `style="contain: paint layout;"`. `contain: paint` clips any element (tooltips, popovers, badges) extending beyond card boundaries.

**Recommended Solution:**
1. Streamline quick actions to 3 essential actions:
   - **macOSIcons Cloud Search** (`travel_explore`): Opens Cloud Gallery pre-queried with app name.
   - **Restore Factory Icon** (`undo`): Reverts to system original (visible only when `has_custom_icon` is true).
   - **Reveal in Finder** (`folder_open`): Calls native IPC `showItemInFolder`.
2. Format action buttons in an 80px-compatible horizontal pill or right-aligned top card capsule:
   - 3 buttons at `w-6 h-6` (24px) + 4px gap = 80px total width, perfectly fitting inside the 80px squircle without wrapping.
3. Remove `contain: paint` from containers hosting floating tooltips or use a fixed-position portal.

```typescript
// src/renderer/src/components/Explorer/AppCard.ts (Streamlined Hover Overlay)
private renderHoverOverlay(iconContainer: HTMLElement): void {
  const hoverOverlay = document.createElement('div');
  hoverOverlay.className =
    'absolute inset-0 bg-black/75 backdrop-blur-md rounded-[22.5%] opacity-0 group-hover:opacity-100 transition-all duration-200 flex items-center justify-center gap-1 p-1 z-10';

  // 1. Search macOSIcons Cloud
  const btnCloud = this.createActionButton('travel_explore', 'Search macOSIcons (⌘3)', (e) => {
    e.stopPropagation();
    $selectedAppPaths.set(new Set([this.app.path]));
    setActiveView('gallery');
  });

  // 2. Restore Original (only visible if custom icon is present)
  const btnRestore = this.createActionButton('undo', 'Restore Factory Icon', (e) => {
    e.stopPropagation();
    this.handleRestore();
  });
  if (!this.app.has_custom_icon) {
    btnRestore.classList.add('hidden');
  }

  // 3. Reveal in Finder
  const btnFinder = this.createActionButton('folder_open', 'Reveal in Finder', (e) => {
    e.stopPropagation();
    window.electronAPI?.showItemInFolder?.(this.app.path);
  });

  hoverOverlay.appendChild(btnCloud);
  hoverOverlay.appendChild(btnRestore);
  hoverOverlay.appendChild(btnFinder);
  iconContainer.appendChild(hoverOverlay);
}
```

---

### Pattern 3: Atomic View Router with DOM Node Preservation

**What:** Virtual router that instantiates the 3 core views once during shell mounting and toggles visibility via CSS classes (`opacity-100` vs `hidden`).  
**When to use:** Desktop applications where maintaining scroll position, active input focus, and selection state across tab switches is critical.  
**Trade-offs:** Uses slightly more memory than tearing down views on switch, but eliminates view re-rendering latency, layout thrashing, and lost user state.

```typescript
// src/renderer/src/components/Shell/MainViewportRouter.ts
export class MainViewportRouter extends BaseComponent {
  private views: Map<StudioView, { instance: BaseComponent; element: HTMLElement }> = new Map();

  public render(): HTMLElement {
    const main = document.createElement('main');
    main.id = 'main-viewport-router';
    main.className = 'flex-1 flex flex-col min-w-0 min-h-0 h-full overflow-hidden relative select-none';

    // Instantiate only the 3 core view controllers
    const explorer = this.registerChild(new AppExplorerView());
    const batch = this.registerChild(new BatchWorkbenchView());
    const gallery = this.registerChild(new CloudGalleryView());

    this.views.set('explorer', { instance: explorer, element: explorer.render() });
    this.views.set('batch', { instance: batch, element: batch.render() });
    this.views.set('gallery', { instance: gallery, element: gallery.render() });

    for (const [, { element }] of this.views) {
      element.classList.add('hidden', 'w-full', 'h-full', 'transition-opacity', 'duration-150');
      main.appendChild(element);
    }

    this.container = main;
    this.switchView($activeView.get());

    this.subscribe($activeView, (view) => this.switchView(view));
    return main;
  }

  private switchView(target: StudioView): void {
    for (const [key, { element }] of this.views) {
      if (key === target) {
        element.classList.remove('hidden');
        element.classList.add('opacity-100');
        element.classList.remove('opacity-0');
      } else {
        element.classList.add('hidden', 'opacity-0');
        element.classList.remove('opacity-100');
      }
    }
  }
}
```

---

## Data Flow

### Request Flow

```
[User Action in Renderer]
    │  (e.g., Click "Auto-Match" or "Inject Icon")
    ▼
[View / Component] ──► [Service Layer (InjectionService / BatchService)]
                             │
                             ▼
                 [API Client (`/api/inject`)]
                             │  HTTP POST (Authorization: Bearer <STUDIO_AUTH_TOKEN>)
                             ▼
             [Python Daemon (`mac_icon_studio.py`)]
                             │
            ┌────────────────┴────────────────┐
            ▼                                 ▼
[Cocoa Bridge (`core/bridge.py`)]   [macosicons Client (`core/api_client.py`)]
  - Swift Mach-O Subprocess           - Multi-DPI .icns download
  - NSWorkspace setIcon               - Local disk cache (~/.mac_icon_cache)
            │                                 │
            └────────────────┬────────────────┘
                             ▼
               [macOS Launchpad & Dock Cache]
                 - killall Dock
                 - touch /Applications/Target.app
                             │
                             ▼
                     [HTTP 200 JSON]
                             │
                             ▼
         [Nanostores Update (`appStore` & `toastStore`)]
                             │
                             ▼
                [Renderer UI Live Refresh]
```

### State Management

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           Nanostores State Mesh                         │
├──────────────────────────┬──────────────────────────┬───────────────────┤
│       `uiStore.ts`       │       `appStore.ts`      │   `toastStore.ts` │
│  - $activeView           │  - $apps                 │  - $toasts        │
│  - $isSidebarCollapsed   │  - $filteredApps         │  - showToast()    │
│  - $isInspectorCollapsed │  - $selectedAppPaths     │                   │
│  - $activeModal          │  - $appFilter / $search  │                   │
│  - $backendPort          │  - $batchProgress        │                   │
└────────────┬─────────────┴────────────┬─────────────┴─────────┬─────────┘
             │                          │                       │
             ▼                          ▼                       ▼
┌──────────────────────────┐┌──────────────────────────┐┌─────────────────┐
│     `NavSidebar`         ││    `AppExplorerView`     ││   `ToastSystem` │
│ - Highlights active item ││ - Renders filtered grid  ││ - Displays non- │
│ - Collapses labels       ││ - Updates selection pills││   intrusive macOS│
│ - Badges app counts      ││ - Shows FloatingBatchBar ││   action toasts │
└──────────────────────────┘└──────────────────────────┘└─────────────────┘
```

---

## Scaling Considerations

| Scale | Architecture Adjustments |
|-------|--------------------------|
| **0–100 Apps** (Typical macOS setup) | Default in-memory filtering with 150ms debounced search. Zero virtualization needed; standard DOM rendering. |
| **100–500 Apps** (Power users / Developers) | DOM node recycling in `AppGrid`, lazy image loading via `loading="lazy"`, LRU icon thumbnail caching. |
| **10k+ Community Icons** (macosicons.com) | Server-side paginated queries, `LruCacheService` bounded to 50MB, fast fuzzy substring pre-filtering. |

### Scaling Priorities

1. **First Bottleneck:** Submitting 50+ icon injections simultaneously.  
   *Fix:* Handled by `BatchService` worker queue with concurrency limit of 3 parallel Cocoa subprocesses to prevent macOS `NSWorkspace` lockups.
2. **Second Bottleneck:** Rapid mouse scrolling over 1,000+ gallery cards.  
   *Fix:* Memory-bounded `LruCacheService` storing base64 thumbnail strings in RAM with automatic eviction.

---

## Anti-Patterns

### Anti-Pattern 1: Running Global Smooth Scroll Interceptors in Multi-Pane Desktop Apps
**What people do:** Installing `lenis` or `locomotive-scroll` on the global `window` object in an Electron or desktop app.  
**Why it's wrong:** Desktop apps use a fixed viewport (`height: 100vh; overflow: hidden`). Lenis attaches a non-passive `wheel` event listener to `window` and calls `e.preventDefault()`, which permanently breaks mouse wheel scrolling on all inner scrollable containers.  
**Do this instead:** Use native macOS momentum scrolling (`overflow-y: auto`, `-webkit-overflow-scrolling: touch`) on individual sub-panes.

### Anti-Pattern 2: Placing Hover Quick-Actions in Overflow-Hidden Thumbnails
**What people do:** Placing 4+ action buttons in an 80px squircle container with `rounded-[22.5%]` and `overflow: hidden`.  
**Why it's wrong:** The combined width of the buttons exceeds 80px, causing them to wrap into 2 rows where corner buttons get clipped by the rounded squircle boundary.  
**Do this instead:** Limit squircle hover overlays to $\le 3$ compact 24px buttons, or place floating contextual actions outside the thumbnail.

### Anti-Pattern 3: Combining `contain: paint` with Floating Popovers or Menus
**What people do:** Applying `contain: paint layout` to card containers that have child tooltips, popover menus, or dropdowns.  
**Why it's wrong:** `contain: paint` establishes a strict clipping boundary, cutting off any tooltip or popover that renders outside the card's bounding box.  
**Do this instead:** Attach floating popovers and tooltips to a dedicated portal at the body level (or remove `contain: paint` from interactive card elements).

---

## Integration Points

### External Services

| Service | Integration Pattern | Notes |
|---------|---------------------|-------|
| **macosicons.com API** | REST API client (`core/api_client.py`) with fallback to local JSON catalog | Downloads multi-DPI `.icns` directly. Caches locally in `~/.mac_icon_cache`. |

### Internal Boundaries

| Boundary | Communication | Notes |
|----------|---------------|-------|
| **Main Process ↔ Sidecar** | Process spawning via `child_process.spawn`, health polling over HTTP (`/api/health`), stdin EOF signal | Main process dynamically negotiates an ephemeral port and generates a 32-byte hex token. |
| **Renderer ↔ Sidecar** | HTTP REST requests via `fetch()` with `X-Studio-Token` authentication header | All system operations (apps scan, inject, restore, SQLite clean) execute over this authenticated loopback API. |
| **Renderer ↔ Main Process** | Electron `contextBridge` IPC (`electronAPI`) | Used exclusively for native macOS dialogs (`showOpenDialog`), Finder item reveal (`showItemInFolder`), and app quit. |

---

## Sources

- Apple Human Interface Guidelines: macOS App Architecture & Layouts
- Electron Process Architecture & Context Isolation Security Best Practices
- Tailwind CSS v4 CSS-First Architecture & Theme Tokens
- Nanostores Micro-State Architecture

---
*Architecture research for: Launchpad Icon Studio Milestone v5.0*  
*Researched: 2026-08-20*  
