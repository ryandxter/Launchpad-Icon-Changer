# Architecture Research

**Domain:** macOS Sequoia Desktop UI / Vanilla TypeScript + Tailwind CSS v4 + Nanostores Frontend Architecture  
**Researched:** 2026-08-20  
**Confidence:** HIGH  

---

## Standard Architecture

### System Overview

Milestone v4.0 overhauls Launchpad Icon Studio from a static 3-column workbench into an adaptive, native macOS Sequoia 3-pane desktop studio. The architecture achieves zero-runtime framework bloat through pure **Vanilla TypeScript (OOP Component Model)**, **Nanostores** for micro-reactive state synchronization, and **Tailwind CSS v4** with Liquid Dark Glassmorphism design tokens.

```
┌─────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                       macOS HOST & ELECTRON RUNTIME                                     │
│  src/main/ (Node.js Process)  ◄─── IPC Bridge (contextBridge) ───►  src/preload/ (Isolated Bridge)      │
└────────────────────────────────────────────────┬────────────────────────────────────────────────────────┘
                                                 │
                                                 ▼
┌─────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                  PRESENTATION LAYER: ELECTRON RENDERER                                  │
│  src/renderer/                                                                                          │
│  ┌───────────────────────────────────────────────────────────────────────────────────────────────────┐  │
│  │                        macOS Sequoia Window Shell (`src/renderer/components/Shell/`)              │  │
│  │  - Frameless HiddenInset Titlebar (84px Traffic Light Clearance + Window Drag Region)             │  │
│  │  - Universal App Header (View Title, Global Search Trigger, Backend Health, Theme & Dock Sync)    │  │
│  └───────────────────────────────────────────────────────────────────────────────────────────────────┘  │
│  ┌─────────────────────────┬───────────────────────────────────────────┬─────────────────────────────┐  │
│  │   Collapsible Sidebar   │        Primary Main Viewport Router       │    Companion Inspector      │  │
│  │  (`components/Sidebar`) │         (`components/Views/`)             │   (`components/Inspector`) │  │
│  │  ┌───────────────────┐  │  ┌─────────────────────────────────────┐  │  ┌────────────────────────┐ │  │
│  │  │ Library Navigator │  │  │ AppExplorerView (Grid/List + Multi) │  │  │ App Metadata Inspector │ │  │
│  │  │ - All Apps (48)   │  │  ├─────────────────────────────────────┤  │  ├────────────────────────┤ │  │
│  │  │ - Custom (12)     │  │  │ CanvasStudioView (1024px Squircle)  │  │  │ Live macOS Dock Sim    │ │  │
│  │  │ - Running (6)     │  │  ├─────────────────────────────────────┤  │  │ (Active Mirror + Phys) │ │  │
│  │  ├───────────────────┤  │  │ CloudGalleryView (macosicons 10k+)  │  │  ├────────────────────────┤ │  │
│  │  │ Studio & Tools    │  │  ├─────────────────────────────────────┤  │  │ AGY AI Quick Drawer    │ │  │
│  │  ├───────────────────┤  │  │ BatchWorkbenchView (Auto-Inject)    │  │  │ (Prompt + Style Chips) │ │  │
│  │  │ System Utilities  │  │  └─────────────────────────────────────┘  │  └────────────────────────┘ │  │
│  │  └───────────────────┘  │                                           │                             │  │
│  │  [ Collapse Toggle ]   │                                           │  [ Inspector Toggle ]       │  │
│  └─────────────────────────┴───────────────────────────────────────────┴─────────────────────────────┘  │
│  ┌───────────────────────────────────────────────────────────────────────────────────────────────────┐  │
│  │                 Fluid Island Modals & Toast Portals (`components/Feedback/`, `Modals/`)           │  │
│  │  - Lucide Vector Icon Picker Modal  - Launchpad DB Doctor  - API Playground  - Toast System       │  │
│  └───────────────────────────────────────────────────────────────────────────────────────────────────┘  │
├─────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│                                   REACTIVE STATE & STORE MESH (Nanostores)                              │
│  src/renderer/stores/                                                                                   │
│  ┌─────────────────────────┬──────────────────────────┬────────────────────────┬─────────────────────┐  │
│  │       `uiStore.ts`      │       `appStore.ts`      │     `canvasStore.ts`   │    `aiStore.ts`     │  │
│  │ - $activeView           │ - $apps ($filteredApps)  │ - $canvasState (Atoms) │ - $aiState          │  │
│  │ - $isSidebarCollapsed   │ - $selectedAppPaths      │ - updateCanvasState()  │ - setAIPrompt()     │  │
│  │ - $isInspectorCollapsed │ - $appFilter / $search   │ - resetCanvasState()   │ - generateAIIcon()  │  │
│  │ - $activeModal          │ - $batchProgress         │ - presets & stops      │ - setAIResult()     │  │
│  └─────────────────────────┴──────────────────────────┴────────────────────────┴─────────────────────┘  │
├─────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│                                  SERVICES, MATH ENGINES & ASSET PIPELINES                               │
│  src/renderer/services/ & utils/                                                                        │
│  ┌───────────────────────────┐  ┌────────────────────────────┐  ┌───────────────────────────────────┐   │
│  │   Squircle Math Engine    │  │     Export & Clipboard     │  │    MotionEngine (Lenis + RAF)     │   │
│  │ - Superellipse (n=4.5)    │  │ - Canvas to PNG (1024/512) │  │ - Physics Smooth Scroll           │   │
│  │ - Path2D Bezier Generator │  │ - ICNS Multi-DPI Packager  │  │ - Magnetic Hover & Card Stagger   │   │
│  │ - Specular Sheen Gradients│  │ - Native Clipboard Sync    │  │ - 60fps RequestAnimationFrame     │   │
│  └───────────────────────────┘  └────────────────────────────┘  └───────────────────────────────────┘   │
├─────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│                                   TRANSPORT & DAEMON SIDECAR LAYER                                      │
│  src/renderer/api/ ──► HTTP Loopback (127.0.0.1:<PORT>) ──► Python 3 Cocoa Sidecar Daemon (NSWorkspace)│
└─────────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

---

### Component Responsibilities

| Component / Layer | Responsibility | Typical Implementation |
|---|---|---|
| **`MacShell`** (`Shell/MacShell.ts`) | Orchestrates the top-level 3-pane responsive desktop grid, traffic light clearance, drag regions, and dynamic view swapping. | Container class mounting `NavSidebar`, `HeaderBar`, `MainViewportRouter`, and `RightInspector`. |
| **`HeaderBar`** (`Shell/HeaderBar.ts`) | Window title bar with frameless draggable zone, active view breadcrumbs, quick global search shortcut (`⌘K`), backend health status indicator, and theme switcher. | Frosted glass bar with `-webkit-app-region: drag` and interactive `.app-no-drag` controls. |
| **`NavSidebar`** (`Sidebar/NavSidebar.ts`) | macOS Sequoia collapsible navigation tree with categorized item groups (Library, Studio, Cloud, System), badge counters, and collapse animations. | Subscribes to `$activeView`, `$apps`, and `$isSidebarCollapsed`. Emits view transitions. |
| **`MainViewportRouter`** (`Shell/MainViewportRouter.ts`) | Virtual view container that seamlessly mounts, caches, and transitions active workspace views based on `$activeView`. | Manages view instances (`AppExplorerView`, `CanvasStudioView`, `CloudGalleryView`, `BatchWorkbenchView`) with lazy mounting and lifecycle cleanup. |
| **`AppExplorerView`** (`Views/AppExplorerView.ts`) | Comprehensive installed application gallery featuring search debouncing, category filter pills, multi-selection, and compact `AppCard` items. | Subscribes to `$filteredApps`, `$selectedAppPaths`, and `$batchProgress`. Dispatches batch actions. |
| **`CanvasStudioView`** (`Views/CanvasStudioView.ts`) | Hero 1024×1024 Retina squircle editor with live continuous superellipse canvas, visual gradient designer, Lucide vector glyph picker, and drop shadow controls. | Pairs `SquircleCanvas` (backing store 1024×1024) with `CanvasToolbar` controls panel. Subscribes to `$canvasState`. |
| **`CloudGalleryView`** (`Views/CloudGalleryView.ts`) | 10,000+ community icon repository explorer from macosicons.com with instant search, category chips, 1-click injection, and studio import. | Paginated / lazy-loaded cloud card grid calling `macosiconsApi.ts` with direct NSWorkspace injection. |
| **`BatchWorkbenchView`** (`Views/BatchWorkbenchView.ts`) | Specialized multi-app batch replacement studio with drag-and-drop file target zones, auto-fetch progress bars, and bulk cache invalidation. | Connects selected apps to `batchAutoFetchApi` and bulk `injectIconApi`. |
| **`RightInspector`** (`Inspector/RightInspector.ts`) | Contextual companion sidebar hosting active app metadata inspector, live macOS simulated Dock with active canvas mirroring, and quick AGY AI generator widget. | Encapsulates `AppMetaInspector`, `DockSimulator`, and `AgyDrawerWidget` in a collapsible `<aside>` panel. |
| **`DockSimulator`** (`Dock/DockSimulator.ts`) | Interactive macOS Dock simulator previewing icon scaling, continuous superellipse clipping, running status dot, and live canvas mirroring. | Canvas 2D mirror drawing squircle path with real-time RAF sync to `$canvasState`. |
| **`AgyDrawerWidget`** (`AI/AgyDrawerWidget.ts`) | Google Antigravity AI synthesis card with prompt recommendations, style presets (3D Glass, Neumorphic, Cyberpunk), and direct app injection. | Subscribes to `$aiState`. Dispatches synthesis API requests and updates `$canvasState`. |
| **`ToastSystem`** (`Feedback/ToastSystem.ts`) | Non-blocking floating liquid glass notification portal displaying success, error, warning, and progress status with action triggers. | Subscribes to `$toasts` atom and renders animated cards into an overlay portal. |
| **`MaintenanceHub`** (`System/MaintenanceHub.ts`) | Modal dialog for Launchpad SQLite database analysis, ghost/orphaned icon purge, and system icon cache flushing. | Triggers SQLite maintenance API endpoints and provides live diagnostic telemetry. |

---

## Recommended Project Structure

```
src/renderer/src/
├── api/                        # Universal typed REST API client layer
│   ├── aiApi.ts                # AGY AI synthesis endpoints
│   ├── appsApi.ts              # Installed application discovery & icons
│   ├── client.ts               # Base fetch wrapper & dynamic port negotiator
│   ├── injectApi.ts            # NSWorkspace injection & factory restore
│   ├── macosiconsApi.ts        # macosicons.com cloud search & ICNS download
│   └── systemApi.ts            # Launchpad DB repair & dock cache flush
├── components/                 # Modular Vanilla TS component classes
│   ├── AI/                     # AI generation panels & prompt widgets
│   │   ├── AgyDrawerWidget.ts  # Compact inspector AI widget
│   │   └── AgyFullModal.ts     # Expanded high-res AI generator modal
│   ├── Common/                 # Reusable UI primitives
│   │   ├── BaseComponent.ts    # Abstract base component with lifecycle & unsub tracking
│   │   ├── ColorPicker.ts      # Custom hex & swatch color input
│   │   ├── DropZone.ts         # Native file drag-and-drop dropzone
│   │   ├── RangeSlider.ts      # Tactile range slider with numeric badge
│   │   └── SegmentedControl.ts # macOS-style pill/segmented view switchers
│   ├── Dock/                   # Live macOS Dock simulator
│   │   ├── DockItem.ts         # Individual dock tile with hover physics
│   │   └── DockSimulator.ts    # Dock shelf with real-time squircle canvas mirror
│   ├── Explorer/               # Installed application explorer
│   │   ├── AppCard.ts          # Individual app card with status & quick actions
│   │   ├── AppFilterBar.ts     # Category filter pills & search input
│   │   └── AppGrid.ts          # Virtualized/staggered application list
│   ├── Feedback/               # Non-blocking feedback & indicators
│   │   ├── ProgressRing.ts     # Circular progress indicator
│   │   ├── StatusBar.ts        # Bottom-edge sidecar health & memory meter
│   │   └── ToastSystem.ts      # Reactive liquid glass toast portal
│   ├── Gallery/                # macosicons.com cloud repository
│   │   ├── CloudCard.ts        # Cloud icon preview card with 1-click install
│   │   └── MacosiconsGallery.ts# Cloud search grid with debounced querying
│   ├── Inspector/              # Right companion inspector column
│   │   ├── AppMetaInspector.ts # Bundle ID, path, architecture & status view
│   │   └── RightInspector.ts   # Collapsible inspector layout container
│   ├── Modals/                 # High-z-index fluid dialogs
│   │   ├── ApiPlaygroundModal.ts # Developer REST API tester
│   │   ├── LucidePickerModal.ts# 500+ Lucide vector glyph browser
│   │   └── MaintenanceModal.ts # Launchpad SQLite ghost cleaner
│   ├── Shell/                  # Native macOS Sequoia window frame
│   │   ├── AmbientBackdrop.ts  # GPU-accelerated radial mesh lighting
│   │   ├── HeaderBar.ts        # Titlebar with drag region & traffic light clearance
│   │   ├── MacShell.ts         # Top-level 3-pane studio coordinator
│   │   └── MainViewportRouter.ts # Virtual view switcher for main canvas/grid
│   ├── Sidebar/                # Native macOS collapsible sidebar
│   │   ├── NavItem.ts          # Navigation leaf item with icon & badge
│   │   ├── NavSection.ts       # Group header with collapsible children
│   │   └── NavSidebar.ts       # Full navigation sidebar container
│   ├── Studio/                 # Retina squircle customizer
│   │   ├── CanvasToolbar.ts    # Gradients, angles, glass shine, and shadow sliders
│   │   ├── PresetsBar.ts       # Curated Apple/Linear gradient palettes
│   │   ├── SquircleCanvas.ts   # 1024×1024 Retina backing store renderer
│   │   └── StudioWorkspace.ts  # Canvas studio view wrapper
│   └── Views/                  # Dedicated primary workspace views
│       ├── AppExplorerView.ts  # Application management screen
│       ├── BatchWorkbenchView.ts # Multi-app batch changer screen
│       ├── CanvasStudioView.ts # Full-screen squircle customizer screen
│       └── CloudGalleryView.ts # macosicons.com search screen
├── services/                   # Business logic & background workers
│   ├── exportService.ts        # PNG/ICNS export & native clipboard writing
│   ├── fuzzySearch.ts          # Fast client-side fuzzy searching (Fuse.js)
│   ├── healthMonitor.ts        # Heartbeat polling for Python sidecar daemon
│   └── motionEngine.ts         # Lenis smooth scroll & magnetic hover physics
├── stores/                     # Atomic reactive state stores (Nanostores)
│   ├── aiStore.ts              # AI prompt, style preset, synthesis state
│   ├── appStore.ts             # Installed apps, selection set, search query, batch state
│   ├── canvasStore.ts          # Squircle geometry, gradients, glyphs, shadows
│   ├── themeStore.ts           # Auto/Dark/Light theme listener
│   ├── toastStore.ts           # Toast notifications queue
│   └── uiStore.ts              # Active view, sidebar/inspector collapse, active modal
├── styles/                     # Tailwind CSS v4 design system & tokens
│   ├── animations.css          # Kinetic spring easings & GPU transitions
│   ├── theme.css               # Tailwind CSS v4 `@theme` configuration
│   └── tokens.css              # Liquid Dark Glass, Doppelrand bezels, color vars
├── types/                      # TypeScript domain models
│   ├── api.ts                  # Backend REST request & response contracts
│   ├── app.ts                  # MacApp, AppFilterType, BatchProgress
│   ├── canvas.ts               # CanvasState, BackgroundType, GradientStop
│   ├── lucide.ts               # Lucide icon metadata
│   └── theme.ts                # ThemeMode & UI layout types
└── utils/                      # Pure mathematical & DOM utility functions
    ├── dom.ts                  # Element builder & class toggler helpers
    ├── magnetic.ts             # Interactive cursor attraction physics
    ├── scrollObserver.ts       # Viewport entry animation observers
    └── squircleMath.ts         # Lamé curve superellipse generator ($n=4.5$)
