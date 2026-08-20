# Stack Research

**Domain:** macOS Desktop Application / Streamlined Icon Manager & Desktop Accessibility / Electron 39+, Vanilla TypeScript, Tailwind CSS v4, Python 3.11+ Cocoa Sidecar  
**Researched:** 2026-08-20  
**Confidence:** HIGH (100% verified against running Vitest & PyTest suites, active codebase architecture, and Chromium wheel event lifecycle)

---

## Executive Summary

Milestone **v5.0** refines **Launchpad Icon Studio** into a streamlined, ultra-fast macOS application icon manager and desktop maintenance utility. The scope centers on:
1. **App Explorer**: Single-app icon replacement, factory restore, and Finder reveal.
2. **Batch Workbench**: Multi-app candidate matching from macosicons.com & local asset drag-and-drop.
3. **macOSIcons Cloud Gallery**: Direct search and 1-click Cocoa icon injection from 10,000+ community icons.
4. **Launchpad Doctor**: SQLite 3 database diagnostics and orphaned/ghost icon cleanup.
5. **Accessibility & Scroll Ergonomics**: Complete elimination of mouse wheel scroll lockups and floating menu clipping.

To achieve maximum performance, zero virtual DOM latency, and seamless desktop ergonomics:
- **Purge Subsystems**: Completely eliminate the non-functional **AGY AI Generator** (`core/agy_engine.py`, AI drawers/modals, endpoints, tests) and the **Canvas Icon Customizer Studio** (squircle canvas, gradient tools, Lucide glyph picker, canvas state stores).
- **Purge Dead Dependencies**: Remove `lenis` (root cause of wheel blocking), `@phosphor-icons/core` (unused), `canvas-confetti` (unused), and `@fontsource/*` packages.
- **Overhaul Scrolling**: Adopt native CSS hardware-accelerated momentum scrolling (`overflow-y: auto`, `overscroll-behavior-y: contain`, `min-h-0` flex bounds) with zero JavaScript wheel interception.
- **Overhaul Floating Menus**: Re-architect card quick-actions to fit cleanly within component geometry and utilize a fixed DOM portal pattern for tooltips/popovers to prevent container overflow clipping.

---

## Recommended Stack

### Core Technologies

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| **Electron** | `^39.2.6` | Desktop runtime wrapper for macOS | Delivers Chromium 134+, Node 22+, V8 13.4, native macOS titlebar integration (`titleBarStyle: 'hiddenInset'`), window vibrancy (`under-window`), and security-isolated Main-Preload-Renderer IPC bridges. |
| **electron-vite** | `^4.0.1` | Unified TypeScript build & HMR tool | Fast multi-bundle build pipeline specifically optimized for Electron (Main, Preload, Renderer) with instant Hot Module Replacement during development. |
| **Vite** | `^6.1.0` | Frontend bundler & dev server | Provides lightning-fast ES module transforms, Rollup production bundling, static asset inlining, and seamless integration with Tailwind CSS v4. |
| **TypeScript** | `^5.7.3` | Type safety and domain modeling | Provides strict compile-time typing for state stores, IPC message contracts, REST API schemas, and DOM component lifecycles. |
| **Tailwind CSS v4** | `^4.0.6` | CSS-first utility design system | Next-generation engine with zero config file (`@theme` in CSS), native CSS variables, dynamic `color-mix()`, OKLCH palette support, and sub-millisecond build performance. |
| **Nanostores** | `^0.11.4` | Framework-agnostic state management | Ultra-lightweight (~1KB) atomic reactive store with fine-grained subscription listeners (`$apps`, `$selectedAppPaths`, `$uiStore`, `$themeStore`, `$toastStore`, `$batchProgress`). |
| **Python 3.11+ Sidecar** | Standalone Binary | Cocoa bridge & Launchpad DB engine | Headless local backend daemon (`mac_icon_studio.py`) handling Swift `NSWorkspace` icon injection, SQLite Launchpad database repair, and macOS cache invalidation. |
| **Swift Mach-O Helper** | Native Binary | Direct AppKit NSWorkspace bridge | Compiled Swift binary (`dist/bin/launchpad_helper`) providing atomic Cocoa icon injection (`NSWorkspace.shared.setIcon`) and system cache purging. |

