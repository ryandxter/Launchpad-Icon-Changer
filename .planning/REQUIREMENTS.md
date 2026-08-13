# Requirements: Launchpad Icon Studio & Changer (Milestone v2.0)

**Defined:** 2026-08-14  
**Core Value:** Seamless, reliable, and visually stunning macOS application icon injection, generation, and Launchpad customization with zero desktop glitching or cache corruption.

---

## Milestone v2.0 Requirements

### 1. Modern Vite Build Engine & Development Workflow (ENG)
- [x] **ENG-01**: User/Developer can run `npm run dev` with Vite HMR dev server proxying `/api/*` and assets transparently to Python backend on port 8999.
- [x] **ENG-02**: System builds optimized, minified production assets (`npm run build`) directly to `web/dist` with relative paths (`base: './'`).
- [x] **ENG-03**: Python `mac_icon_studio.py` and `launchpad_ico.spec` seamlessly serve `web/dist` in production and standalone executable binaries.
- [x] **ENG-04**: TypeScript and Nanostores reactive state stores provide sub-millisecond decoupled state updates across components.

### 2. Liquid Dark Glass Design System (GLAS)
- [x] **GLAS-01**: User experiences an agency-grade (Awwwards-tier) Dark Liquid Glass UI with OLED `#050505` background and ambient radial mesh gradient illumination.
- [x] **GLAS-02**: All major containers and cards use the "Double-Bezel" (Doppelrand) nested architecture (`rounded-[2rem]` outer shell with `rounded-[calc(2rem-0.375rem)]` inner core).
- [x] **GLAS-03**: Floating Island navigation bar detached from top with live connection status pill, view tabs, and quick action toolbar.
- [x] **GLAS-04**: Typography uses modern geometric grotesk font stacks (`Geist` / `Plus Jakarta Sans`) with WCAG AAA contrast ratio on dark glass.

### 3. Kinetic Motion & Lenis Smooth Scrolling (MOTN)
- [x] **MOTN-01**: User experiences butter-smooth momentum scrolling via Lenis with hardware-accelerated RAF loop and `prefers-reduced-motion` support.
- [x] **MOTN-02**: All transitions and spring animations use Apple/Linear custom cubic-beziers (`cubic-bezier(0.32, 0.72, 0, 1)` and `cubic-bezier(0.16, 1, 0.3, 1)`).
- [x] **MOTN-03**: Cards and list items enter with staggered GPU-safe fade-up animations triggered via `IntersectionObserver` with zero layout shift.

### 4. 512x512 Squircle Studio & Retina Canvas Engine (CANV)
- [x] **CANV-01**: Canvas operates on a crisp 1024×1024 Retina backing store rendered to a 512×512 display surface with Apple HIG continuous superellipse curvature ($n=4.5$).
- [x] **CANV-02**: User can customize background fills (solid colors, multi-stop linear/radial gradients, glass translucency, mesh glow).
- [x] **CANV-03**: User can search and embed from 1,500+ bundled Lucide vector glyphs rendered crisply via `Path2D` vector parsing.
- [x] **CANV-04**: User can adjust icon padding, shadow softness, bevel highlight sheen, and border strokes with live preview.
- [x] **CANV-05**: User can export rendered designs directly to multi-resolution `.icns` or 1024×1024 lossless PNG.

### 5. Interactive 3D Live macOS Dock Simulator (DOCK)
- [x] **DOCK-01**: User can view a realistic macOS Sequoia glass Dock shelf with active application running indicators and dynamic reflection.
- [x] **DOCK-02**: Dock simulator features parabolic magnification curve on hover with smooth spring damping physics.
- [x] **DOCK-03**: User can drag or assign customized icons directly into the live Dock simulation to preview contextual appearance before system injection.

### 6. App Grid Explorer & Cloud Browser (EXPL)
- [x] **EXPL-01**: User can browse scanned installed applications with instant client-side fuzzy search, category filters, and custom icon status badges.
- [x] **EXPL-02**: User can perform 1-click icon injection with automatic backup archiving (`~/.mac_icon_backups/`).
- [x] **EXPL-03**: User can restore factory default application icons with 1-click rollback.
- [x] **EXPL-04**: User can search `macosicons.com` cloud library (10,000+ icons) with multi-resolution `.icns` priority downloading and disk caching.

### 7. AGY AI Generator Drawer & Developer API Playground (AGYI)
- [x] **AGYI-01**: User can generate custom icons using Google Antigravity (AGY) AI engine with 6 curated design presets (SaaS Glass, 3D Clay, Minimalist Vector, Cyberpunk, Retro Pixel, Neumorphic).
- [x] **AGYI-02**: AI Generator drawer features real-time generation progress, instant canvas loading, and prompt refinement suggestions.
- [x] **AGYI-03**: Developer API Playground provides an interactive HTTP testing drawer for all backend REST endpoints with live payload formatting and copyable cURL snippets.

### 8. System Launchpad SQLite Repair & Cache Purge Engine (SYST)
- [x] **SYST-01**: User can execute transactional SQLite Launchpad database cleanup to purge ghost icons and orphaned bundle records.
- [x] **SYST-02**: User can perform a 1-click atomic macOS icon cache refresh (`killall Dock Finder`) without blinking or screen flash loops.
- [x] **SYST-03**: System provides toast notifications with haptic audio/visual feedback for all system operations and error states.

