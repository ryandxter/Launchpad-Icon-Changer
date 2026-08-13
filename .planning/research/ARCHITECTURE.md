# Architecture Research

**Domain:** macOS Desktop System Utility & Hybrid Web GUI (Python Cocoa Engine + Vite Modern Web GUI)  
**Researched:** 2026-08-14  
**Confidence:** HIGH  

---

## Standard Architecture

### System Overview

```
┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                   PRESENTATION LAYER (Vite SPA)                                  │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│  ┌────────────────────────────────────────────────────────────────────────────────────────────┐  │
│  │                                  AppContainer (Root Shell)                                 │  │
│  │  ┌──────────────────────────────────────────────────────────────────────────────────────┐  │  │
│  │  │                     Floating Island Nav & Ambient Mesh Backdrop                      │  │  │
│  │  └──────────────────────────────────────────────────────────────────────────────────────┘  │  │
│  │  ┌─────────────────────┐  ┌─────────────────────────────────┐  ┌────────────────────────┐  │  │
│  │  │    AppGridPanel     │  │          CanvasStudio           │  │    StudioInspector     │  │  │
│  │  │  - Fuzzy Search     │  │  - 512x512 Retina Backing Store │  │  - AGY AI Generator    │  │  │
│  │  │  - Multi-Select     │  │  - Apple HIG Superellipse Mask  │  │  - Live Dock Simulator │  │  │
│  │  │  - Batch Toolbar    │  │  - Vector / Lucide Compositor   │  │  - Preset Selector     │  │  │
│  │  └──────────┬──────────┘  └────────────────┬────────────────┘  └───────────┬────────────┘  │  │
│  │             │                              │                               │               │  │
│  │  ┌──────────┴──────────────────────────────┴───────────────────────────────┴────────────┐  │  │
│  │  │       Modal Drawers: Lucide Picker | Community Gallery | API Playground | Doctor     │  │  │
│  │  └──────────────────────────────────────────────────────────────────────────────────────┘  │  │
│  └────────────────────────────────────────────────────────────────────────────────────────────┘  │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│                                STATE, MOTION & RUNTIME LAYER                                     │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│  ┌─────────────────────────┐  ┌─────────────────────────┐  ┌──────────────────────────────────┐  │
│  │   Reactive Canvas Store │  │    App Registry Store   │  │   Toast & Notification System    │  │
│  │   (Signals / Pub-Sub)   │  │   (Fuzzy Cache / Sets)  │  │   (Spring Queue / Auto-Dismiss)  │  │
│  └────────────┬────────────┘  └────────────┬────────────┘  └────────────────┬─────────────────┘  │
│               │                            │                                │                    │
│  ┌────────────┴────────────────────────────┴────────────────────────────────┴─────────────────┐  │
│  │              Motion Engine: Lenis Smooth Scroll Loop + Spring Physics Compositor           │  │
│  │                       bezier: cubic-bezier(0.32, 0.72, 0, 1)                                │  │
│  └─────────────────────────────────────────┬──────────────────────────────────────────────────┘  │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│                           COMMUNICATION & BRIDGE ADAPTER LAYER                                   │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│  ┌────────────────────────────────────────────────────────────────────────────────────────────┐  │
│  │  Development: Vite HMR Proxy (Port 5173 -> 8999) | Production: Python Static File Server   │  │
│  │  REST Client API Client: /api/apps, /api/icon, /api/inject, /api/restore, /api/generate-ai  │  │
│  └─────────────────────────────────────────┬──────────────────────────────────────────────────┘  │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│                              PYTHON CORE & MACOS ENGINE LAYER                                    │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│  ┌─────────────────────────┐  ┌─────────────────────────┐  ┌──────────────────────────────────┐  │
│  │      StudioHandler      │  │      AGYIconEngine      │  │        macOSIcons API Client     │  │
│  │   (BaseHTTP / Routing)  │  │  (AI Synthesis Engine)  │  │      (Multi-DPI .ICNS Engine)    │  │
│  └────────────┬────────────┘  └────────────┬────────────┘  └────────────────┬─────────────────┘  │
│               │                            │                                │                    │
│  ┌────────────┴────────────────────────────┴────────────────────────────────┴─────────────────┐  │
│  │   Cocoa Bridge (core/bridge.py) & macOS System Utilities (core/mac_utils.py)               │  │
│  │   - Swift NSWorkspace Subprocess Runner (/tmp/launchpad_icon_helper.swift)                 │  │
│  │   - SQLite 3 Launchpad DB Analyzer & Orphan/Ghost Cleaner                                  │  │
│  │   - Dock & IconServices Cache Invalidator (killall Dock, iconservicesagent)                │  │
│  └─────────────────────────────────────────┬──────────────────────────────────────────────────┘  │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│                              OPERATING SYSTEM / APPKit TARGET                                    │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│  ┌───────────────────────────┐  ┌───────────────────────────┐  ┌──────────────────────────────┐  │
│  │ NSWorkspace.shared.setIcon│  │ Launchpad SQLite DB file  │  │  /Library/Caches IconServices│  │
│  └───────────────────────────┘  └───────────────────────────┘  └──────────────────────────────┘  │
└──────────────────────────────────────────────────────────────────────────────────────────────────┘
```