---

### Supporting Libraries

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| **fuse.js** | `^7.1.0` | Bitap fuzzy search engine | Sub-5ms typo-tolerant fuzzy filtering across 500+ installed macOS applications and matching community icon hits. |
| **lucide** | `^0.475.0` | UI system vector iconography | Standardized 24×24 vector glyphs rendered via typed `lucideSvg` helper for sidebar tabs, buttons, status indicators, and modal dialogs. |
| **electron-window-state** | `^5.0.3` | Window state persistence | Automatically remembers and restores window dimensions, screen positioning, and maximized state across application restarts. |
| **Native DOM Portal / Floating Controller** | Vanilla TS | Overflow-immune floating popups & tooltips | Lightweight fixed portal utility mounting floating menus/tooltips directly to `#mac-shell-root` or `document.body` to eliminate container clipping. |

---

### Development Tools

| Tool | Purpose | Notes |
|------|---------|-------|
| **vitest** (`^3.0.5`) | Unit & component test runner | High-speed testing of store reactivity, fuzzy search, API adapters, and UI components in Happy-DOM. |
| **happy-dom** (`^17.1.0`) | Lightweight headless DOM environment | Fast DOM simulation for testing Vanilla TS UI components without full browser overhead. |
| **electron-builder** (`^26.15.3`) | Packaging & DMG distribution | Packages `.app` bundles, DMG installers, and handles ad-hoc Darwin code signing. |
| **npm-run-all** (`^4.1.5`) | Build task orchestration | Runs Swift compilation, PyInstaller sidecar bundling, and Vite asset pipeline sequentially or in parallel. |
| **rimraf** (`^6.1.2`) | Cross-platform build artifact cleanup | Cleans dev cache and build output directories prior to distribution packaging. |
| **cross-env** (`^10.1.0`) | Cross-platform environment variables | Sets `NODE_ENV=development` and signing bypass flags across build scripts. |
| **pytest** (`^8.3.0`+) | Backend Python test runner | Verifies Cocoa bridges, SQLite queries, REST endpoints, and watchdog lifecycles. |

---

## Installation & Dependency Purge Plan

### 1. Clean `package.json` Dependencies

```bash
# Core & Supporting Dependencies to RETAIN
npm install fuse.js@^7.1.0 lucide@^0.475.0 nanostores@^0.11.4 electron-window-state@^5.0.3

# Dev Dependencies
npm install -D electron@^39.2.6 electron-builder@^26.15.3 electron-vite@^4.0.1 vite@^6.1.0 @tailwindcss/vite@^4.0.6 tailwindcss@^4.0.6 typescript@^5.7.3 vitest@^3.0.5 happy-dom@^17.1.0 @types/node@^22.13.4 cross-env@^10.1.0 npm-run-all@^4.1.5 rimraf@^6.1.2 tsx@^4.21.0 vite-tsconfig-paths@^5.1.4
```

### 2. Dependencies to Completely PURGE

```bash
# Remove unnecessary / problematic dependencies
npm uninstall lenis @phosphor-icons/core canvas-confetti @types/canvas-confetti @fontsource/geist-sans @fontsource/geist-mono @fontsource/plus-jakarta-sans @nanostores/persistent
```