```

### Structure Rationale

- **`components/Shell/` vs `components/Views/` Isolation:** Decouples window-level orchestration (sidebar collapse, titlebar drag area, companion inspector toggle) from individual screen workflows (`AppExplorerView`, `CanvasStudioView`, `CloudGalleryView`).
- **`components/Common/BaseComponent.ts` Foundation:** Implements a standardized component contract (`render()`, `mount()`, `destroy()`) with automatic subscription tracking in an `unsubs[]` array, completely eliminating memory leaks and zombie listeners in long-running desktop sessions.
- **`components/Sidebar/` & `components/Inspector/` Modularization:** Enables independent collapse/expand state persistence, responsive resizing, and keyboard shortcut triggers (`⌘S` for sidebar, `⌘I` for inspector) without re-rendering the central workspace.
- **Nanostores State Atomization (`stores/`):** Keeps state granular. When the user slides the gradient angle slider at 60fps, only `canvasStore.ts` emits to the canvas rendering loop without triggering re-renders in `appStore.ts` or `uiStore.ts`.
- **Pure CSS + GPU Compositing (`styles/`):** Leverages Tailwind CSS v4 `@theme` tokens and CSS containment (`contain: layout style paint`) to keep animation and scrolling overhead on the GPU compositor thread.

---

## Architectural Patterns

### Pattern 1: Base Component Lifecycle & Memory Isolation

**What:** An abstract base class that enforces uniform mounting, rendering, and automatic subscription teardown for all Vanilla TypeScript UI components.  
**When to use:** Every UI component in the application that binds DOM event listeners or subscribes to Nanostores.  
**Trade-offs:** Minimal boilerplate per class (~10 lines), but guarantees zero memory leaks, deterministic teardown during HMR, and clean separation of concerns.

**Example:**
```typescript
// src/renderer/components/Common/BaseComponent.ts
export abstract class BaseComponent {
  protected container: HTMLElement | null = null;
  protected unsubs: Array<() => void> = [];