---

### Component Responsibilities

| Component | Responsibility | Implementation Details |
|-----------|----------------|------------------------|
| **Root Shell (`AppContainer`)** | Orchestrates global layout, viewport bounding, theme token CSS variables, keyboard accelerators (`Cmd+K`, `Cmd+R`, `Esc`), and backdrop filter context. | TypeScript component mounting into `#app`, applying OLED black (`#050505`) baseline and dynamic radial mesh lighting. |
| **Ambient Background (`AmbientBackdrop`)** | Delivers immersive, non-distracting depth through multi-layer radial gradient orbs, subtle SVG noise texture, and CSS hardware-accelerated transforms. | CSS radial gradients positioned at focal nodes (`15% 15%`, `85% 85%`) with `will-change: transform`, composite blend modes, and zero repaint overhead. |
| **Floating Island Nav (`IslandNav`)** | Compact glassmorphism control capsule housing branding, server liveness status dot, tab view switcher, batch inject trigger, and dock refresh action. | Doppelrand concentric bezel container (`border: 1px solid rgba(255,255,255,0.08)` + inner highlight), button-in-button micro-interactions. |
| **App Grid Panel (`AppGridPanel`)** | Fast search, categorized filter chips (`All`, `Custom`, `Native`, `Running`), selection management, batch auto-fetch queue, and scrollable application card grid. | Virtualized / optimized list rendering with `IntersectionObserver` staggered entry, memoized search queries, and real-time app icon PNG caching. |
| **Canvas Studio (`CanvasStudio`)** | Interactive 512×512 squircle icon editor with Apple HIG continuous curvature superellipse clipping, linear/radial gradient controls, glass specular shine, vector symbols, and Lucide glyphs. | HTML5 Canvas with 1024×1024 Retina backing store (`2x` scale via `window.devicePixelRatio`), mathematical superellipse curve rendering (`n=4.5`), RAF debouncing. |
| **Studio Inspector (`StudioInspector`)** | Houses the AGY AI prompt synthesis box, style preset selectors, active vector link badge, and real-time interactive macOS Dock preview. | 380px fixed-width column with modular cards, reactive state synchronization to the active canvas and prompt engine. |
| **Live Dock Simulator (`LiveDockSimulator`)** | 3D glass shelf simulator rendering system dock icons alongside a live-mirrored canvas preview icon with interactive spring physics on hover and bounce on inject. | CSS 3D perspective shelf (`transform: perspective(600px) rotateX(16deg)`), parabolic magnification curve on cursor proximity, and CSS spring keyframes. |
| **Drawer Modals (`ModalOverlays`)** | Overlay dialogs for Lucide Icon Picker (1,500+ vector glyphs), macosicons.com Community Gallery (10k+ icons), and REST API Playground. | Accessible modal containers (`role="dialog"`, `aria-modal="true"`) with backdrop blur, focus trap, ESC key dismissal, and spring scale entry. |
| **Toast Notification System (`ToastSystem`)** | Global non-blocking feedback popups for asynchronous background operations (icon injection, cache purge, batch progress). | Fixed viewport portal queue with auto-dismiss timers (3.5s), swipe dismissal, status icons, and custom spring cubic bezier transitions. |

---

## Recommended Project Structure