---

## Future Requirements (v2.x / v3.0)
- **FUT-01**: Custom SVG path import and node editing directly on canvas.
- **FUT-02**: Automated batch icon styling applying consistent theme across 50+ selected apps.
- **FUT-03**: Menubar mini-studio floating popover widget.

---

## Out of Scope
| Feature | Reason |
|---|---|
| SIP System File Tampering | Modifying `/System/Applications` requires disabling SIP, which compromises macOS security. Handled via alias wrapper or non-destructive overlay. |
| Heavy SSR / Multi-MB Node Daemon | The app is a lightweight local desktop tool; must stay lightning-fast with zero background CPU/memory drain. |
| Raw SQL Injection Console | Direct arbitrary SQL execution risks database corruption; only vetted, parameterized SQLite queries are exposed. |

---

## Traceability Matrix

| Requirement | Description | Phase | Status |
|---|---|---|---|
| **ENG-01** | Vite HMR dev server proxying `/api/*` to Python backend on port 8999 | Phase 1 | Validated ✓ |
| **ENG-02** | Optimized minified production build (`npm run build`) to `web/dist` | Phase 1 | Validated ✓ |
| **ENG-03** | Python backend and PyInstaller static asset serving compatibility | Phase 1 | Validated ✓ |
| **ENG-04** | TypeScript strict mode and Nanostores reactive state stores | Phase 1 | Validated ✓ |
| **GLAS-01** | Dark Liquid Glass UI with OLED `#050505` backdrop and ambient mesh lighting | Phase 2 | Validated ✓ |
| **GLAS-02** | Doppelrand double-bezel concentric card architecture (`rounded-[2rem]` / inner core) | Phase 2 | Validated ✓ |
| **GLAS-03** | Floating Island navigation bar with live connection status and quick actions | Phase 2 | Validated ✓ |
| **GLAS-04** | Geometric typography (`Geist` / `Plus Jakarta Sans`) with WCAG AAA contrast | Phase 2 | Validated ✓ |
| **SYST-03** | Toast notification subsystem with haptic audio/visual indicators | Phase 2 | Validated ✓ |
| **MOTN-01** | Lenis inertia smooth scrolling with RAF loop and `prefers-reduced-motion` | Phase 3 | Validated ✓ |
| **MOTN-02** | Apple/Linear spring cubic-beziers (`cubic-bezier(0.32, 0.72, 0, 1)`) | Phase 3 | Validated ✓ |
| **MOTN-03** | Staggered GPU-safe `IntersectionObserver` viewport entry animations | Phase 3 | Validated ✓ |
| **CANV-01** | 1024×1024 Retina backing store with Apple HIG continuous superellipse ($n=4.5$) | Phase 4 | Validated ✓ |
| **CANV-02** | Customizable background fills (solid, linear/radial gradients, glass, mesh glow) | Phase 4 | Validated ✓ |
| **CANV-03** | 1,500+ Lucide vector glyph search and sanitized `Path2D` vector rasterization | Phase 4 | Validated ✓ |
| **CANV-04** | Live adjustment for icon padding, shadow softness, specular sheen, and borders | Phase 4 | Validated ✓ |
| **CANV-05** | Multi-resolution `.icns` and lossless 1024×1024 PNG export engine | Phase 4 | Validated ✓ |
| **DOCK-01** | Realistic 3D macOS Sequoia glass Dock shelf with active running indicators | Phase 4 | Validated ✓ |
| **DOCK-02** | Parabolic Dock hover magnification curve with smooth spring damping physics | Phase 4 | Validated ✓ |
| **DOCK-03** | Real-time active canvas icon mirroring and drag/assign preview in Dock | Phase 4 | Validated ✓ |
| **EXPL-01** | Installed app grid with sub-5ms Fuse.js fuzzy search and status badges | Phase 5 | Validated ✓ |
| **EXPL-02** | 1-click icon injection via NSWorkspace with automatic backup archiving | Phase 5 | Validated ✓ |
| **EXPL-03** | 1-click factory restore rollback restoring native bundle icons | Phase 5 | Validated ✓ |
| **EXPL-04** | macOSIcons cloud browser (10,000+ icons) with multi-DPI `.icns` downloading | Phase 5 | Validated ✓ |
| **AGYI-01** | AGY AI icon generation engine with 6 curated design presets | Phase 6 | Validated ✓ |
| **AGYI-02** | AI Generator drawer with live progress streaming and prompt suggestions | Phase 6 | Validated ✓ |
| **SYST-01** | Transactional SQLite Launchpad database cleanup for ghost/orphaned records | Phase 6 | Validated ✓ |
| **SYST-02** | 1-click atomic macOS icon cache refresh (`killall Dock Finder`) | Phase 6 | Validated ✓ |
| **AGYI-03** | Developer API Playground drawer with live HTTP testing and cURL/JS snippets | Phase 7 | Validated ✓ |

---
*Requirements defined: 2026-08-14*  
*Last updated: 2026-08-14 after roadmap creation*