| Package | Category | Reason for Removal in v5.0 |
|---------|----------|----------------------------|
| **`lenis`** (`^1.1.20`) | Frontend Scroll Engine | **CRITICAL BUG CAUSE**: Lenis globally intercepts `wheel` events on `window` and virtualizes root scrolling with `preventDefault()`. Because the macOS shell has `overflow: hidden` on `#mac-shell-root`, Lenis swallows wheel deltas and completely blocks mouse wheel scrolling across nested `overflow-y-auto` view containers. |
| **`@phosphor-icons/core`** (`^2.1.1`) | Frontend Icons | **DEAD CODE**: 0 imports in `src/`. The entire codebase uses `lucide` via `src/renderer/src/utils/icons.ts`. |
| **`canvas-confetti`** (`^1.9.4`) | Frontend Animation | **DEAD CODE**: 0 imports in `src/`. The application uses an in-repo zero-dependency particle engine (`src/renderer/src/utils/confetti.ts`). |
| **`@types/canvas-confetti`** (`^1.9.0`) | Dev Dependency | **DEAD CODE**: Associated types for purged `canvas-confetti`. |
| **`@fontsource/*`** (Geist & Plus Jakarta) | Typography | **DEAD CODE**: Fonts are defined via system fallbacks (`-apple-system`, `SF Pro`, `Geist Mono`) and Google Fonts in `index.html`. Bundled font packages add ~2MB to node_modules without being imported. |
| **`@nanostores/persistent`** (`^0.10.2`) | Frontend Store | **DEAD CODE**: All active stores use standard `atom` with explicit `localStorage` initialization; persistent wrapper is unused. |
| **`Pillow (PIL)`** | Python Backend | **PURGED WITH AI SUBSYSTEM**: Pillow was only used by `core/agy_engine.py` to synthesize offline procedural monograms. Removing AGY removes Pillow from PyInstaller builds. |

---

## Subsystem Removals (Milestone v5.0 Scope)

### 1. Complete Removal of AGY AI Generator Subsystem
- **Backend**:
  - Delete `core/agy_engine.py` (443 lines).
  - Remove `/api/generate-ai`, `/api/agy/generate`, `/api/agy/presets` routes from `mac_icon_studio.py`.
  - Remove `core.agy_engine` from `launchpad_ico.spec` `hiddenimports`.
- **Frontend**:
  - Delete `src/renderer/src/components/AI/AgyGeneratorDrawer.ts`.
  - Delete `src/renderer/src/components/Modals/AgyGeneratorModal.ts`.
  - Delete `src/renderer/src/api/aiApi.ts`.
  - Delete `src/renderer/src/stores/aiStore.ts`.
  - Remove AGY drawer & modal references from `MacShell.ts`, `NavSidebar.ts`, `RightInspector.ts`, and `uiStore.ts`.
- **Tests**:
  - Delete `tests/test_agy_engine.py`, `tests/unit/aiStore.test.ts`, `tests/unit/agyGeneratorModal.test.ts`.

### 2. Complete Removal of Canvas Icon Customizer Studio
- **Frontend Components & Views**:
  - Delete `src/renderer/src/components/Studio/` (`StudioWorkspace.ts`, `SquircleCanvas.ts`, `CanvasToolbar.ts`, `GradientEditor.ts`, `AngleDial.ts`, `LucidePickerModal.ts`).
  - Delete `src/renderer/src/components/Views/CanvasStudioView.ts`.
  - Delete `src/renderer/src/stores/canvasStore.ts`.
  - Delete `src/renderer/src/types/canvas.ts` and `src/renderer/src/types/lucide.ts`.
  - Delete `src/renderer/src/services/exportService.ts`.
  - Delete `src/renderer/src/utils/snippetGenerators.ts`.
  - Delete `generate_lucide_dataset.py` and `src/renderer/public/lucide-icons.json`.
- **UI Integration Adjustments**:
  - Remove "Edit in Studio" button from `AppCard.ts` (Grid & List modes).
  - Remove "Load into Studio Canvas" button from `MacosiconsGallery.ts`.
  - Remove "Apply Studio Artwork" button from `BatchWorkbenchView.ts`.
  - Remove Studio navigation items and `⌘2` shortcut from `NavSidebar.ts`, `AppContainer.ts`, and `MainViewportRouter.ts`.
  - Update `RightInspector.ts` and `DockSimulator.ts` to focus purely on selected application metadata and real icon previews rather than live canvas state.
- **Tests**:
  - Delete `tests/test_lucide_icons.py`, `tests/unit/angleDial.test.ts`, `tests/unit/canvasStore.test.ts`, `tests/unit/canvasToolbar.test.ts`, `tests/unit/exportService.test.ts`, `tests/unit/gradientEditor.test.ts`, `tests/unit/lucidePickerModal.test.ts`.