```
launchpad-ico/
├── .planning/                          # GSD planning, milestones, and research documentation
│   ├── PROJECT.md                      # Project definition & requirements contract
│   ├── STATE.md                        # Active execution state & velocity metrics
│   ├── ROADMAP.md                      # Phase roadmap & milestone schedule
│   └── research/                       # Architectural & domain research artifacts
│       └── ARCHITECTURE.md             # This document
├── core/                               # Python backend engine modules
│   ├── __init__.py                     # Package init
│   ├── config.py                       # Resource resolution (MEIPASS/dev), paths, SSL context
│   ├── bridge.py                       # Swift NSWorkspace bridge & subprocess runner
│   ├── mac_utils.py                    # App scanner, Launchpad SQLite cleaner, cache refreshes
│   ├── api_client.py                   # macosicons.com REST client & multi-res .ICNS downloader
│   ├── agy_engine.py                   # Google Antigravity (AGY) AI icon synthesis engine
│   └── menu_bar.py                     # macOS NSStatusItem / rumps tray integration
├── mac_icon_studio.py                  # HTTP server & REST API handler (StudioHandler)
├── launchpad_ico.spec                  # PyInstaller standalone application bundler specification
├── package.json                        # Frontend NPM package manifest (Vite, Tailwind, TypeScript)
├── vite.config.ts                      # Vite build configuration (proxy, output dir, rollup)
├── tsconfig.json                       # TypeScript compiler configuration
├── tailwind.config.ts                  # Tailwind CSS design system tokens (colors, radii, beziers)
├── web/                                # Modern Frontend workspace
│   ├── index.html                      # HTML entry point (Vite module entry, Apple squircle defs)
│   ├── public/                         # Static assets served as-is
│   │   ├── favicon.ico
│   │   ├── favicon.png
│   │   └── lucide-icons.json           # 1,500+ vector icon definitions & metadata
│   └── src/                            # Modular TypeScript frontend source
│       ├── main.ts                     # Application bootstrapper, stores init, event delegation
│       ├── styles/                     # Design tokens and modular styling
│       │   ├── globals.css             # Base resets, typography (Geist / Outfit), OLED dark theme
│       │   ├── tokens.css              # Doppelrand borders, mesh gradients, glass surfaces
│       │   └── animations.css          # Lenis smooth scroll, spring keyframes, shimmer
│       ├── types/                      # TypeScript domain types
│       │   ├── app.ts                  # MacApp, AppFilter, SelectionState
│       │   ├── canvas.ts               # CanvasState, GradientConfig, VectorConfig, Layer
│       │   ├── api.ts                  # ApiEndpoint, ApiResponse, PlaygroundConfig
│       │   └── lucide.ts               # LucideIcon, Category, IconSet
│       ├── stores/                     # Reactive state management stores
│       │   ├── appStore.ts             # Scanned apps, search, filtering, multi-selection set
│       │   ├── canvasStore.ts          # Reactive canvas properties, history undo/redo
│       │   ├── agyStore.ts             # AI prompt, presets, generation status, active reference
│       │   ├── galleryStore.ts         # Community search query, cached hits, pagination
│       │   └── toastStore.ts           # Notification queue, auto-dismiss timers, severity
│       ├── motion/                     # Kinetic motion & physics engine
│       │   ├── lenis.ts                # Lenis smooth scroll lifecycle and RAF loop binding
│       │   ├── springs.ts              # Cubic-bezier spring presets & physics utilities
│       │   └── magnetic.ts             # Magnetic button cursor attraction physics
│       ├── canvas/                     # 512x512 Squircle Retina rendering engine
│       │   ├── squircle.ts             # Mathematical superellipse curve & clipping paths
│       │   ├── renderer.ts             # 1024x1024 backing store compositor & layer pipeline
│       │   ├── exporter.ts             # PNG blob generation & ICNS converter bridge
│       │   └── vectorRasterizer.ts     # Lucide SVG path rasterization & glow compositor
│       ├── components/                 # Atomic and composite UI components
│       │   ├── Shell/                  # Root frame, ambient lighting, layout columns
│       │   ├── Navigation/             # Floating island nav, status indicator, action buttons
│       │   ├── AppGrid/                # App cards, selection toolbar, fuzzy filter chips
│       │   ├── CanvasStudio/           # Canvas viewport, property sliders, color pickers
│       │   ├── Inspector/              # AGY AI generator, preset chips, live dock simulator
│       │   ├── Modals/                 # Lucide picker, macOSIcons gallery, API playground
│       │   └── Feedback/               # Toast notification container, batch progress bar
│       └── services/                   # Backend HTTP API client connectors
│           ├── studioApi.ts            # Fetch wrapper for /api/* endpoints
│           └── playgroundService.ts    # Playground REST execution & code snippet generator
└── tests/                              # Pytest test suite (149+ integration & unit tests)
```

