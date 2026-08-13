# Roadmap: Launchpad Icon Studio & Changer (Milestone v2.0)

**Milestone:** v2.0 — Liquid Glass UI Overhaul & Modern Vite Web Engine  
**Status:** In Progress (Roadmap Created)  
**Created:** 2026-08-14  
**Target Completion:** Milestone v2.0 Release  

---

## Milestone Overview

Milestone v2.0 transforms Launchpad Icon Studio into an agency-grade (Awwwards-tier) interactive web desktop utility. It couples a modern Vite 6 + TypeScript + Tailwind CSS v4 toolchain with deep OLED liquid glassmorphism, double-bezel concentric depth (Doppelrand), hardware-accelerated Lenis smooth scrolling, a 1024×1024 Retina squircle canvas editor, 3D live Dock simulator, and seamless Python Cocoa backend integration.

### Phase Summary

| Phase | Name | Focus | Requirements Covered | Plans | Status |
|---|---|---|---|---|---|
| **Phase 1** | **Vite Web Engine Pipeline, TypeScript Architecture & Dev Proxy** | Toolchain, build configuration, TypeScript strict mode, Nanostores state architecture, and Python backend static file serving. | `ENG-01`, `ENG-02`, `ENG-03`, `ENG-04` | 3 | Complete ✓ |
| **Phase 2** | **Liquid Dark Glass Design Tokens & Doppelrand Shell Architecture** | OLED `#050505` backdrop, radial mesh lighting, Doppelrand double-bezel containers, floating Island navigation, typography, and toast engine. | `GLAS-01`, `GLAS-02`, `GLAS-03`, `GLAS-04`, `SYST-03` | 3 | Complete ✓ |
| **Phase 3** | **Kinetic Motion & Lenis Smooth Scrolling Engine** | Inertia smooth scrolling, custom spring cubic-beziers, magnetic button physics, and GPU-safe viewport entry animations. | `MOTN-01`, `MOTN-02`, `MOTN-03` | 2 | Complete ✓ |
| **Phase 4** | **High-DPI Squircle Canvas Studio & Live Dock Simulator** | 1024×1024 Retina backing store, Apple superellipse ($n=4.5$), 1,500+ Lucide vector glyphs, ICNS/PNG export, and 3D macOS Dock simulator. | `CANV-01`, `CANV-02`, `CANV-03`, `CANV-04`, `CANV-05`, `DOCK-01`, `DOCK-02`, `DOCK-03` | 4 | Complete ✓ |
| **Phase 5** | **High-Performance App Grid, Fuzzy Search & Cloud Browser** | Virtualized application list, Fuse.js fuzzy search, 1-click NSWorkspace injection, factory restore, and macOSIcons cloud integration. | `EXPL-01`, `EXPL-02`, `EXPL-03`, `EXPL-04` | 3 | Complete ✓ |
| **Phase 6** | **AGY AI Generator Drawer & System Maintenance Hub** | Google Antigravity AI synthesis with 6 design presets, transactional SQLite Launchpad repair, and atomic Dock cache flushes. | `AGYI-01`, `AGYI-02`, `SYST-01`, `SYST-02` | 3 | Complete ✓ |
| **Phase 7** | **Developer API Playground, Polish & End-to-End Validation** | Interactive HTTP testing playground, cURL/JS/Python snippets, confetti physics, WCAG AAA compliance, and complete Pytest/Vitest validation. | `AGYI-03`, Cross-cutting validation | 3 | Complete ✓ |

---

## Phase Details

### Phase 1: Vite Web Engine Pipeline, TypeScript Architecture & Dev Proxy

**Goal:** Establish a modern Vite 6 + TypeScript + Tailwind CSS v4 build pipeline with sub-100ms HMR dev proxy and verified production static asset serving via Python `mac_icon_studio.py` and Nanostores reactive state stores.

