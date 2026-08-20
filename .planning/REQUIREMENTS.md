# Milestone v5.0 Requirements: Streamlined Icon Manager & Desktop Accessibility Overhaul

## Overview
Milestone **v5.0** decommissions the non-functional AGY AI Generator and Canvas Customizer Studio subsystems, streamlines the desktop interface to 3 core workflows (App Explorer, Batch Workbench, macOSIcons Cloud Search + Launchpad Doctor), resolves mouse wheel scrolling lockups by removing Lenis in favor of native CSS momentum scrolling, and fixes contextual hover action menu wrapping and clipping.

---

## Requirements

### Subsystem & Dead Code Decommissioning (PURG)
- [x] **PURG-01**: Backend engine purge — Delete `core/agy_engine.py`, remove `/api/generate-ai` and `/api/agy/generate` endpoints from `mac_icon_studio.py`, remove `core.agy_engine` from `launchpad_ico.spec`, and delete `tests/test_agy_engine.py`.
- [x] **PURG-02**: Frontend AI purge — Delete `AgyGeneratorDrawer.ts`, `AgyGeneratorModal.ts`, `aiApi.ts`, and `aiStore.ts`. Remove `'ai-drawer'` modal type from `uiStore.ts`, and delete AI Vitest test files.
- [x] **PURG-03**: Canvas Studio purge — Delete `SquircleCanvas.ts`, `CanvasToolbar.ts`, `GradientEditor.ts`, `LucidePickerModal.ts`, `AngleDial.ts`, `StudioWorkspace.ts`, `CanvasStudioView.ts`, and `DockSimulator.ts`. Delete `canvasStore.ts`, `exportService.ts`, and canvas Vitest tests.
- [x] **PURG-04**: Lucide dataset & dependency purge — Delete `generate_lucide_dataset.py`, `lucide-icons.json`, backend route `/lucide-icons.json`, `tests/test_lucide_icons.py`, and remove unused dependencies (`lenis`, `@phosphor-icons/core`, `canvas-confetti`, `@fontsource/*`, `@nanostores/persistent`, `Pillow`).

### Streamlined Navigation & Shell Routing (STRM)
- [x] **STRM-01**: Streamline navigation sidebar to 3 core tabs: App Explorer (`⌘1`), Batch Workbench (`⌘2`), and macOSIcons Cloud Gallery (`⌘3`).
- [x] **STRM-02**: Refactor `MainViewportRouter.ts` to manage only the 3 core views (`explorer`, `batch`, `gallery`) with zero lingering Studio references.
- [x] **STRM-03**: Refactor `RightInspector.ts`, `AppMetaInspector.ts`, `HeaderBar.ts`, and shortcuts modal to eliminate Studio/AI controls and provide direct quick actions for Cloud Search and Finder Reveal.

### Desktop Accessibility & Ergonomics Overhaul (A11Y)
- [x] **A11Y-01**: Decommission global `Lenis` wheel event interception, establishing native hardware-accelerated CSS momentum scrolling (`overflow-y: auto`, `overscroll-behavior-y: contain`, `min-h-0` flex bounding) across all primary containers, modals, and lists with `.custom-scrollbar` glass styling.
- [x] **A11Y-02**: Restrict `-webkit-app-region: drag` strictly to the top header bar non-interactive background, ensuring full mouse wheel event pass-through on all viewport content.
- [x] **A11Y-03**: Fix contextual floating hover action menus in `AppCard.ts` by streamlining to 3 compact actions (<= 80px width) that fit within squircle bounds without wrapping, truncating, or distortion.
- [x] **A11Y-04**: Remove `contain: paint layout` from interactive card elements, implementing a fixed body portal pattern for popovers, tooltips, and candidate row dropdowns to eliminate boundary clipping.

### Core Icon Workflow Polish (CORE)
- [x] **CORE-01**: Polish App Explorer 1-Click icon replacement, instant factory rollback, 150ms debounced Fuse.js instant search, filter chips, and native Finder drag-and-drop.
- [x] **CORE-02**: Polish Batch Workbench workflow for multi-app selection, automated candidate matching from macosicons.com, replacement row swapping, and atomic Dock restart.
- [x] **CORE-03**: Polish macOSIcons Cloud Gallery search (10,000+ community icons), multi-DPI `.icns` priority download, LRU thumbnail cache, and 1-click injection to selected app.
- [x] **CORE-04**: Polish Launchpad SQLite Doctor modal for anomaly diagnosis, orphaned ghost icon record removal, and icon cache purging.

### Quality Assurance & Test Integrity (QUAL)
- [x] **QUAL-01**: Update Python Pytest test suite to achieve 100% passing rate with zero missing module import errors.
- [x] **QUAL-02**: Update TypeScript Vitest test suite to achieve 100% passing rate across all retained components, stores, and routers.
- [x] **QUAL-03**: Run full `/gsd-ui-review` and `/gsd-code-review` checks to verify zero dead code remnants, WCAG accessibility compliance, and clean packaging.

---

## Traceability Matrix

| Requirement | Phase | Plans | Status |
|---|---|---|---|
| `PURG-01` | Phase 19 | `19-01-PLAN.md` | Validated ✓ |
| `PURG-02` | Phase 19 | `19-01-PLAN.md` | Validated ✓ |
| `PURG-03` | Phase 19 | `19-01-PLAN.md` | Validated ✓ |
| `PURG-04` | Phase 19 | `19-01-PLAN.md` | Validated ✓ |
| `STRM-01` | Phase 20 | `20-01-PLAN.md` | Validated ✓ |
| `STRM-02` | Phase 20 | `20-01-PLAN.md` | Validated ✓ |
| `STRM-03` | Phase 20 | `20-01-PLAN.md` | Validated ✓ |
| `A11Y-01` | Phase 21 | `21-01-PLAN.md` | Validated ✓ |
| `A11Y-02` | Phase 21 | `21-01-PLAN.md` | Validated ✓ |
| `A11Y-03` | Phase 22 | `22-01-PLAN.md` | Validated ✓ |
| `A11Y-04` | Phase 22 | `22-01-PLAN.md` | Validated ✓ |
| `CORE-01` | Phase 23 | `23-01-PLAN.md` | Validated ✓ |
| `CORE-02` | Phase 23 | `23-01-PLAN.md` | Validated ✓ |
| `CORE-03` | Phase 23 | `23-01-PLAN.md` | Validated ✓ |
| `CORE-04` | Phase 23 | `23-01-PLAN.md` | Validated ✓ |
| `QUAL-01` | Phase 24 | `24-01-PLAN.md` | Validated ✓ |
| `QUAL-02` | Phase 24 | `24-01-PLAN.md` | Validated ✓ |
| `QUAL-03` | Phase 24 | `24-01-PLAN.md` | Validated ✓ |
