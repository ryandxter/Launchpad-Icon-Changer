# Milestone v5.0 Requirements: Streamlined Icon Manager & Desktop Accessibility Overhaul

## Overview
Milestone **v5.0** decommissions the non-functional AGY AI Generator and Canvas Customizer Studio subsystems, streamlines the desktop interface to 3 core workflows (App Explorer, Batch Workbench, macOSIcons Cloud Search + Launchpad Doctor), resolves mouse wheel scrolling lockups by removing Lenis in favor of native CSS momentum scrolling, and fixes contextual hover action menu wrapping and clipping.

---

## Requirements

### Subsystem & Dead Code Decommissioning (PURG)
- [ ] **PURG-01**: Backend engine purge — Delete `core/agy_engine.py`, remove `/api/generate-ai` and `/api/agy/generate` endpoints from `mac_icon_studio.py`, remove `core.agy_engine` from `launchpad_ico.spec`, and delete `tests/test_agy_engine.py`.
- [ ] **PURG-02**: Frontend AI purge — Delete `AgyGeneratorDrawer.ts`, `AgyGeneratorModal.ts`, `aiApi.ts`, and `aiStore.ts`. Remove `'ai-drawer'` modal type from `uiStore.ts`, and delete AI Vitest test files.
- [ ] **PURG-03**: Canvas Studio purge — Delete `SquircleCanvas.ts`, `CanvasToolbar.ts`, `GradientEditor.ts`, `LucidePickerModal.ts`, `AngleDial.ts`, `StudioWorkspace.ts`, `CanvasStudioView.ts`, and `DockSimulator.ts`. Delete `canvasStore.ts`, `exportService.ts`, and canvas Vitest tests.
- [ ] **PURG-04**: Lucide dataset & dependency purge — Delete `generate_lucide_dataset.py`, `lucide-icons.json`, backend route `/lucide-icons.json`, `tests/test_lucide_icons.py`, and remove unused dependencies (`lenis`, `@phosphor-icons/core`, `canvas-confetti`, `@fontsource/*`, `@nanostores/persistent`, `Pillow`).

### Streamlined Navigation & Shell Routing (STRM)
- [ ] **STRM-01**: Streamline navigation sidebar to 3 core tabs: App Explorer (`⌘1`), Batch Workbench (`⌘2`), and macOSIcons Cloud Gallery (`⌘3`).
- [ ] **STRM-02**: Refactor `MainViewportRouter.ts` to manage only the 3 core views (`explorer`, `batch`, `gallery`) with zero lingering Studio references.
- [ ] **STRM-03**: Refactor `RightInspector.ts`, `AppMetaInspector.ts`, `HeaderBar.ts`, and shortcuts modal to eliminate Studio/AI controls and provide direct quick actions for Cloud Search and Finder Reveal.

### Desktop Accessibility & Ergonomics Overhaul (A11Y)
- [ ] **A11Y-01**: Decommission global `Lenis` wheel event interception, establishing native hardware-accelerated CSS momentum scrolling (`overflow-y: auto`, `overscroll-behavior-y: contain`, `min-h-0` flex bounding) across all primary containers, modals, and lists with `.custom-scrollbar` glass styling.
- [ ] **A11Y-02**: Restrict `-webkit-app-region: drag` strictly to the top header bar non-interactive background, ensuring full mouse wheel event pass-through on all viewport content.
- [ ] **A11Y-03**: Fix contextual floating hover action menus in `AppCard.ts` by streamlining to 3 compact actions (<= 80px width) that fit within squircle bounds without wrapping, truncating, or distortion.
- [ ] **A11Y-04**: Remove `contain: paint layout` from interactive card elements, implementing a fixed body portal pattern for popovers, tooltips, and candidate row dropdowns to eliminate boundary clipping.

### Core Icon Workflow Polish (CORE)
- [ ] **CORE-01**: Polish App Explorer 1-Click icon replacement, instant factory rollback, 150ms debounced Fuse.js instant search, filter chips, and native Finder drag-and-drop.
- [ ] **CORE-02**: Polish Batch Workbench workflow for multi-app selection, automated candidate matching from macosicons.com, replacement row swapping, and atomic Dock restart.
- [ ] **CORE-03**: Polish macOSIcons Cloud Gallery search (10,000+ community icons), multi-DPI `.icns` priority download, LRU thumbnail cache, and 1-click injection to selected app.
- [ ] **CORE-04**: Polish Launchpad SQLite Doctor modal for anomaly diagnosis, orphaned ghost icon record removal, and icon cache purging.