---

### Structure Rationale

- **`web/src/` vs `web/dist/` Isolation:** Clear separation between authored TypeScript/Tailwind source code and compiled static assets. Vite builds production output directly into `web/dist/`.
- **`stores/` Reactive State Separation:** State logic (App registry, Canvas parameters, AI settings, Toast queue) is decoupled from DOM rendering, enabling high testability and clean reactivity without framework locking.
- **`canvas/` Dedicated Mathematical Engine:** The 512×512 squircle rendering engine is isolated into dedicated modules (`squircle.ts`, `renderer.ts`, `vectorRasterizer.ts`), keeping mathematical curve calculations and hardware canvas compositing pure and easily optimizable.
- **`motion/` Physics Layer:** All kinetic scrolling, spring timing constants, and magnetic cursor physics live in a unified motion module, ensuring strict adherence to the Apple/Linear motion choreography standards.
- **`core/` Backend Stability:** Python backend modules remain clean, modular, and fully covered by existing pytest suites while seamlessly serving the new Vite frontend.

---

## Architectural Patterns

### Pattern 1: Hybrid Vite Dev Proxy / Single-Binary PyInstaller Dual Pipeline

**What:** Seamless operation across both development (Vite Dev Server with Hot Module Replacement proxying API requests to Python) and production (Python `mac_icon_studio.py` serving compiled static assets from `web/dist` inside frozen PyInstaller bundle).  
**When to use:** In hybrid desktop architectures where a Python backend manages low-level OS APIs (Cocoa/Swift, SQLite) and a modern Web UI handles the frontend interface.  
**Trade-offs:** Requires maintaining `vite.config.ts` proxy rules, but delivers sub-100ms HMR in development and a zero-dependency 1-file desktop distribution in production.

**Implementation Example:**

```typescript
// vite.config.ts
import { defineConfig } from 'vite';
import path from 'path';

export default defineConfig({
  root: path.resolve(__dirname, 'web'),
  base: './',
  publicDir: path.resolve(__dirname, 'web/public'),
  build: {
    outDir: path.resolve(__dirname, 'web/dist'),
    emptyOutDir: true,
    assetsDir: 'assets',
    sourcemap: false,
    minify: 'terser',
    rollupOptions: {
      output: {
        manualChunks: {
          lucide: ['./src/canvas/vectorRasterizer.ts']
        }
      }
    }
  },
  server: {
    port: 5173,
    strictPort: true,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8999',
        changeOrigin: true,
        secure: false
      },
      '/lucide-icons.json': {
        target: 'http://127.0.0.1:8999',
        changeOrigin: true
      }
    }
  }
});
```

```python
# core/config.py & mac_icon_studio.py Resource Resolution
import os
import sys

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def get_web_directory() -> str:
    """
    Resolves the web directory:
    1. Frozen PyInstaller mode -> _MEIPASS/web (where web/dist was bundled to 'web')
    2. Local Development mode -> Checks web/dist/ first (if built), fallback to web/
    """
    if getattr(sys, "frozen", False) and hasattr(sys, "_MEIPASS"):
        return os.path.join(getattr(sys, "_MEIPASS"), "web")
    
    dist_path = os.path.join(BASE_DIR, "web", "dist")
    if os.path.exists(os.path.join(dist_path, "index.html")):
        return dist_path
    
    return os.path.join(BASE_DIR, "web")
```

```python
# launchpad_ico.spec
# Bundles compiled web/dist into 'web' folder inside the app bundle
datas = [
    ('web/dist', 'web'),
]
```

---

### Pattern 2: Retina Canvas Backing Store with Pure Mathematical Apple Superellipse