  /**
   * Constructs and returns the component's root DOM element.
   */
  public abstract render(): HTMLElement;

  /**
   * Mounts the rendered component into a target container.
   */
  public mount(target: HTMLElement, position: 'append' | 'prepend' = 'append'): void {
    if (!this.container) {
      this.container = this.render();
    }
    if (!target.contains(this.container)) {
      if (position === 'prepend' && target.firstChild) {
        target.insertBefore(this.container, target.firstChild);
      } else {
        target.appendChild(this.container);
      }
    }
  }

  /**
   * Subscribes to a Nanostore and automatically registers the unsub callback.
   */
  protected subscribe<T>(store: { subscribe: (cb: (val: T) => void) => () => void }, callback: (val: T) => void): void {
    this.unsubs.push(store.subscribe(callback));
  }

  /**
   * Destroys DOM nodes and cleans up all active store subscriptions and listeners.
   */
  public destroy(): void {
    for (const unsub of this.unsubs) {
      try {
        unsub();
      } catch (err) {
        console.warn('[BaseComponent] Teardown error:', err);
      }
    }
    this.unsubs = [];

    if (this.container && this.container.parentNode) {
      this.container.parentNode.removeChild(this.container);
    }
    this.container = null;
  }
}
```

---

### Pattern 2: Multi-View Virtual Router with Instance Caching

**What:** A lightweight client-side view switcher that transitions between the 4 core workspace views (`AppExplorerView`, `CanvasStudioView`, `CloudGalleryView`, `BatchWorkbenchView`) using CSS visibility toggling and instance caching instead of continuous DOM destruction.  
**When to use:** In `MainViewportRouter` to switch views when the user selects a sidebar node, navigation tab, or keyboard shortcut (`⌘1`..`⌘4`).  
**Trade-offs:** Retains view DOM state (search query, scroll position, unsaved canvas settings) in memory for instant switching with zero layout recalculation overhead.

**Example:**
```typescript
// src/renderer/components/Shell/MainViewportRouter.ts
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

    // 1. Initialize view instances
    const explorer = new AppExplorerView();
    const studio = new CanvasStudioView();
    const gallery = new CloudGalleryView();
    const batch = new BatchWorkbenchView();

    this.views.set('explorer', { instance: explorer, element: explorer.render() });
    this.views.set('studio', { instance: studio, element: studio.render() });
    this.views.set('gallery', { instance: gallery, element: gallery.render() });
    this.views.set('batch', { instance: batch, element: batch.render() });

    for (const [, { element }] of this.views) {
      element.classList.add('hidden', 'w-full', 'h-full', 'transition-opacity', 'duration-200');
      main.appendChild(element);
    }

    this.container = main;

    // 2. Reactively switch views
    this.subscribe($activeView, (currentView) => {
      this.switchView(currentView);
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

  public override destroy(): void {
    for (const [, { instance }] of this.views) {
      instance.destroy();
    }
    this.views.clear();
    super.destroy();
  }
}
```

---

### Pattern 3: High-Frequency RAF-Throttled Canvas Sync & Dock Mirroring

**What:** Decoupled canvas rendering engine that synchronizes continuous user input (sliders, color pickers, angles) with high-DPI 1024×1024 Canvas 2D and the live Dock simulator using `requestAnimationFrame` coalescing.  
**When to use:** In `SquircleCanvas` and `DockSimulator` during drag, rotation, and gradient tuning.  
**Trade-offs:** Eliminates main-thread bottlenecks and micro-stutters by collapsing 100+ raw slider events per second into exactly one canvas redraw per display frame (60fps / 120fps ProMotion).

**Example:**
```typescript
// src/renderer/components/Studio/SquircleCanvas.ts (Excerpt)
import { BaseComponent } from '../Common/BaseComponent';
import { $canvasState } from '@/stores/canvasStore';
import { drawSuperellipse } from '@/utils/squircleMath';
import type { CanvasState } from '@/types/canvas';

export class SquircleCanvas extends BaseComponent {
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private rafId: number | null = null;
  private pendingState: CanvasState | null = null;

  public render(): HTMLElement {
    const wrapper = document.createElement('div');
    wrapper.className = 'w-64 h-64 md:w-80 md:h-80 relative flex items-center justify-center';

    const canvas = document.createElement('canvas');
    canvas.width = 1024; // Native Retina Backing Store
    canvas.height = 1024;
    canvas.className = 'w-full h-full object-contain';
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: true });

    wrapper.appendChild(canvas);
    this.container = wrapper;

    // Reactively queue redraws
    this.subscribe($canvasState, (state) => {
      this.pendingState = state;
      this.scheduleRedraw();
    });

    return wrapper;
  }

  private scheduleRedraw(): void {
    if (this.rafId !== null) return;
    this.rafId = requestAnimationFrame(() => {
      if (this.pendingState) {
        this.executeDraw(this.pendingState);
      }
      this.rafId = null;
    });
  }

  private executeDraw(state: CanvasState): void {
    if (!this.ctx || !this.canvas) return;
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const r = 460;

    ctx.clearRect(0, 0, w, h);

    // 1. Draw Superellipse Drop Shadow
    ctx.save();
    ctx.shadowColor = state.shadowColor || 'rgba(0, 0, 0, 0.4)';
    ctx.shadowBlur = (state.shadowBlur || 20) * 2;
    ctx.shadowOffsetY = (state.shadowOffsetY || 12) * 2;
    ctx.beginPath();
    drawSuperellipse(ctx, cx, cy, r, state.squircleCurvature || 4.5);
    ctx.fill();
    ctx.restore();

    // 2. Draw Clipped Content (Background + Vector Glyph + Specular Sheen)
    ctx.save();
    const clipPath = new Path2D();
    drawSuperellipse(clipPath, cx, cy, r, state.squircleCurvature || 4.5);
    ctx.clip(clipPath);

    // 2a. Gradient Fill
    if (state.bgType === 'solid') {
      ctx.fillStyle = state.solidColor;
      ctx.fillRect(0, 0, w, h);
    } else {
      const rad = (((state.gradientAngle ?? 135) - 90) * Math.PI) / 180;
      const x0 = cx - Math.cos(rad) * r;
      const y0 = cy - Math.sin(rad) * r;
      const x1 = cx + Math.cos(rad) * r;
      const y1 = cy + Math.sin(rad) * r;
      const grad = ctx.createLinearGradient(x0, y0, x1, y1);
      const stops = state.gradientStops?.length ? state.gradientStops : [{ offset: 0, color: '#4a7c59' }, { offset: 1, color: '#39656d' }];
      for (const stop of stops) grad.addColorStop(stop.offset, stop.color);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }

    // 2b. Specular Sheen
    const sheen = state.sheenIntensity ?? 0.3;
    if (sheen > 0) {
      const sheenGrad = ctx.createLinearGradient(cx, cy - r, cx, cy + r * 0.3);
      sheenGrad.addColorStop(0, `rgba(255, 255, 255, ${sheen * 0.5})`);
      sheenGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = sheenGrad;
      ctx.fillRect(0, 0, w, cy + r * 0.4);
    }

    // 2c. Render Vector Glyph
    if (state.iconSvgPath) {
      ctx.save();
      ctx.translate(cx, cy);
      const targetDim = (r * 2) * (state.iconSizeRatio || 0.48);
      ctx.scale(targetDim / 24, targetDim / 24);
      ctx.translate(-12, -12);
      ctx.strokeStyle = state.iconColor || '#FFFFFF';
      ctx.lineWidth = state.iconStrokeWidth || 2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke(new Path2D(state.iconSvgPath));
      ctx.restore();
    }

    ctx.restore();
  }

  public override destroy(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    super.destroy();
  }
}
```

---

## Data Flow

### Request Flow

```
[User Interaction: Click / Slider / Drag]
      │
      ▼