- **Requirements Covered:** `ENG-01`, `ENG-02`, `ENG-03`, `ENG-04`
- **Dependencies:** None (Foundation phase)
- **Key Deliverables:**
  - `package.json` with Vite 6+, TypeScript 5.7+, Tailwind CSS v4, Nanostores, and Lucide dependencies.
  - `vite.config.ts` configured with relative base paths (`base: './'`), clean output directory (`web/dist` or `web/`), and `/api/*` proxy to Python backend on port 8999.
  - `tsconfig.json` with strict type checking and modern module resolution.
  - Python `mac_icon_studio.py` and `core/config.py` static directory resolution supporting both Vite dev proxy and compiled production assets.
  - Nanostores core state architecture (`src/stores/appStore.ts`, `src/stores/canvasStore.ts`, `src/stores/uiStore.ts`).

**Observable Success Criteria:**
1. Developer can run `npm run dev` with Vite proxying all `/api/*` requests to the Python backend on port 8999 with zero CORS issues.
2. Running `npm run build` generates a minified, tree-shaken static bundle in `web/dist` with relative asset paths.
3. Python backend `mac_icon_studio.py` and PyInstaller configuration `launchpad_ico.spec` successfully locate and serve compiled assets in both local development and frozen standalone binaries.
4. TypeScript compiles under strict mode with zero type errors across all Nanostores state stores.

---

### Phase 2: Liquid Dark Glass Design Tokens & Doppelrand Shell Architecture

**Goal:** Implement the foundational design tokens, deep OLED dark baseline (`#050505`), radial mesh gradient lighting, Doppelrand double-bezel concentric container hierarchy, floating island navigation, and haptic toast notification system.

- **Requirements Covered:** `GLAS-01`, `GLAS-02`, `GLAS-03`, `GLAS-04`, `SYST-03`
- **Dependencies:** Phase 1
- **Key Deliverables:**
  - `src/styles/tokens.css` & `src/styles/theme.css` with CSS custom properties for OLED surfaces, concentric radii (`--radius-outer: 2rem`, `--radius-inner: 1.625rem`), and glass specular borders.
  - `src/components/Shell/AppContainer.ts` implementing the root container with ambient radial mesh illumination and pre-rendered SVG micro-noise texture.
  - `src/components/Navigation/IslandNav.ts` detached floating navigation bar with live backend status pill, view tabs, and quick action buttons.
  - `src/components/Feedback/ToastSystem.ts` fluid glass toast notifications with haptic audio/visual indicators for success, warning, and error states.
  - Geometric typography integration (`Geist` / `Plus Jakarta Sans`) verified for WCAG AAA contrast ratio on dark glass.

**Observable Success Criteria:**
1. Root layout renders OLED `#050505` backdrop with ambient radial mesh gradients and pre-rendered SVG micro-noise texture with zero CPU rasterization overhead.
2. Main application card hierarchy strictly implements Doppelrand double-bezel concentric geometry (`rounded-[2rem]` outer container with `rounded-[calc(2rem-0.375rem)]` inner core).
3. Floating Island navigation bar renders detached from the top viewport with live backend connection status pill, active view tabs, and quick action toolbar.
4. Typography renders `Geist` / `Plus Jakarta Sans` with verified WCAG AAA contrast ratio (≥ 7:1 for text, ≥ 4.5:1 for accents) against dark glass.
5. Toast notification subsystem dispatches fluid glass toasts with haptic audio/visual indicators for system operations and error states.

---

### Phase 3: Kinetic Motion & Lenis Smooth Scrolling Engine

**Goal:** Build hardware-accelerated inertia smooth scrolling with Lenis, Apple/Linear spring cubic-bezier curves, magnetic button hover dynamics, and GPU-safe `IntersectionObserver` staggered entry reveals.

- **Requirements Covered:** `MOTN-01`, `MOTN-02`, `MOTN-03`
- **Dependencies:** Phase 2
- **Key Deliverables:**
  - `src/motion/lenis.ts` Lenis smooth scrolling lifecycle controller with RAF loop, macOS trackpad passthrough, and reduced-motion fallback.
  - `src/motion/springs.ts` physics-based spring cubic-beziers (`cubic-bezier(0.32, 0.72, 0, 1)` and `cubic-bezier(0.16, 1, 0.3, 1)`).
  - `src/motion/reveal.ts` `IntersectionObserver` staggered viewport reveal hook with zero layout shift.
  - `src/motion/magnetic.ts` magnetic cursor attraction effect for primary action buttons.
  - Scroll boundary isolation applying `data-lenis-prevent` to nested scrollable panels (`#app-list`, `#lucide-grid`, `.modal-body`).

