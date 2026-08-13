# Requirements: Launchpad Icon Studio & Changer (Milestone v2.0)

**Defined:** 2026-08-14
**Core Value:** Seamless, reliable, and visually stunning macOS application icon injection, generation, and Launchpad customization with zero desktop glitching or cache corruption.

## Milestone v2.0 Requirements

### 1. Modern Vite Build Engine & Development Workflow (ENG)
- [ ] **ENG-01**: User/Developer can run `npm run dev` with Vite HMR dev server proxying `/api/*` and assets transparently to Python backend on port 8999.
- [ ] **ENG-02**: System builds optimized, minified production assets (`npm run build`) directly to `web/dist` with relative paths (`base: './'`).
- [ ] **ENG-03**: Python `mac_icon_studio.py` and `launchpad_ico.spec` seamlessly serve `web/dist` in production and standalone executable binaries.
- [ ] **ENG-04**: TypeScript and Nanostores reactive state stores provide sub-millisecond decoupled state updates across components.

### 2. Liquid Dark Glass Design System (GLAS)
- [ ] **GLAS-01**: User experiences an agency-grade (Awwwards-tier) Dark Liquid Glass UI with OLED `#050505` background and ambient radial mesh gradient illumination.
- [ ] **GLAS-02**: All major containers and cards use the "Double-Bezel" (Doppelrand) nested architecture (`rounded-[2rem]` outer shell with `rounded-[calc(2rem-0.375rem)]` inner core).
- [ ] **GLAS-03**: Floating Island navigation bar detached from top with live connection status pill, view tabs, and quick action toolbar.
- [ ] **GLAS-04**: Typography uses modern geometric grotesk font stacks (`Geist` / `Plus Jakarta Sans`) with WCAG AAA contrast ratio on dark glass.

### 3. Kinetic Motion & Lenis Smooth Scrolling (MOTN)
- [ ] **MOTN-01**: User experiences butter-smooth momentum scrolling via Lenis with hardware-accelerated RAF loop and `prefers-reduced-motion` support.
- [ ] **MOTN-02**: All transitions and spring animations use Apple/Linear custom cubic-beziers (`cubic-bezier(0.32, 0.72, 0, 1)` and `cubic-bezier(0.16, 1, 0.3, 1)`).
- [ ] **MOTN-03**: Cards and list items enter with staggered GPU-safe fade-up animations triggered via `IntersectionObserver` with zero layout shift.

### 4. 512x512 Squircle Studio & Retina Canvas Engine (CANV)
- [ ] **CANV-01**: Canvas operates on a crisp 1024×1024 Retina backing store rendered to a 512×512 display surface with Apple HIG continuous superellipse curvature ($n=4.5$).
- [ ] **CANV-02**: User can customize background fills (solid colors, multi-stop linear/radial gradients, glass translucency, mesh glow).
- [ ] **CANV-03**: User can search and embed from 1,500+ bundled Lucide vector glyphs rendered crisply via `Path2D` vector parsing.
- [ ] **CANV-04**: User can adjust icon padding, shadow softness, bevel highlight sheen, and border strokes with live preview.
- [ ] **CANV-05**: User can export rendered designs directly to multi-resolution `.icns` or 1024×1024 lossless PNG.

### 5. Interactive 3D Live macOS Dock Simulator (DOCK)
- [ ] **DOCK-01**: User can view a realistic macOS Sequoia glass Dock shelf with active application running indicators and dynamic reflection.
- [ ] **DOCK-02**: Dock simulator features parabolic magnification curve on hover with smooth spring damping physics.
- [ ] **DOCK-03**: User can drag or assign customized icons directly into the live Dock simulation to preview contextual appearance before system injection.