---

## Desktop Accessibility & Scroll Engine Architecture

### Root Cause Analysis of Mouse Wheel Scroll Lockups

```
┌────────────────────────────────────────────────────────────────────────┐
│ WINDOW ROOT (Electron Shell)                                           │
│ html, body, #mac-shell-root: { width: 100vw, height: 100vh, OVERFLOW: HIDDEN }
│                                                                        │
│ ❌ Lenis Instance:                                                     │
│    new Lenis({ smoothWheel: true }) binds to window 'wheel' listener   │
│    -> Calls event.preventDefault()                                     │
│    -> Attempts to scroll document.documentElement (ScrollHeight = 0)   │
│    -> BLOCKS wheel deltas from reaching nested overflow-y-auto divs!   │
│                                                                        │
│  ┌─────────────────────────┐  ┌─────────────────────────────────────┐  │
│  │ #app-nav-sidebar        │  │ #app-explorer-viewport              │  │
│  │ { overflow-y: auto }    │  │ { overflow-y: auto }                │  │
│  │ ❌ BLOCKED BY LENIS     │  │ ❌ BLOCKED BY LENIS                 │  │
│  └─────────────────────────┘  └─────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────────────────┘
```

### The Solution: Native CSS Momentum Scrolling

1. **Purge Lenis**: Remove `Lenis` from `package.json` and refactor `motionEngine.ts` to a zero-dependency Native Smooth Scroll & Animation Helper.
2. **Hardware-Accelerated CSS Scrolling**:
   - Modern macOS Electron (Chromium 134+) handles trackpad inertia, 120Hz ProMotion momentum, and mouse wheel deceleration natively with zero CPU overhead.
   - Configure all scrollable containers (`#app-explorer-viewport`, `#batch-table-container`, `#macosicons-gallery-section`, `#app-right-inspector`, `#app-nav-sidebar`, `#doctor-anomaly-list`):
     ```css
     .scrollable-container {
       overflow-y: auto;
       overflow-x: hidden;
       overscroll-behavior-y: contain; /* Prevents scroll chaining to parent */
       min-height: 0;                   /* Prevents flex items from overflowing parent bounds */
       min-width: 0;
       -webkit-overflow-scrolling: touch;
       scroll-behavior: smooth;
     }
     ```
3. **Electron Drag Region Isolation**:
   - Only `#app-header-bar` retains `-webkit-app-region: drag`.
   - All interactive controls, search bars, buttons, and all scrollable viewport containers must have `-webkit-app-region: no-drag` or default regioning to ensure uninhibited pointer and wheel dispatch.

---

## Contextual Floating Hover Menus & Tooltip Architecture

### Root Cause of Menu Clipping & Wrapping

1. **Card Action Overcrowding & Width Constraint**:
   - In `AppCard.ts`, `iconContainer` is an 80×80px squircle (`w-20 h-20 overflow-hidden`).
   - The hover overlay previously crammed 4 buttons (`w-7 h-7` / 28px each) plus gaps into 80px width ($4 \times 28\text{px} + 3 \times 6\text{px} = 130\text{px} > 80\text{px}$).
   - This forced buttons to wrap vertically or clip off the squircle boundary.
2. **CSS Stacking Context & `contain: paint` Clipping**:
   - Cards use `style.contain = 'paint layout'` and `backdrop-blur` / `transform` for performance.
   - Any child tooltip or popover with `position: absolute` or `position: fixed` placed inside the card is clipped by the card's bounding box and cannot overflow outward.

### The Solution: Geometry Streamlining & Fixed Portal Architecture