### Quality Assurance & Test Integrity (QUAL)
- [ ] **QUAL-01**: Update Python Pytest test suite to achieve 100% passing rate with zero missing module import errors.
- [ ] **QUAL-02**: Update TypeScript Vitest test suite to achieve 100% passing rate across all retained components, stores, and routers.
- [ ] **QUAL-03**: Run full `/gsd-ui-review` and `/gsd-code-review` checks to verify zero dead code remnants, WCAG accessibility compliance, and clean packaging.

---

## Future Requirements (Deferred)
- **FUTR-01**: Custom user icon collection tagging and local preset export.
- **FUTR-02**: Automated scheduling for Launchpad database health scans.

---

## Out of Scope
- **Non-macOS Platforms**: Windows and Linux support remain out of scope due to macOS-specific Cocoa `NSWorkspace` and SQLite Launchpad architecture.
- **In-App Canvas Icon Drawing/Editor**: Removed per product design; users utilize external vector/raster tools and import ready icons.
- **Generative AI Icon Models**: Removed due to external model dependency and failure to deliver production-grade macOS icons.
- **Heavy Frontend Frameworks**: React/Vue/Angular are excluded in favor of zero-overhead Vanilla TypeScript and Nanostores.

---

## Traceability

| Requirement ID | Requirement Description | Target Phase | Status |
|---|---|---|---|
| **PURG-01** | Backend engine purge (`core/agy_engine.py`, AI routes, spec, tests) | Phase 19 | Planned |
| **PURG-02** | Frontend AI purge (`AgyGeneratorDrawer`, `AgyGeneratorModal`, `aiApi`, `aiStore`, modal types, tests) | Phase 19 | Planned |
| **PURG-03** | Canvas Studio purge (Canvas, Toolbar, Gradient, Lucide, StudioWorkspace, DockSimulator, tests) | Phase 19 | Planned |
| **PURG-04** | Lucide dataset & dependency purge (`generate_lucide_dataset.py`, `lenis`, `@phosphor-icons/core`, etc.) | Phase 19 | Planned |
| **STRM-01** | Streamline navigation sidebar to 3 core tabs (Explorer `⌘1`, Batch `⌘2`, Cloud `⌘3`) | Phase 20 | Planned |
| **STRM-02** | Refactor `MainViewportRouter.ts` to manage only 3 core views (`explorer`, `batch`, `gallery`) | Phase 20 | Planned |
| **STRM-03** | Refactor `RightInspector`, `AppMetaInspector`, `HeaderBar`, and shortcuts modal | Phase 20 | Planned |
| **A11Y-01** | Decommission `Lenis`, establish native CSS momentum scrolling & `.custom-scrollbar` | Phase 21 | Planned |
| **A11Y-02** | Restrict `-webkit-app-region: drag` to header background, ensuring wheel event pass-through | Phase 21 | Planned |
| **A11Y-03** | Fix contextual hover action menus in `AppCard` (3 compact actions $\le 80\text{px}$) | Phase 22 | Planned |
| **A11Y-04** | Remove `contain: paint layout`, implement fixed body portal for popovers/tooltips | Phase 22 | Planned |
| **CORE-01** | Polish App Explorer 1-click icon replacement, rollback, Fuse.js search, drag-and-drop | Phase 23 | Planned |
| **CORE-02** | Polish Batch Workbench multi-app selection, auto-matching, and atomic Dock restart | Phase 23 | Planned |
| **CORE-03** | Polish macOSIcons Cloud Gallery search (10,000+ icons), ICNS download, LRU cache | Phase 23 | Planned |
| **CORE-04** | Polish Launchpad SQLite Doctor modal for anomaly diagnosis, ghost cleanup, cache purge | Phase 23 | Planned |
| **QUAL-01** | Python Pytest test suite 100% passing rate | Phase 24 | Planned |
| **QUAL-02** | TypeScript Vitest test suite 100% passing rate across retained components/stores | Phase 24 | Planned |
| **QUAL-03** | Full `/gsd-ui-review` and `/gsd-code-review` checks, WCAG compliance, clean packaging | Phase 24 | Planned |