### 6. App Grid Explorer & Cloud Browser (EXPL)
- [ ] **EXPL-01**: User can browse scanned installed applications with instant client-side fuzzy search, category filters, and custom icon status badges.
- [ ] **EXPL-02**: User can perform 1-click icon injection with automatic backup archiving (`~/.mac_icon_backups/`).
- [ ] **EXPL-03**: User can restore factory default application icons with 1-click rollback.
- [ ] **EXPL-04**: User can search `macosicons.com` cloud library (10,000+ icons) with multi-resolution `.icns` priority downloading and disk caching.

### 7. AGY AI Generator Drawer & Developer API Playground (AGYI)
- [ ] **AGYI-01**: User can generate custom icons using Google Antigravity (AGY) AI engine with 6 curated design presets (SaaS Glass, 3D Clay, Minimalist Vector, Cyberpunk, Retro Pixel, Neumorphic).
- [ ] **AGYI-02**: AI Generator drawer features real-time generation progress, instant canvas loading, and prompt refinement suggestions.
- [ ] **AGYI-03**: Developer API Playground provides an interactive HTTP testing drawer for all backend REST endpoints with live payload formatting and copyable cURL snippets.

### 8. System Launchpad SQLite Repair & Cache Purge Engine (SYST)
- [ ] **SYST-01**: User can execute transactional SQLite Launchpad database cleanup to purge ghost icons and orphaned bundle records.
- [ ] **SYST-02**: User can perform a 1-click atomic macOS icon cache refresh (`killall Dock Finder`) without blinking or screen flash loops.
- [ ] **SYST-03**: System provides toast notifications with haptic audio/visual feedback for all system operations and error states.

## Future Requirements (v2.x / v3.0)
- **FUT-01**: Custom SVG path import and node editing directly on canvas.
- **FUT-02**: Automated batch icon styling applying consistent theme across 50+ selected apps.
- **FUT-03**: Menubar mini-studio floating popover widget.

## Out of Scope
| Feature | Reason |
|---------|--------|
| SIP System File Tampering | Modifying `/System/Applications` requires disabling SIP, which compromises macOS security. Handled via alias wrapper or non-destructive overlay. |
| Heavy SSR / Multi-MB Node Daemon | The app is a lightweight local desktop tool; must stay lightning-fast with zero background CPU/memory drain. |
| Raw SQL Injection Console | Direct arbitrary SQL execution risks database corruption; only vetted, parameterized SQLite queries are exposed. |

## Traceability
*(To be populated during roadmap creation)*

| Requirement | Phase | Status |
|-------------|-------|--------|
| ENG-01 | Phase 1 | Pending |
| ENG-02 | Phase 1 | Pending |
| ENG-03 | Phase 1 | Pending |
| ENG-04 | Phase 1 | Pending |
| GLAS-01 | Phase 2 | Pending |
| GLAS-02 | Phase 2 | Pending |
| GLAS-03 | Phase 2 | Pending |
| GLAS-04 | Phase 2 | Pending |
| MOTN-01 | Phase 3 | Pending |
| MOTN-02 | Phase 3 | Pending |
| MOTN-03 | Phase 3 | Pending |
| CANV-01 | Phase 4 | Pending |
| CANV-02 | Phase 4 | Pending |
| CANV-03 | Phase 4 | Pending |
| CANV-04 | Phase 4 | Pending |
| CANV-05 | Phase 4 | Pending |
| DOCK-01 | Phase 4 | Pending |
| DOCK-02 | Phase 4 | Pending |
| DOCK-03 | Phase 4 | Pending |
| EXPL-01 | Phase 5 | Pending |
| EXPL-02 | Phase 5 | Pending |
| EXPL-03 | Phase 5 | Pending |
| EXPL-04 | Phase 5 | Pending |
| AGYI-01 | Phase 6 | Pending |
| AGYI-02 | Phase 6 | Pending |
| AGYI-03 | Phase 7 | Pending |
| SYST-01 | Phase 6 | Pending |
| SYST-02 | Phase 6 | Pending |
| SYST-03 | Phase 2 | Pending |

---
*Requirements defined: 2026-08-14*
*Last updated: 2026-08-14 after milestone v2.0 scoping*