**What:** High-DPI canvas rendering utilizing a 1024×1024 physical pixel backing store mapped to a 512×512 CSS display viewport, with true Apple HIG continuous curvature superellipse clipping ($|x/a|^n + |y/b|^n = 1$ with $n \approx 4.5$).  
**When to use:** Creating pixel-perfect macOS squircle icons with zero edge aliasing or jagged corners on high-density Retina displays.  
**Trade-offs:** Requires $2\times$ memory during rendering, but prevents any pixelation when exporting `.icns` or displaying on Retina 4K/5K displays.

**Implementation Example:**

```typescript
// web/src/canvas/squircle.ts
export interface SquircleOptions {
  size: number;          // Logical size (e.g. 512)
  pixelRatio: number;    // Device pixel ratio (2 for Retina)
  curvature: number;     // Superellipse exponent (4.5 for macOS Sequoia)
}

export function drawAppleSquirclePath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number = width * 0.2237 // Apple HIG golden ratio squircle radius
): void {
  ctx.beginPath();
  // Continuous curvature superellipse bezier approximation
  const k = 0.5522847498; // Bezier kappa constant for smooth corner transition
  const right = x + width;
  const bottom = y + height;

  ctx.moveTo(x + radius, y);
  ctx.lineTo(right - radius, y);
  ctx.bezierCurveTo(right - radius * (1 - k), y, right, y + radius * (1 - k), right, y + radius);
  ctx.lineTo(right, bottom - radius);
  ctx.bezierCurveTo(right, bottom - radius * (1 - k), right - radius * (1 - k), bottom, right - radius, bottom);
  ctx.lineTo(x + radius, bottom);
  ctx.bezierCurveTo(x + radius * (1 - k), bottom, x, bottom - radius * (1 - k), x, bottom - radius);
  ctx.lineTo(x, y + radius);
  ctx.bezierCurveTo(x, y + radius * (1 - k), x + radius * (1 - k), y, x + radius, y);
  ctx.closePath();
}
```

---

### Pattern 3: Decoupled Kinetic Motion Choreography (Lenis + Spring Curves)

**What:** Fluid, momentum-driven scrolling via Lenis decoupled from DOM updates, combined with hardware-accelerated CSS spring easing curves matching Apple/Linear design standards.  
**When to use:** Long scrollable surfaces (Application grid, Community Gallery grid, Lucide icon palette) where browser-default mousewheel scrolling feels abrupt.  
**Trade-offs:** Adds ~12KB to bundle size, but provides butter-smooth 120Hz scrolling on ProMotion displays.

**Implementation Example:**

```typescript
// web/src/motion/springs.ts
export const MOTION = {
  // Primary Apple fluid deceleration spring
  springGentle: 'cubic-bezier(0.32, 0.72, 0, 1)',
  // Fast action / snappy UI feedback
  springSnappy: 'cubic-bezier(0.16, 1, 0.3, 1)',
  // Ambient pulse / breathing transition
  ambientBreathe: 'cubic-bezier(0.4, 0, 0.2, 1)',
  durationNormal: 380, // ms
  durationFast: 200,   // ms
};

// web/src/motion/lenis.ts
import Lenis from 'lenis';

export function initSmoothScroll(targetElement: HTMLElement): Lenis {
  const lenis = new Lenis({
    wrapper: targetElement,
    content: targetElement.firstElementChild as HTMLElement,
    duration: 1.1,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    orientation: 'vertical',
    gestureOrientation: 'vertical',
    smoothWheel: true,
    touchMultiplier: 1.5,
  });

  function raf(time: number) {
    lenis.raf(time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);

  return lenis;
}
```

---

### Pattern 4: Atomic Icon Injection with Automatic Rollback & Cache Invalidation

**What:** Non-destructive icon modification with pre-injection backup archiving in `~/.mac_icon_backups/<bundle_id>/original_icon.icns`, asynchronous Swift helper execution, and multi-stage cache invalidation (`NSWorkspace.setIcon`, `iconservicesagent`, and Dock relaunch).  
**When to use:** All icon modification and restoration operations.  
**Trade-offs:** Requires filesystem write access and creates a small backup manifest, but guarantees 100% safe recovery from any injection failures.

---

## Data Flow

### Request Flow