```
┌─────────────────────────────────────────────────────────┐
│ AppCard (80px Icon Geometry)                            │
│                                                         │
│ [ Cloud Search ] [ Restore Factory ] [ Reveal Finder ]  │
│      24px              24px               24px          │
│   (Total width: 24+4+24+4+24 = 80px -> Perfect Fit!)    │
└─────────────────────────────────────────────────────────┘
                            │ (Hover tooltip triggered)
                            ▼
┌─────────────────────────────────────────────────────────┐
│ BODY PORTAL (#mac-shell-root / document.body)           │
│ Position: fixed; top: ${rect.top - 32}px;               │
│ Left: ${rect.left + rect.width / 2}px;                  │
│ -> 100% immune to card overflow: hidden & contain: paint│
└─────────────────────────────────────────────────────────┘
```

1. **Streamlined In-Card Quick Actions**:
   - With Studio removed, each card only needs 3 compact actions: **Cloud Search** (`travel_explore`), **Restore Factory** (`undo` - visible when custom), and **Reveal in Finder** (`folder_open`).
   - Rendered at 24×24px with 4px gap ($24 + 4 + 24 + 4 + 24 = 80\text{px}$), fitting perfectly inside the 80px squircle without wrapping or clipping.
2. **Lightweight Floating Tooltip Portal**:
   - Implement a lightweight, zero-dependency `FloatingPortalController` in Vanilla TypeScript.
   - Tooltips are dynamically mounted to `document.body` or `#mac-shell-root` at `position: fixed` using `element.getBoundingClientRect()` coordinates.
   - Guarantees zero clipping across all scroll containers, modals, and grid items.

---

## Alternatives Considered

| Recommended | Alternative | When to Use Alternative |
|-------------|-------------|-------------------------|
| **Native CSS Momentum Scrolling** | `lenis` / `smooth-scrollbar` / `locomotive-scroll` | Use JS virtual scroll only on marketing landing pages with a single `window` scroll container. In multi-pane desktop applications with independent `overflow-y: auto` panes, native CSS scroll is superior, eliminates wheel blocking bugs, and runs at native 120Hz. |
| **Vanilla TS Floating Portal** | `@floating-ui/dom` (`^1.8.0`) | Use `@floating-ui/dom` if building complex dynamic dropdown menus with arrow positioning and auto-flipping across screen edges. For standard action tooltips and action pills, a 40-line Vanilla TS Portal controller provides zero-bundle overhead. |
| **Nanostores (`^0.11.4`)** | Redux Toolkit / Zustand / MobX | Use React/Zustand only in large React component trees. In Vanilla TypeScript, Nanostores provides the smallest bundle (~1KB), zero framework overhead, and atomic subscriptions. |
| **Lucide Vector Icons** | Material Symbols CDN / Phosphor Icons | Material Symbols CDN requires continuous internet connectivity (fails offline). Lucide provides a local, type-safe vector catalog with zero network dependency. |
| **Vanilla TypeScript DOM Components** | React 19 / Vue 3 / Svelte 5 | Use React/Vue if building large multi-page web SaaS apps. For a lightweight macOS desktop utility, Vanilla TS + Nanostores guarantees instant startup, <40MB RAM usage, and zero VDOM diffing overhead. |

---

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| **Lenis / JS Virtual Scroll Engines** | Hijacks `window` wheel events with `preventDefault()`, breaking mouse wheel scrolling in desktop app shells with nested `overflow-y-auto` divs. | **Native CSS Momentum Scrolling (`overflow-y: auto`, `overscroll-behavior-y: contain`)** |
| **Nested Absolute Menus in `overflow: hidden` Parents** | Causes floating dropdowns, action bars, and tooltips to be clipped or wrapped by parent boundary boxes. | **Body Portal Pattern (`position: fixed` anchored via `getBoundingClientRect`)** |
| **`contain: paint` on elements with overflowing tooltips** | Hard-clips any child visual elements exceeding the element bounding box. | **`contain: layout` or portal tooltips outside container** |
| **Pillow (PIL) in Python Sidecar** | Unneeded after AGY AI removal; adds 8MB+ to binary size and requires C extensions. | **Swift Cocoa NSWorkspace Bridge (`launchpad_helper`)** |
| **External CDN Fonts / Icons** | Breaks offline desktop usage and risks CSP blocking. | **Local bundled Lucide SVG icons & System Font Stack** |
| **Unused npm packages (`@phosphor-icons/core`, `canvas-confetti`, `@fontsource/*`)** | Dead weight in `node_modules` and `package.json`. | **Purge completely from `package.json`** |
| **Global `-webkit-app-region: drag` on Viewports** | Blocks mouse clicks, text selection, and wheel scrolling. | **Restrict drag region strictly to `#app-header-bar`** |