[View / Component Event Handler]
      │
      ├───────────────────────────────┐
      ▼                               ▼
[Nanostores Action]         [Electron Preload Bridge]
(e.g., `updateCanvasState`)  (e.g., `openFileDialog`)
      │                               │
      ▼                               ▼
[Reactive State Mutation]   [Electron Main IPC Dispatcher]
(Atoms: `$canvasState`)               │
      │                               ▼
      ├──────────────────────► [System Native Dialog / FS]
      ▼
[Computed Stores / Subscribers]
(RAF Canvas Redraw / Dock Mirror / UI Badging)
      │
      ▼ (If Network / Sidecar Action)
[Typed REST Client `api/client.ts`]
      │ (HTTP 127.0.0.1:<PORT>)
      ▼
[Python Cocoa Daemon (`mac_icon_studio`)]
      │
      ▼
[macOS AppKit / NSWorkspace / SQLite Launchpad DB]
```

### State Management

```
┌─────────────────────────────────────────────────────────────────────────────────────────────┐
│                                       NANOSTORES MESH                                       │
├────────────────────────────────┬────────────────────────────┬───────────────────────────────┤
│          `uiStore.ts`          │        `appStore.ts`       │        `canvasStore.ts`       │
│  - $activeView ('explorer')    │  - $apps: MacApp[]         │  - $canvasState: CanvasState  │
│  - $isSidebarCollapsed: bool   │  - $selectedAppPaths: Set  │  - bgType: 'gradient-linear'  │
│  - $isInspectorCollapsed: bool │  - $appFilter: 'all'       │  - gradientAngle: 135         │
│  - $activeModal: string | null │  - $appSearch: string      │  - iconSvgPath: string        │
│  - $isBackendOnline: bool      │  - $batchProgress: Object  │  - sheenIntensity: 0.35       │
│                                │  - $filteredApps (Computed)│                               │
│                                │  - $selectedCount(Computed)│                               │
├────────────────────────────────┴────────────────────────────┴───────────────────────────────┤
│                                     STORE ACTIONS (Mutators)                                │
│  - setActiveView(view)         - setAppSearch(q)            - updateCanvasState(partial)    │
│  - toggleSidebar()             - toggleAppSelection(path)   - setBgType(type)               │
│  - toggleInspector()           - selectAllFiltered()        - setIcon(name, path)           │
│  - openModal(id) / closeModal()- updateBatchProgress()      - resetCanvasState()            │
└─────────────────────────────────────────────────────────────────────────────────────────────┘
```

### Key Data Flows

1. **1-Click & Batch Icon Injection Flow:**
   - User selects one or more applications in `AppExplorerView` (populating `$selectedAppPaths`).
   - User clicks **"Apply Studio Canvas"** or **"Batch Auto-Fetch"**.
   - Handler reads current artwork from `SquircleCanvas.toDataURL('image/png')` or schedules batch queries to `macosiconsApi.ts`.
   - Dispatches requests through `injectIconApi()` to `POST /api/inject`.
   - Sidecar invokes Cocoa `NSWorkspace.shared.setIcon()` and clears the system icon service cache.
   - Store updates `has_custom_icon: true` in `$apps` and displays a feedback toast via `showToast()`.

2. **Real-time Squircle Rendering & Live Dock Mirroring:**
   - User adjusts gradient angle, stop colors, or glass sheen sliders in `CanvasToolbar`.
   - Event updates `$canvasState` atom.
   - `SquircleCanvas` and `DockSimulator` receive updates and coalesce redraw requests via `requestAnimationFrame`.
   - Both high-resolution viewport (1024×1024) and Dock shelf tile (96×96) render synchronously with zero frame drop.

3. **Cloud & AI Icon Synthesis Flow:**
   - User types a prompt or selects a suggestion in `AgyDrawerWidget`.
   - `generateAIIconApi()` dispatches to `POST /api/ai/generate`.
   - Python AGY engine synthesizes squircle artwork and returns base64 payload.
   - `$aiState` updates result; user clicks **"To Canvas"** (loading state into `$canvasState`) or **"Direct Inject"** (writing to target macOS application).

---

## Scaling Considerations

| Scale Dimension | Target Threshold | Architecture Solution |
|---|---|---|
| **Installed macOS Applications** | 50 – 500+ apps | Client-side search caching, virtualized DOM list rendering, CSS containment (`contain: paint`). |
| **Canvas Backing Store Resolution** | 1024×1024 Retina (2x/3x DPI) | Canvas 2D Path2D path caching, RAF debouncing, offscreen canvas for PNG/ICNS export. |
| **Cloud Repository Icons** | 10,000+ icons | Server-side debounced search (`300ms`), lazy-loading image thumbnails with fallback SVG placeholders. |
| **Batch Injection Concurrency** | 1 – 50 apps simultaneously | Sequential promise pipeline with live progress telemetry (`$batchProgress`) and bulk Dock cache flush at completion. |

### Scaling Priorities

1. **First Bottleneck: DOM Element Bloat in Application Explorer**  
   *Problem:* Rendering 500+ application cards with nested action buttons and icons simultaneously causes layout recalculation delays.  
   *Fix:* Implement CSS `content-visibility: auto; contain-intrinsic-size: 80px;` and recycle `AppCard` instances to keep active DOM nodes under 100.

2. **Second Bottleneck: Canvas 2D Redraw Thrashing on Continuous Sliders**  
   *Problem:* Firing canvas redraws synchronously on raw `input` events floods the JavaScript execution queue and drops frames.  
   *Fix:* Coalesce all store updates into an RAF-throttled dirty queue using `requestAnimationFrame`.

3. **Third Bottleneck: Base64 String Memory Pressure in Batch Injections**  
   *Problem:* Generating 50 high-resolution base64 PNG data URLs in memory causes temporary garbage collection spikes.  
   *Fix:* Cleanly dispose of intermediate canvas objects and transfer images via blob URLs where feasible.

---

## Anti-Patterns

### Anti-Pattern 1: Monolithic Full-Container Re-renders (`innerHTML = ''`)

**What people do:** Calling `container.innerHTML = ''` and rebuilding the entire app tree whenever state (such as search query or active tab) changes.  
**Why it's wrong:** Destroys scroll positions, interrupts input focus, breaks ongoing CSS animations, and triggers severe layout thrashing.  
**Do this instead:** Maintain persistent view instances in `MainViewportRouter`, toggle visibility classes (`hidden`, `opacity-100`), and perform targeted DOM mutations on individual elements or cards.

### Anti-Pattern 2: Zombie Nanostore Subscriptions & Leaked Event Handlers

**What people do:** Calling `$store.subscribe(...)` or `window.addEventListener(...)` inside component render methods without storing teardown handles.  
**Why it's wrong:** When components unmount or re-render during HMR/view changes, orphan listeners accumulate in memory, causing memory leaks and duplicate action dispatches.  
**Do this instead:** Inherit from `BaseComponent` and register all subscriptions through `this.subscribe(...)`, which guarantees deterministic cleanup in `destroy()`.

### Anti-Pattern 3: Synchronous Heavy Canvas Operations on the Main Thread

**What people do:** Exporting multi-resolution ICNS archives or generating 1024×1024 blobs directly on the main UI thread during user clicks.  
**Why it's wrong:** Freezes the UI for 200–500ms, making the app feel unresponsive.  
**Do this instead:** Execute image scaling asynchronously via `HTMLCanvasElement.toBlob()` or delegate multi-resolution ICNS conversion to the Python Cocoa sidecar daemon.

### Anti-Pattern 4: Ad-hoc Global Window Event Sprawl

**What people do:** Dispatching unstructured `window.dispatchEvent(new CustomEvent('...'))` across distant components for basic UI state sharing.  
**Why it's wrong:** Destroys traceability, makes debugging state transitions difficult, and bypasses type checking.  
**Do this instead:** Model all shared state as typed Nanostores atoms (`$activeModal`, `$selectedAppPaths`, `$activeView`) with strict TypeScript types.

---

## Integration Points

### External Services

| Service | Integration Pattern | Notes |
|---|---|---|
| **macosicons.com REST API** | HTTPS calls via `api/macosiconsApi.ts` through loopback or direct fetch | Multi-resolution `.icns` asset priority, fallback preview URLs, automatic retry on timeout. |
| **Google Antigravity (AGY) Engine** | Local Python Subprocess (`core/agy_engine.py`) | Communicates prompt parameters, style presets, and returns 1024×1024 icon payloads. |

### Internal Boundaries

| Boundary | Communication Method | Notes |
|---|---|---|
| **Electron Main ↔ Preload Bridge** | `ipcRenderer.invoke` & `ipcMain.handle` (`IPC_CHANNELS`) | Strictly typed in `shared/ipc-config.ts`. Enforces `contextIsolation: true` and `sandbox: true`. |
| **Preload Bridge ↔ Renderer** | `window.electronAPI` via `contextBridge.exposeInMainWorld` | Safe file path translation (`webUtils.getPathForFile`) and native save/open dialogs. |
| **Renderer ↔ Python Sidecar Daemon** | Loopback HTTP REST (`http://127.0.0.1:<PORT>`) | Managed dynamically by `SidecarService` in Main; negotiated free port passed to UI via IPC. |
| **UI Components ↔ State Stores** | Nanostores `.subscribe()`, `.get()`, `.set()` | Reactive pub/sub model with zero external runtime dependencies. |

---

## Sources

- **Apple Human Interface Guidelines (macOS Sequoia):** Window anatomy, sidebars, traffic light positioning, and continuous superellipse curves ($n=4.5$).
- **Electron 39+ Architecture Documentation:** Multi-process model, `hiddenInset` titlebars, vibrancy, and `webUtils.getPathForFile` security standards.
- **Nanostores Documentation:** Micro-state stores, atomic reactivity, and computed store optimization for Vanilla TypeScript.
- **Tailwind CSS v4 Specification:** `@theme` token architecture, dynamic CSS variable bindings, and high-performance glassmorphism.
- **Linear & Apple Desktop Design Standards:** Doppelrand double-bezel card borders, spatial rhythm, and kinetic spring physics.

---
*Architecture research for: Milestone v4.0 Modern Desktop UI Overhaul & Liquid Studio Experience*  
*Researched: 2026-08-20*