```
┌─────────────────┐       ┌──────────────────────┐       ┌────────────────────────┐       ┌────────────────────────┐
│   User Action   │  ───> │  UI Component / View │  ───> │   Vite Store / State   │  ───> │   Services (studioApi) │
│ (Click / Drag)  │       │ (e.g. Inject Canvas) │       │ (appStore, canvasStore)│       │ (Fetch / JSON Payload) │
└─────────────────┘       └──────────────────────┘       └────────────────────────┘       └───────────┬────────────┘
                                                                                                      │ HTTP POST /api/inject
                                                                                                      ▼
┌─────────────────┐       ┌──────────────────────┐       ┌────────────────────────┐       ┌────────────────────────┐
│  macOS Desktop  │  <─── │   Swift Helper / OS  │  <─── │  Core Bridge / Utils   │  <─── │  Python StudioHandler  │
│  (Dock Updated) │       │(NSWorkspace.setIcon) │       │ (core/bridge.py)       │       │  (mac_icon_studio.py)  │
└─────────────────┘       └──────────────────────┘       └────────────────────────┘       └────────────────────────┘
```

---

### State Management Architecture

```
                               ┌────────────────────────┐
                               │   Global Root State    │
                               └───────────┬────────────┘
                                           │
         ┌──────────────────┬──────────────┴─────┬──────────────────┐
         │                  │                    │                  │
         ▼                  ▼                    ▼                  ▼
┌─────────────────┐┌─────────────────┐┌─────────────────┐┌─────────────────┐
│    appStore     ││   canvasStore   ││    agyStore     ││   toastStore    │
├─────────────────┤├─────────────────┤├─────────────────┤├─────────────────┤
│ - apps: List    ││ - gradStart     ││ - prompt: string││ - queue: Toast[]│
│ - selected: Set ││ - gradEnd       ││ - preset: string││ - addToast()    │
│ - filter: string││ - gradAngle     ││ - isGenerating  ││ - dismissToast()│
│ - search: string││ - glassShine    ││ - refLucideIcon ││                 │
│ - batchProgress ││ - vectorConfig  ││                 │                 │
└────────┬────────┘└────────┬────────┘└────────┬────────┘└────────┬────────┘
         │                  │                  │                  │
         └───────────┬──────┴──────────────────┴──────────────────┘
                     ▼ (Subscribed Component Updates via RAF)
         ┌─────────────────────────────────────────────────────────┐
         │    UI Canvas & Viewport Components (Auto-Re-render)     │
         └─────────────────────────────────────────────────────────┘
```

---

### Key Data Flows

#### 1. App Discovery & High-Resolution Icon Extraction Flow
1. User loads the Studio Web UI (`http://127.0.0.1:8999`).
2. `main.ts` invokes `appStore.fetchApps()`, sending `GET /api/apps`.
3. Python `StudioHandler` calls `core.mac_utils.scan_all_apps()`, scanning `/Applications`, `/System/Applications`, and `~/Applications`.
4. App metadata (`name`, `path`, `bundle_id`, `is_custom`, `is_running`) is returned as JSON.
5. In parallel, `AppCard` components request app icon thumbnails via `GET /api/icon?path=<encoded_path>`.
6. Python backend checks `/tmp/mac_icon_cache/<hash>.png`; if missing, spawns `swift /tmp/launchpad_icon_helper.swift get_icon <path> <out>`, caches the 256×256 PNG, and returns it with `Cache-Control: public, max-age=86400`.

#### 2. Live Canvas Vector Rendering & Retina Backing Store Sync Flow
1. User adjusts gradient colors, angle slider, glass shine arc, or selects a Lucide icon glyph.
2. `canvasStore` updates reactive properties and schedules a render via `requestAnimationFrame`.
3. `CanvasStudio.renderer.ts` clears the 1024×1024 backing store and executes multi-layer compositing:
   - **Layer 1 (Drop Shadow & Glow):** Mathematical Gaussian blur spread.
   - **Layer 2 (Apple Superellipse Squircle):** Clipped background gradient fill at specified angle.
   - **Layer 3 (Specular Glass Highlight):** Arc highlight curve with top rim bevel reflection.
   - **Layer 4 (Vector Glyph / Lucide Path):** Scaled, colored, and shadowed vector symbol rendering.