**Observable Success Criteria:**
1. Page scrolling operates via Lenis RAF loop at 60/120 FPS with momentum physics, native trackpad passthrough, and automatic fallback for `prefers-reduced-motion`.
2. Micro-interactions and drawer transitions execute using Apple/Linear custom spring beziers (`cubic-bezier(0.32, 0.72, 0, 1)` and `cubic-bezier(0.16, 1, 0.3, 1)`).
3. Cards, grid items, and modal elements enter the viewport with staggered fade-up transforms (`translateY(12px) → 0`) via `IntersectionObserver` with zero layout reflow or jank.
4. Nested scrollable panels (`#app-list`, `#lucide-grid`, `.modal-body`) are isolated with `data-lenis-prevent` to prevent scroll hijacking.

---

### Phase 4: High-DPI Squircle Canvas Studio & Live Dock Simulator

**Goal:** Build the 512×512 Retina squircle canvas editor powered by a 1024×1024 backing store with Apple continuous superellipse geometry ($n=4.5$), 1,500+ Lucide vector glyphs, live shader controls, export engine, and real-time 3D macOS Dock simulator.

- **Requirements Covered:** `CANV-01`, `CANV-02`, `CANV-03`, `CANV-04`, `CANV-05`, `DOCK-01`, `DOCK-02`, `DOCK-03`
- **Dependencies:** Phase 3
- **Key Deliverables:**
  - `src/canvas/squircle.ts` mathematical Apple continuous superellipse ($n=4.5$, $r=0.2237 \times width$) path generator.
  - `src/canvas/renderer.ts` 1024×1024 master backing store compositor rendering solid, multi-stop gradient, glass specular, and mesh glow backgrounds.
  - `src/canvas/vectorRasterizer.ts` Lucide vector glyph parser converting SVG path data into sanitized `Path2D` vector objects.
  - `src/canvas/exporter.ts` multi-resolution `.icns` and lossless 1024×1024 PNG asset export generator.
  - `src/components/Inspector/LiveDockSimulator.ts` 3D glass shelf simulator (`perspective(600px) rotateX(16deg)`) with parabolic hover magnification, active running indicators, and live canvas mirroring.

**Observable Success Criteria:**
1. Canvas renders on a 1024×1024 Retina backing store with Apple HIG continuous superellipse curvature ($n=4.5$) clipped crisply with zero subpixel edge fuzziness.
2. User can manipulate background fills (solid, linear/radial multi-stop gradients, glass translucency, mesh glow), icon padding, specular highlight sheen, and drop shadows with 60 FPS live preview.
3. Over 1,500 Lucide vector glyphs can be searched via Fuse.js and rendered onto canvas via sanitized `Path2D` vector rasterization with customizable stroke weights.
4. User can export the rendered artwork to multi-resolution `.icns` (16x16 through 1024x1024) or lossless 1024×1024 PNG.
5. 3D macOS Sequoia Dock shelf renders live reflection, active running dots, parabolic magnification curve on hover, and instantaneous mirroring of the active canvas icon.

---

### Phase 5: High-Performance App Grid, Fuzzy Search & Cloud Browser

**Goal:** Deliver a virtualized/optimized installed application grid with sub-5ms Fuse.js fuzzy search, 1-click Cocoa NSWorkspace icon injection with automatic backup archiving, factory restore rollback, and macOSIcons 10,000+ cloud catalog integration.

- **Requirements Covered:** `EXPL-01`, `EXPL-02`, `EXPL-03`, `EXPL-04`
- **Dependencies:** Phase 4
- **Key Deliverables:**
  - `src/components/AppGrid/AppGridPanel.ts` high-performance application browser with virtualized rendering and category filters (All, Custom, Native, Running).
  - `src/components/AppGrid/FuzzySearch.ts` client-side Fuse.js fuzzy search indexer providing sub-5ms query response with typo tolerance.
  - `src/services/iconInjector.ts` 1-click icon injection workflow with automatic timestamped backup creation in `~/.mac_icon_backups/`.
  - `src/services/iconRestore.ts` 1-click factory default rollback restoring native macOS bundle icons.
  - `src/components/Drawers/CloudBrowserDrawer.ts` macOSIcons 10,000+ cloud search drawer with multi-resolution `.icns` priority downloading and disk caching.