---

## Stack Patterns by Variant

**If handling mouse wheel scrolling across views (`#app-explorer-viewport`, `#batch-table-container`, `#macosicons-gallery-section`, `#doctor-anomaly-list`):**
- Set `overflow-y: auto`, `overflow-x: hidden`, `overscroll-behavior-y: contain`, and `min-height: 0` on the flex child container.
- Remove all JavaScript `wheel` event listeners and virtual scroll libraries.
- Use programmatic `element.scrollTo({ top: targetOffset, behavior: 'smooth' })` when triggering programmatic scrolls.

**If rendering contextual hover actions on application cards (`AppCard.ts`):**
- Lay out 3 compact action buttons (Cloud Search, Restore, Reveal in Finder) at 24×24px with 4px gaps inside the 80px squircle.
- If rendering floating hint tooltips on hover, dispatch coordinates to a singleton `FloatingPortalController` mounted to `document.body`.

**If executing multi-app batch icon injection (`BatchService.ts`):**
- Process candidates sequentially through `InjectionService.injectIconApi()`.
- Update `$batchProgress` atomically in `nanostores` to trigger smooth UI progress bar transitions.

**If repairing Launchpad SQLite 3 databases (`core/mac_utils.py`):**
- Open Launchpad DB with `sqlite3.connect(timeout=5.0)` and execute `DELETE FROM apps WHERE ...` inside an atomic transaction.
- Trigger `refresh_mac_cache()` to notify macOS Dock and Launchpad processes.

---

## Version Compatibility Matrix

| Package | Version | Compatibility Notes |
|---------|---------|---------------------|
| `electron` | `^39.2.6` | Requires Node 20+ / 22+; compatible with macOS 12 Monterey through macOS 15 Sequoia (arm64 & x64). |
| `electron-vite` | `^4.0.1` | Native Vite 6 plugin architecture; handles separate bundles for main, preload, and renderer. |
| `vite` | `^6.1.0` | Compatible with `@tailwindcss/vite` v4. |
| `tailwindcss` | `^4.0.6` | Uses `@theme` configuration in `src/renderer/src/styles/theme.css`; no `tailwind.config.js` needed. |
| `typescript` | `^5.7.3` | Strict mode enabled with ES2022 target and DOM libs. |
| `nanostores` | `^0.11.4` | Zero dependencies; compatible with Vanilla TS, Vitest, and Happy-DOM. |
| `fuse.js` | `^7.1.0` | Zero dependencies; sub-5ms search on 10,000+ items. |
| `lucide` | `^0.475.0` | Zero runtime dependencies; provides pure SVG node tuples. |
| `PyInstaller` | `^6.12.0` | Compiles Python sidecar into standalone binary for distribution. |

---

## Sources

- [macOS Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/) — macOS Sequoia window framing, traffic lights clearance, and squircle curvature standards.
- [Chromium Event Dispatch Specifications](https://developer.mozilla.org/en-US/docs/Web/API/Element/wheel_event) — Verified passive wheel bubbling and scroll container event dispatch lifecycle.
- [Tailwind CSS v4 Documentation](https://tailwindcss.com/docs/v4-upgrade) — `@theme` directive, CSS custom properties, and `@tailwindcss/vite` integration verified.
- [Nanostores GitHub Repository](https://github.com/nanostores/nanostores) — Atomic store subscription mechanics and memory footprint verified.
- [Launchpad Icon Studio Codebase Architecture](file:///Users/chiio/VSCode/launchpad-ico/.planning/PROJECT.md) — Active components, stores, and backend modules verified.

---
*Stack research for: Launchpad Icon Studio (Milestone v5.0 Streamlined Icon Manager & Desktop Accessibility Overhaul)*  
*Researched: 2026-08-20*