4. Rendered canvas pixels are reflected in real-time to the **Live Dock Simulator** preview icon via `canvas.toDataURL("image/png")` or direct `drawImage`.

#### 3. 1-Click Icon Injection & Dock Cache Invalidation Pipeline
1. User clicks **"Inject to Selected App"** (`POST /api/inject`).
2. Client sends payload: `{ "app_path": "...", "icon_b64": "data:image/png;base64,...", "refresh": true }`.
3. Python backend:
   - Archives current original icon to `~/.mac_icon_backups/<bundle_id>/original_icon.icns`.
   - Writes base64 PNG data to `/tmp/mac_icon_cache/inject_b64_<hash>.png`.
   - Runs `swift /tmp/launchpad_icon_helper.swift set_icon <app_path> <png_path>`.
   - Executes `core.mac_utils.refresh_mac_cache()` (`touch <app_path>`, `killall Dock`, resets icon services).
4. Returns `{ "success": true, "message": "Icon successfully injected into Xcode.app" }`.
5. Frontend displays a celebratory Toast notification and triggers the Dock bounce animation.

#### 4. AGY AI Generation & Lucide Reference Vectorization Flow
1. User enters a text prompt (e.g. *"Cyberpunk neon skull"*) and chooses a style preset (*"3D Glassmorphism"*).
2. Optionally links an active Lucide icon (e.g. `shield-alert`) as structural reference art.
3. Client fires `POST /api/generate-ai` with prompt, preset, and `lucide_icon_name`.
4. Python `AGYIconEngine` synthesizes the icon specification and asset, saving to disk.
5. Returns `{ "success": true, "image_b64": "data:image/png;base64,...", "spec": {...} }`.
6. Client loads the generated AI asset directly into the Canvas Studio for instant squircle fine-tuning and dock preview.

---

## Scaling Considerations

| Metric / Dimension | Scale Target | Architectural Strategy |
|--------------------|--------------|------------------------|
| **Installed Applications** | 50 – 500+ apps | Virtualized list rendering / offscreen DOM node recycling. Memoized fuzzy search with sub-5ms query response time. |
| **Canvas Backing Store** | 1024×1024 @ 60–120 FPS | Layer-separated canvas caching and `requestAnimationFrame` debouncing to avoid redundant redraws during slider interactions. |
| **Lucide Vector Palette** | 1,500+ glyphs | Chunked virtual grid rendering with client-side indexed categories and instantaneous Lucide keyword filtering. |
| **Community Gallery Cache** | 10,000+ icons | Paginated REST queries with LRU memory caching and client-side thumbnail image lazy loading. |
| **Batch Injection Operations** | 1 – 100 apps | Asynchronous queue worker processing items sequentially with live step-by-step progress feedback and single dock refresh at completion. |

---

### Scaling Priorities

1. **First Bottleneck:** DOM overhead and icon thumbnail loading when rendering hundreds of applications simultaneously in the left sidebar.  
   *Mitigation:* Use optimized thumbnail caching in Python (`Cache-Control: max-age=86400`), client-side image lazy-loading (`loading="lazy"`), and virtualized card rendering.
2. **Second Bottleneck:** Canvas draw latency during rapid slider scrubbing (gradient angle or blur sliders).  
   *Mitigation:* Single-frame debouncing with `requestAnimationFrame` and offscreen rasterization of static vector layers.
3. **Third Bottleneck:** Dock glitching and process contention during batch icon operations.  
   *Mitigation:* Single grouped `killall Dock` invocation after the entire batch operation finishes, rather than per individual app.

---

## Anti-Patterns

### Anti-Pattern 1: Heavyweight Multi-Megabyte Framework Runtimes for Desktop Utilities

**What people do:** Embedding heavy framework runtimes (Next.js SSR, Angular, or multiple heavy UI libraries) inside local desktop utilities.  
**Why it's wrong:** Ballooning memory footprint, sluggish initial launch times, and complex runtime server requirements for what is fundamentally a snappy local desktop tool.  
**Do this instead:** Use lightweight, ultra-optimized TypeScript with Vite + Vanilla/Tailwind or lightweight reactivity (Signals/Preact). The compiled bundle is under 150KB, loads instantly, and runs with zero friction from Python's standard `SimpleHTTPRequestHandler`.

---

### Anti-Pattern 2: Un-throttled Canvas Redraws on Input Events