**Observable Success Criteria:**
1. Scanned applications in `/Applications`, `~/Applications`, and `/System/Applications` render with status badges (Custom, Native, Running) and instant client-side fuzzy filtering (<5ms query time).
2. 1-click icon injection replaces target app icon via Swift/NSWorkspace bridge, creates timestamped backup in `~/.mac_icon_backups/`, and displays haptic confirmation without UI freezing.
3. 1-click factory restore reliably reverts customized apps to original factory icons and purges cached overrides.
4. macOSIcons cloud browser queries the 10,000+ online repository with multi-resolution `.icns` priority downloading, local disk caching, and direct 1-click injection.

---

### Phase 6: AGY AI Generator Drawer & System Maintenance Hub

**Goal:** Construct the Google Antigravity (AGY) AI icon generation drawer with 6 aesthetic presets and real-time synthesis progress, paired with a system maintenance hub for transactional SQLite Launchpad ghost cleanup and atomic Dock/Finder cache flushes.

- **Requirements Covered:** `AGYI-01`, `AGYI-02`, `SYST-01`, `SYST-02`
- **Dependencies:** Phase 5
- **Key Deliverables:**
  - `src/components/Drawers/AgyDrawer.ts` Google Antigravity AI icon synthesis drawer with 6 curated design presets (SaaS Glass, 3D Clay, Minimalist Vector, Cyberpunk, Retro Pixel, Neumorphic).
  - `src/stores/agyStore.ts` reactive store managing generation status, prompt refinement suggestions, and instant canvas loading.
  - `src/components/Drawers/SystemMaintenanceDrawer.ts` Launchpad database maintenance panel with transactional SQLite ghost cleaner and orphaned bundle record purge.
  - `src/services/systemDoctor.ts` 1-click atomic macOS icon cache refresh (`killall Dock Finder` + `com.apple.iconservices.store` purge) with safety guarantees.

**Observable Success Criteria:**
1. AGY AI generator drawer allows prompt authoring with 6 curated design presets (SaaS Glass, 3D Clay, Minimalist Vector, Cyberpunk, Retro Pixel, Neumorphic) and live status streaming.
2. Generated AI icon artifacts can be loaded directly onto the 512×512 Squircle canvas or injected into target applications in 1 click.
3. Launchpad SQLite maintenance runs parameterized transactional cleanup to eliminate ghost/orphaned bundle records with safety rollback.
4. 1-click atomic macOS icon cache refresh (`killall Dock Finder` + `com.apple.iconservices.store` purge) executes without display flickering loops.

---

### Phase 7: Developer API Playground, Polish & End-to-End Validation

**Goal:** Build the interactive Developer API Playground drawer with live HTTP testing and cURL/JS/Python snippets, integrate confetti micro-celebrations, verify WCAG 4.5:1 contrast, and validate all 149+ Pytest and Vitest test suites.

- **Requirements Covered:** `AGYI-03`, Cross-cutting validation, accessibility & automated testing
- **Dependencies:** Phase 6
- **Key Deliverables:**
  - `src/components/Drawers/ApiPlaygroundDrawer.ts` interactive REST API testing console with endpoint selector, parameter editor, response viewer, and copyable cURL/JS/Python snippets.
  - `src/effects/celebration.ts` GPU-accelerated canvas-confetti particle physics dispatch on successful icon injection or database repair.
  - Comprehensive Vitest unit test suite covering state stores, squircle geometry math, Lucide vector parsing, and fuzzy search.
  - End-to-end integration validation across all 149+ Pytest backend suites and web studio HTTP endpoints.
  - Accessibility and performance audit verifying WCAG AAA contrast, keyboard tab indexing, and 60/120 FPS animation budgets.

**Observable Success Criteria:**
1. Developer API Playground drawer exposes all backend REST endpoints (`/api/apps`, `/api/set-icon`, `/api/restore-icon`, `/api/clean-launchpad`, `/api/refresh-cache`, `/api/ai-generate`) with interactive parameter forms, live response inspector, and copyable cURL/JavaScript snippets.
2. Canvas-Confetti particle physics dispatch on successful icon injection and Launchpad repair with GPU acceleration.
3. Web UI passes WCAG AAA accessibility audit with keyboard navigation, aria-labels, and high contrast compliance.
4. 100% of existing 149 Pytest suites and new Vitest frontend unit/integration tests pass cleanly.