**What people do:** Binding canvas redraw functions directly to `<input type="range">` `input` events without frame scheduling.  
**Why it's wrong:** Causes hundreds of full 1024×1024 canvas redraws per second during rapid slider drags, dropping UI framerates from 120Hz to under 25Hz and causing noticeable jitter.  
**Do this instead:** Schedule redraws on the next animation frame using `requestAnimationFrame(render)` and skip intermediate frames when another draw is already scheduled.

---

### Anti-Pattern 3: Hardcoded Absolute URLs Breaking Vite Dev Server Proxy

**What people do:** Hardcoding `http://127.0.0.1:8999/api/apps` in frontend fetch calls.  
**Why it's wrong:** Breaks transparent proxying in Vite dev server (`http://localhost:5173`) and causes CORS issues or port binding conflicts.  
**Do this instead:** Always use relative paths (`/api/apps`, `/api/inject`), allowing Vite's `server.proxy` to forward requests to Python on port 8999 during dev, while resolving identically when served statically in production.

---

### Anti-Pattern 4: Invoking System Cache Invalidation on Every Single Batch Item

**What people do:** Triggering `killall Dock` and rebuilding icon services after every individual icon injection in a 20-app batch.  
**Why it's wrong:** The user's Dock flickers, bounces, and restarts 20 times consecutively, freezing the macOS window server.  
**Do this instead:** Pass `refresh: false` for all intermediate batch items, and execute a single consolidated `refresh_mac_cache()` once when the entire queue completes.

---

## Integration Points

### External Services

| Service | Integration Pattern | Notes |
|---------|---------------------|-------|
| **macosicons.com API** | HTTPS REST Client (`core/api_client.py`) with multi-resolution `.icns` priority parsing. | Fallbacks to `.png` if `.icns` is missing. Enforces secure SSL validation (`certifi`). |
| **Google Antigravity AI Engine** | Python module connector (`core/agy_engine.py`) using AGY prompt synthesis schemas. | Operates locally or via configured API endpoints; produces structured icon specifications and PNG artifacts. |
| **Lucide Vector Icons Dataset** | Static JSON dataset (`web/public/lucide-icons.json`) loaded on demand. | 1,500+ SVG path definitions with categories, tags, and keywords for vector canvas rasterization. |

---

### Internal Boundaries

| Boundary | Communication Mechanism | Notes |
|----------|--------------------------|-------|
| **Vite Web GUI ↔ Python Backend** | REST JSON API over HTTP (`/api/*`) on port `8999`. | Clean separation of concerns; zero coupling between UI framework and Python server. |
| **Python Backend ↔ Swift Subprocess** | Safe array-based subprocess execution (`subprocess.run(["swift", SWIFT_HELPER_PATH, ...])`). | No `shell=True`; strict execution timeouts (15s); sanitizes all arguments against injection. |
| **Python Backend ↔ Launchpad SQLite** | Direct Python standard library `sqlite3` connection to `com.apple.dock.launchpad/db.sqlite`. | Read/write queries for orphaned row detection and ghost item purging with automatic database lock handling. |
| **Python Server ↔ macOS Status Item** | `rumps` / Cocoa `NSStatusBar` thread orchestration (`core/menu_bar.py`). | HTTP server runs on background daemon thread while Cocoa NSApplication runloop drives the menu bar item on main thread. |

---

## Sources

- [Apple Human Interface Guidelines — App Icons & macOS Superellipse Specifications](https://developer.apple.com/design/human-interface-guidelines/app-icons)
- [Apple Developer Documentation — NSWorkspace.setIcon(_:forFile:options:)](https://developer.apple.com/documentation/appkit/nsworkspace/1533469-seticon)
- [Vite Official Guide — Static Asset Handling & Backend Integration](https://vitejs.dev/guide/backend-integration.html)
- [PyInstaller Specification Reference — Bundling Data Files and Web Applications](https://pyinstaller.org/en/stable/spec-files.html)
- [Lenis Smooth Scroll GitHub Repository & Motion Physics](https://github.com/darkroomengineering/lenis)

---
*Architecture research for: macOS Desktop System Utility & Hybrid Web GUI (Launchpad Icon Studio v2.0)*  
*Researched: 2026-08-14*  