---

## Complete Requirements Traceability Matrix

| Requirement ID | Requirement Description | Target Phase | Status |
|---|---|---|---|
| **ENG-01** | Vite HMR dev server proxying `/api/*` to Python backend on port 8999 | Phase 1 | Pending |
| **ENG-02** | Optimized, minified production build (`npm run build`) to `web/dist` with relative paths | Phase 1 | Pending |
| **ENG-03** | Python `mac_icon_studio.py` and `launchpad_ico.spec` static serving compatibility | Phase 1 | Pending |
| **ENG-04** | TypeScript strict mode and Nanostores reactive state store architecture | Phase 1 | Pending |
| **GLAS-01** | Dark Liquid Glass UI with OLED `#050505` backdrop and ambient radial mesh lighting | Phase 2 | Pending |
| **GLAS-02** | Doppelrand double-bezel concentric card architecture (`rounded-[2rem]` / inner core) | Phase 2 | Pending |
| **GLAS-03** | Floating Island navigation bar with live connection pill and quick action toolbar | Phase 2 | Pending |
| **GLAS-04** | Geometric grotesk typography (`Geist` / `Plus Jakarta Sans`) with WCAG AAA contrast | Phase 2 | Pending |
| **SYST-03** | Toast notification subsystem with haptic audio/visual indicators and feedback | Phase 2 | Pending |
| **MOTN-01** | Lenis inertia smooth scrolling with RAF loop and `prefers-reduced-motion` support | Phase 3 | Pending |
| **MOTN-02** | Apple/Linear spring cubic-beziers (`cubic-bezier(0.32, 0.72, 0, 1)`) | Phase 3 | Pending |
| **MOTN-03** | Staggered GPU-safe `IntersectionObserver` viewport entry animations | Phase 3 | Pending |
| **CANV-01** | 1024×1024 Retina backing store with Apple HIG continuous superellipse ($n=4.5$) | Phase 4 | Pending |
| **CANV-02** | Customizable background fills (solid, linear/radial gradients, glass, mesh glow) | Phase 4 | Pending |
| **CANV-03** | 1,500+ Lucide vector glyph search and sanitized `Path2D` vector rasterization | Phase 4 | Pending |
| **CANV-04** | Live adjustment for icon padding, shadow softness, specular sheen, and borders | Phase 4 | Pending |
| **CANV-05** | Multi-resolution `.icns` and lossless 1024×1024 PNG export engine | Phase 4 | Pending |
| **DOCK-01** | Realistic 3D macOS Sequoia glass Dock shelf with active running indicators | Phase 4 | Pending |
| **DOCK-02** | Parabolic Dock hover magnification curve with smooth spring damping physics | Phase 4 | Pending |
| **DOCK-03** | Real-time active canvas icon mirroring and drag/assign preview in Dock simulator | Phase 4 | Pending |
| **EXPL-01** | Installed app grid with sub-5ms Fuse.js fuzzy search, category filters, and status badges | Phase 5 | Pending |
| **EXPL-02** | 1-click icon injection via NSWorkspace with automatic backup archiving | Phase 5 | Pending |
| **EXPL-03** | 1-click factory restore rollback restoring native bundle icons | Phase 5 | Pending |
| **EXPL-04** | macOSIcons cloud browser (10,000+ icons) with multi-DPI `.icns` priority downloading | Phase 5 | Pending |
| **AGYI-01** | AGY AI icon generation engine with 6 curated design presets | Phase 6 | Pending |
| **AGYI-02** | AI Generator drawer with live progress streaming and prompt refinement suggestions | Phase 6 | Pending |
| **SYST-01** | Transactional SQLite Launchpad database cleanup for ghost/orphaned records | Phase 6 | Pending |
| **SYST-02** | 1-click atomic macOS icon cache refresh (`killall Dock Finder`) | Phase 6 | Pending |
| **AGYI-03** | Developer API Playground drawer with live HTTP testing and cURL/JS/Python snippets | Phase 7 | Pending |

**Coverage:** 29 of 29 requirements mapped (100% coverage).
