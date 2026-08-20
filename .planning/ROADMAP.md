# Roadmap: Launchpad Icon Studio & Changer (Milestone v5.0)

**Milestone:** v5.0 — Streamlined Icon Manager & Desktop Accessibility Overhaul  
**Status:** In Progress (Planning Phase 19–24)  
**Created:** 2026-08-20  
**Target Completion:** Milestone v5.0 Release  

---

## Milestone Overview

Milestone **v5.0** refactors **Launchpad Icon Studio** into a streamlined, ultra-fast, and accessible macOS application icon manager and desktop maintenance utility. By decommissioning the non-functional AGY AI Generator subsystem and the redundant Canvas Icon Customizer Studio, v5.0 eliminates over 3,500 lines of dead code and bloat, drastically reduces RAM usage, and refocuses 100% on the core product value: **seamless single-app and batch icon customization from [macosicons.com](https://macosicons.com) and local assets, paired with Launchpad SQLite database repair**.

Crucially, Milestone v5.0 resolves two critical desktop ergonomics and accessibility defects:
1. **Mouse Wheel & Trackpad Scrolling**: Completely removes `lenis` and all JavaScript global `wheel` interception. Replaces it with native, hardware-accelerated CSS momentum scrolling (`overflow-y: auto`, `overscroll-behavior-y: contain`, `min-h-0` flex bounding) across all primary viewports, modals, tables, and drawers.
2. **Contextual Floating Hover Menus**: Eliminates CSS containment clipping (`contain: paint layout`) and squircle action squishing inside 80px application thumbnails by streamlining in-card actions to 3 compact buttons (macOSIcons Search, Restore Factory, Reveal in Finder, $\le 80\text{px}$ width) and establishing a fixed body portal pattern for floating popovers and tooltips.

### Strategic Architecture Waves

```mermaid
graph TD
    classDef purge fill:#2a1111,stroke:#ef4444,stroke-width:2px,color:#f8fbf2;
    classDef shell fill:#16241b,stroke:#22c55e,stroke-width:2px,color:#f8fbf2;
    classDef a11y fill:#1f132b,stroke:#a855f7,stroke-width:2px,color:#f8fbf2;
    classDef core fill:#0c140e,stroke:#3b82f6,stroke-width:2px,color:#f8fbf2;
    classDef qual fill:#2a1b0e,stroke:#f59e0b,stroke-width:2px,color:#f8fbf2;

    subgraph Wave1 ["Wave 1: Subsystem Decommissioning & Shell Streamlining"]
        P19["Phase 19: Subsystem & Dependency Purge (PURG-01..04)"]:::purge
        P20["Phase 20: Streamlined 3-View Navigation & Routing (STRM-01..03)"]:::shell
    end

    subgraph Wave2 ["Wave 2: Desktop Accessibility & UI Ergonomics"]
        P21["Phase 21: Native Momentum Scroll Engine (A11Y-01..02)"]:::a11y
        P22["Phase 22: Contextual Hover Menus & Body Portals (A11Y-03..04)"]:::a11y
    end

    subgraph Wave3 ["Wave 3: Core Workflows & Quality Verification"]
        P23["Phase 23: Core Icon Workflows Polish (CORE-01..04)"]:::core
        P24["Phase 24: Code Quality, UI Audit & Test Verification (QUAL-01..03)"]:::qual
    end

    P19 --> P20
    P20 --> P21
    P21 --> P22
    P22 --> P23
    P23 --> P24
```

---

## Phase Summary

| Phase | Name | Focus | Requirements Covered | Status |
|---|---|---|---|---|
| **Phase 19** | **Subsystem & Dependency Purge** | Delete AGY AI backend/frontend, Canvas Studio, Lucide dataset generator, and unused npm/Python dependencies (`lenis`, `@phosphor-icons/core`, `canvas-confetti`, `@fontsource/*`, `@nanostores/persistent`, `Pillow`). | `PURG-01`, `PURG-02`, `PURG-03`, `PURG-04` | Planned |
| **Phase 20** | **Streamlined 3-View Desktop Navigation & Shell Routing** | Refactor sidebar navigation to 3 core tabs (App Explorer `⌘1`, Batch Workbench `⌘2`, Cloud Gallery `⌘3`), clean `MainViewportRouter`, and eliminate Studio/AI controls from inspector and headers. | `STRM-01`, `STRM-02`, `STRM-03` | Planned |
| **Phase 21** | **Desktop Accessibility & Native Momentum Scroll Engine** | Decommission Lenis global wheel interception, implement native CSS momentum scrolling across all scroll containers (`overflow-y: auto`, `min-h-0`), glass `.custom-scrollbar`, and restrict `-webkit-app-region: drag`. | `A11Y-01`, `A11Y-02` | Planned |
| **Phase 22** | **Contextual Hover Action Menus & Fixed Body Portals** | Streamline `AppCard` hover quick-actions to 3 compact buttons ($\le 80\text{px}$), remove `contain: paint layout`, and implement a fixed body portal architecture for floating popovers, dropdowns, and tooltips. | `A11Y-03`, `A11Y-04` | Planned |
| **Phase 23** | **Core Icon Workflows & Community Integration Polish** | Polish App Explorer single-app customization & rollback, sandboxed drag-and-drop, Batch Workbench auto-matching with atomic Dock restart, macOSIcons Cloud Search, and Launchpad SQLite Doctor. | `CORE-01`, `CORE-02`, `CORE-03`, `CORE-04` | Planned |
| **Phase 24** | **Code Quality, Dead Code Elimination, UI Audit & 100% Test Suite Verification** | 100% Pytest pass rate, 100% Vitest pass rate, `tsc --noEmit` validation, `/gsd-ui-review` accessibility compliance audit, and clean packaging. | `QUAL-01`, `QUAL-02`, `QUAL-03` | Planned |

---

## Phase Specifications

### Phase 19: Subsystem & Dependency Purge

**Goal:** Permanently remove the non-functional generative AI subsystem, the redundant Canvas Icon Customizer Studio, Lucide dataset generation scripts, and unused npm/Python packages to eliminate dead code and establish a clean baseline for Milestone v5.0.

**Scope & Key Deliverables:**
- Backend AI purge: Delete `core/agy_engine.py`, remove `/api/generate-ai` and `/api/agy/generate` endpoints from `mac_icon_studio.py`, remove `'core.agy_engine'` from `launchpad_ico.spec`, and delete `tests/test_agy_engine.py`.
- Frontend AI purge: Delete `AgyGeneratorDrawer.ts`, `AgyGeneratorModal.ts`, `aiApi.ts`, `aiStore.ts`, remove `'ai-drawer'` modal type from `uiStore.ts`, and delete AI Vitest test files (`agyGeneratorModal.test.ts`, `aiStore.test.ts`).
- Canvas Studio purge: Delete `SquircleCanvas.ts`, `CanvasToolbar.ts`, `GradientEditor.ts`, `LucidePickerModal.ts`, `AngleDial.ts`, `StudioWorkspace.ts`, `CanvasStudioView.ts`, `DockSimulator.ts`, `canvasStore.ts`, `exportService.ts`, `types/canvas.ts`, `types/lucide.ts`, `utils/snippetGenerators.ts`, `utils/squircleMath.ts`, and associated unit tests.
- Dataset & dependency purge: Delete `generate_lucide_dataset.py`, `tests/test_lucide_icons.py`, `assets/lucide-icons.json`, `src/renderer/public/lucide-icons.json`, and backend route `/lucide-icons.json`. Purge `lenis`, `@phosphor-icons/core`, `canvas-confetti`, `@types/canvas-confetti`, `@fontsource/*`, `@nanostores/persistent`, and `Pillow`.

**Requirements Covered:**
- `PURG-01`: Backend engine purge — Delete `core/agy_engine.py`, remove `/api/generate-ai` and `/api/agy/generate` endpoints from `mac_icon_studio.py`, remove `core.agy_engine` from `launchpad_ico.spec`, and delete `tests/test_agy_engine.py`.
- `PURG-02`: Frontend AI purge — Delete `AgyGeneratorDrawer.ts`, `AgyGeneratorModal.ts`, `aiApi.ts`, and `aiStore.ts`. Remove `'ai-drawer'` modal type from `uiStore.ts`, and delete AI Vitest test files.
- `PURG-03`: Canvas Studio purge — Delete `SquircleCanvas.ts`, `CanvasToolbar.ts`, `GradientEditor.ts`, `LucidePickerModal.ts`, `AngleDial.ts`, `StudioWorkspace.ts`, `CanvasStudioView.ts`, and `DockSimulator.ts`. Delete `canvasStore.ts`, `exportService.ts`, and canvas Vitest tests.
- `PURG-04`: Lucide dataset & dependency purge — Delete `generate_lucide_dataset.py`, `lucide-icons.json`, backend route `/lucide-icons.json`, `tests/test_lucide_icons.py`, and remove unused dependencies (`lenis`, `@phosphor-icons/core`, `canvas-confetti`, `@fontsource/*`, `@nanostores/persistent`, `Pillow`).

**Success Criteria:**
1. All AI backend engine files (`core/agy_engine.py`), endpoints (`/api/generate-ai`, `/api/agy/generate`), tests (`tests/test_agy_engine.py`), and PyInstaller spec entries are completely deleted with zero lingering imports.
2. All AI frontend components (`AgyGeneratorDrawer.ts`, `AgyGeneratorModal.ts`), stores (`aiStore.ts`), API modules (`aiApi.ts`), and unit tests are completely deleted.
3. All Canvas Customizer Studio components (`SquircleCanvas.ts`, `CanvasToolbar.ts`, `GradientEditor.ts`, `LucidePickerModal.ts`, `AngleDial.ts`, `StudioWorkspace.ts`, `CanvasStudioView.ts`, `DockSimulator.ts`), stores (`canvasStore.ts`), services (`exportService.ts`), and unit tests are completely deleted.
4. Lucide dataset generators, static JSON catalogs, and dead dependencies (`lenis`, `@phosphor-icons/core`, `canvas-confetti`, `@fontsource/*`, `@nanostores/persistent`, `Pillow`) are purged from `package.json`, asset folders, and Python requirements.

**Key Technical Decisions & Mitigations:**
- Atomically remove spec file hiddenimports and backend routes in the same step as deleting `core/agy_engine.py` to prevent PyInstaller packaging breakage or server startup crashes (Pitfall 1).

---

### Phase 20: Streamlined 3-View Desktop Navigation & Shell Routing

**Goal:** Streamline the desktop interface and navigation hierarchy to 3 dedicated core views (App Explorer, Batch Workbench, macOSIcons Cloud Gallery) plus the Launchpad Doctor modal, removing all lingering Studio/AI references from shell containers, inspectors, and keyboard shortcuts.

**Scope & Key Deliverables:**
- Redefine `StudioView` union type in `uiStore.ts` strictly as `'explorer' | 'gallery' | 'batch'`.
- Streamline `NavSidebar.ts` into 3 clean sections (Library: App Explorer `⌘1`; Workbench: Batch Workbench `⌘2`; Cloud & Maintenance: macOSIcons Cloud `⌘3`, Launchpad Doctor).
- Refactor `MainViewportRouter.ts` to instantiate and cache only `AppExplorerView`, `BatchWorkbenchView`, and `CloudGalleryView`, removing all canvas/studio routing logic and event listeners.
- Refactor `RightInspector.ts`, `AppMetaInspector.ts`, `HeaderBar.ts`, and keyboard shortcuts modal to eliminate Studio/AI controls and provide quick actions for Cloud Search, Factory Restore, and Finder Reveal.
- Update global keyboard shortcuts in `AppContainer.ts` (`⌘1` Explorer, `⌘2` Batch, `⌘3` Gallery, `⌘S` Sidebar, `⌘I` Inspector, `⌘K` Search).

**Requirements Covered:**
- `STRM-01`: Streamline navigation sidebar to 3 core tabs: App Explorer (`⌘1`), Batch Workbench (`⌘2`), and macOSIcons Cloud Gallery (`⌘3`).
- `STRM-02`: Refactor `MainViewportRouter.ts` to manage only the 3 core views (`explorer`, `batch`, `gallery`) with zero lingering Studio references.
- `STRM-03`: Refactor `RightInspector.ts`, `AppMetaInspector.ts`, `HeaderBar.ts`, and shortcuts modal to eliminate Studio/AI controls and provide direct quick actions for Cloud Search and Finder Reveal.

**Success Criteria:**
1. Navigation sidebar renders 3 focused primary tabs with icons and live badges: App Explorer (`⌘1`), Batch Workbench (`⌘2`), and macOSIcons Cloud (`⌘3`), with Launchpad Doctor located under Utilities.
2. `MainViewportRouter` instantiates and in-DOM caches exactly the 3 core views (`explorer`, `batch`, `gallery`), toggling visibility without recreating DOM elements or losing state.
3. `RightInspector` and `AppMetaInspector` display application metadata, current/factory icon previews, direct Cloud Search action, and Finder Reveal with zero Studio/AI widget remnants.
4. Global keyboard shortcuts (`⌘1`, `⌘2`, `⌘3`, `⌘S`, `⌘I`, `⌘K`) navigate seamlessly between active views and trigger shortcuts without throwing runtime errors.

**Key Technical Decisions & Mitigations:**
- Retain cached in-DOM view routing (`display: none` / `hidden` class toggling) to preserve user scroll positions, search query inputs, and batch queue state when switching tabs (Architecture Principle).

---

### Phase 21: Desktop Accessibility & Native Momentum Scroll Engine

**Goal:** Resolve the critical mouse wheel and trackpad scroll locking defect by decommissioning JavaScript Lenis wheel event interception and establishing native, hardware-accelerated CSS momentum scrolling across all desktop viewports, containers, and modals.

**Scope & Key Deliverables:**
- Decommission `lenis` and purge all global `window.addEventListener('wheel', ...)` hooks from `motionEngine.ts`.
- Enforce native CSS momentum scrolling (`overflow-y: auto`, `overscroll-behavior-y: contain`, `min-h-0` flex bounding, `flex-1`) on `#app-explorer-viewport`, `#batch-table-container`, `#macosicons-gallery-section`, `DoctorModal`, `IconPreviewModal`, and `NavSidebar`.
- Replace invisible `.no-scrollbar` with modern `.custom-scrollbar` glass styling (translucent rounded thumb, zero horizontal overflow).
- Restrict `-webkit-app-region: drag` strictly to top header non-interactive background whitespace, applying `.app-no-drag` (`-webkit-app-region: no-drag`) to all buttons, inputs, segmented controls, and interactive elements.

**Requirements Covered:**
- `A11Y-01`: Decommission global `Lenis` wheel event interception, establishing native hardware-accelerated CSS momentum scrolling (`overflow-y: auto`, `overscroll-behavior-y: contain`, `min-h-0` flex bounding) across all primary containers, modals, and lists with `.custom-scrollbar` glass styling.
- `A11Y-02`: Restrict `-webkit-app-region: drag` strictly to the top header bar non-interactive background, ensuring full mouse wheel event pass-through on all viewport content.

**Success Criteria:**
1. Physical mouse wheel and trackpad gestures scroll smoothly and immediately with zero latency across App Explorer, Batch Workbench, Cloud Gallery, sidebar, and modals.
2. All scrollable viewport containers feature explicit `min-h-0 flex-1 overflow-y-auto` geometry, preventing flex height collapse and scroll deadlocks.
3. Semi-transparent glass scrollbar thumb (`.custom-scrollbar`) appears during active scrolling without obscuring card content or causing horizontal layout shifts.
4. Header bar allows window dragging on empty whitespace while all interactive buttons, inputs, and tabs respond instantly to clicks without drag interception.

**Key Technical Decisions & Mitigations:**
- Remove Lenis completely instead of trying to patch nested container targets; native Chromium scrolling provides sub-millisecond response, zero CPU/GPU overhead, and native macOS momentum curves (Pitfall 3).

---

### Phase 22: Contextual Hover Action Menus & Fixed Body Portals

**Goal:** Fix contextual floating hover action menu wrapping, clipping, and squishing inside application cards, remove problematic CSS containment, and implement a robust fixed body portal pattern for popovers, tooltips, and candidate dropdowns.

**Scope & Key Deliverables:**
- Streamline `AppCard.ts` hover quick-action menu into 3 compact, un-squished icon buttons: macOSIcons Cloud Search, Restore Factory Icon, and Reveal in Finder (24×24px, 4px gap, $\le 80\text{px}$ width, `flex-nowrap`, `shrink-0`).
- Remove `contain: paint layout` from interactive card classes (`.doppel-card`, `.doppel-card-interactive`) to eliminate clipping of hover overlays and focus rings.
- Implement a zero-dependency fixed body portal architecture (`fixed inset-0 z-50`) for candidate swap popovers in `BatchWorkbenchView`, app picker modals, and floating tooltips.
- Add dynamic viewport bounding calculation (`getBoundingClientRect()`) to portal popovers to prevent horizontal screen overflow on display boundaries.

**Requirements Covered:**
- `A11Y-03`: Fix contextual floating hover action menus in `AppCard.ts` by streamlining to 3 compact actions (<= 80px width) that fit within squircle bounds without wrapping, truncating, or distortion.
- `A11Y-04`: Remove `contain: paint layout` from interactive card elements, implementing a fixed body portal pattern for popovers, tooltips, and candidate row dropdowns to eliminate boundary clipping.

**Success Criteria:**
1. `AppCard` hover action menu displays exactly 3 compact icon buttons (Cloud Search, Restore Factory, Finder Reveal) that fit crisply within the 80px squircle bounds with zero wrapping, button ovaling, or text truncation.
2. Interactive cards render hover states, active glows, and focus rings cleanly without edges being clipped by parent overflow boundaries.
3. Candidate swap popover in Batch Workbench and contextual tooltips render via fixed body portals directly attached to `document.body`, positioned accurately relative to trigger elements.
4. Popovers near screen edges automatically clamp within viewport boundaries without triggering unwanted window scrollbars.

**Key Technical Decisions & Mitigations:**
- Mounting floating popovers to `document.body` via `createPortal` / fixed overlays bypasses all ancestor `overflow: hidden` and stacking context restrictions (Pitfall 5).

---

### Phase 23: Core Icon Workflows & Community Integration Polish

**Goal:** Polish and verify all core product workflows: App Explorer single-app customization and rollback, sandboxed Finder drag-and-drop ingestion, Batch Workbench auto-matching with single atomic Dock restart, macOSIcons Cloud Search, and Launchpad SQLite Doctor.

**Scope & Key Deliverables:**
- App Explorer Polish: Sub-5ms Fuse.js instant search across installed apps, filter chips (`All`, `Custom`, `Native`, `Running`), 1-click icon application, and instant original factory rollback.
- Finder Drag-and-Drop Polish: Sandboxed dropzone supporting `.icns`, `.png`, `.jpg`, `.svg`, `.webp`, and `.app` bundles via `webUtils.getPathForFile` with global browser navigation prevention.
- Batch Workbench Polish: Multi-app selection (`Shift+Click`, `⌘+Click`), parallel community auto-matching via macosicons.com API, candidate icon replacement row swapping via portal modal, skip item toggling, and bulk execution with a single atomic Dock restart.
- macOSIcons Cloud Gallery Polish: Fast search across 10,000+ community icons, category chips, multi-DPI `.icns` priority downloading, in-memory LRU thumbnail caching, and 1-click injection to selected app.
- Launchpad Doctor Polish: SQLite anomaly diagnosis, orphaned ghost icon record cleanup, layout reset, and deep system icon cache purging (`lsregister` / `iconcache`).

**Requirements Covered:**
- `CORE-01`: Polish App Explorer 1-Click icon replacement, instant factory rollback, 150ms debounced Fuse.js instant search, filter chips, and native Finder drag-and-drop.
- `CORE-02`: Polish Batch Workbench workflow for multi-app selection, automated candidate matching from macosicons.com, replacement row swapping, and atomic Dock restart.
- `CORE-03`: Polish macOSIcons Cloud Gallery search (10,000+ community icons), multi-DPI `.icns` priority download, LRU thumbnail cache, and 1-click injection to selected app.
- `CORE-04`: Polish Launchpad SQLite Doctor modal for anomaly diagnosis, orphaned ghost icon record removal, and icon cache purging.

**Success Criteria:**
1. Single-app icon replacement and instant factory rollback complete reliably via native Cocoa bridge with instant UI state updates and feedback toasts.
2. Dragging image or `.app` files from macOS Finder onto cards or workbench dropzones extracts file paths safely without browser navigation.
3. Batch Workbench executes multi-app replacement queues with real-time progress telemetry and performs exactly one atomic Dock restart upon completion.
4. macOSIcons Cloud Gallery searches 10,000+ icons with sub-second response, caches thumbnails in memory, and injects `.icns` assets directly into targeted apps.
5. Launchpad SQLite Doctor successfully scans Dock database tables, removes ghost records, and executes icon cache purge commands cleanly.

**Key Technical Decisions & Mitigations:**
- Batch operations set `refresh: false` for all intermediate icon updates and trigger a single throttled `killall Dock` at queue completion to prevent Window Server crash loops (Pitfall 6).

---

### Phase 24: Code Quality, Dead Code Elimination, UI Audit & 100% Test Suite Verification

**Goal:** Conduct exhaustive quality assurance passes across Python and TypeScript codebases, ensuring zero dead code remnants, full WCAG accessibility compliance, clean TypeScript builds, and 100% passing test suites across Pytest and Vitest.

**Scope & Key Deliverables:**
- Python Pytest Suite: Update test fixtures, mock helpers, and route tests to achieve 100% pass rate with zero missing module import errors.
- TypeScript Vitest Suite: Update all unit and integration tests across retained components, stores, routers, and utilities in Happy-DOM to achieve 100% pass rate.
- TypeScript Build Validation: Run `tsc --noEmit` to verify zero type errors, unreferenced variables, or broken imports.
- UI & Accessibility Audit: Run `/gsd-ui-review` to verify color contrast ratios, focus rings, keyboard navigation, and unclipped layouts on macOS Sequoia.
- Code & Packaging Audit: Run `/gsd-code-review` and `./scripts/build_app.sh` to confirm clean PyInstaller and Electron packaging.

**Requirements Covered:**
- `QUAL-01`: Update Python Pytest test suite to achieve 100% passing rate with zero missing module import errors.
- `QUAL-02`: Update TypeScript Vitest test suite to achieve 100% passing rate across all retained components, stores, and routers.
- `QUAL-03`: Run full `/gsd-ui-review` and `/gsd-code-review` checks to verify zero dead code remnants, WCAG accessibility compliance, and clean packaging.

**Success Criteria:**
1. 100% of Python Pytest tests pass cleanly without deprecation warnings or import errors.
2. 100% of TypeScript Vitest tests pass cleanly in Happy-DOM across all retained components, stores, and routers.
3. `tsc --noEmit` passes with 0 type errors across the entire renderer, preload, and main codebases.
4. `/gsd-ui-review` and `/gsd-code-review` passes verify zero dead code remnants, WCAG accessibility compliance, and verified standalone packaging.

**Key Technical Decisions & Mitigations:**
- Eliminate obsolete test files alongside their corresponding source files to maintain test suite integrity throughout the refactoring lifecycle.

---

## Complete Requirements Traceability Matrix

| Requirement ID | Requirement Description | Target Phase | Status |
|---|---|---|---|
| **PURG-01** | Backend engine purge — Delete `core/agy_engine.py`, remove `/api/generate-ai` and `/api/agy/generate` endpoints from `mac_icon_studio.py`, remove `core.agy_engine` from `launchpad_ico.spec`, and delete `tests/test_agy_engine.py` | Phase 19 | Planned |
| **PURG-02** | Frontend AI purge — Delete `AgyGeneratorDrawer.ts`, `AgyGeneratorModal.ts`, `aiApi.ts`, and `aiStore.ts`. Remove `'ai-drawer'` modal type from `uiStore.ts`, and delete AI Vitest test files | Phase 19 | Planned |
| **PURG-03** | Canvas Studio purge — Delete `SquircleCanvas.ts`, `CanvasToolbar.ts`, `GradientEditor.ts`, `LucidePickerModal.ts`, `AngleDial.ts`, `StudioWorkspace.ts`, `CanvasStudioView.ts`, and `DockSimulator.ts`. Delete `canvasStore.ts`, `exportService.ts`, and canvas Vitest tests | Phase 19 | Planned |
| **PURG-04** | Lucide dataset & dependency purge — Delete `generate_lucide_dataset.py`, `lucide-icons.json`, backend route `/lucide-icons.json`, `tests/test_lucide_icons.py`, and remove unused dependencies (`lenis`, `@phosphor-icons/core`, `canvas-confetti`, `@fontsource/*`, `@nanostores/persistent`, `Pillow`) | Phase 19 | Planned |
| **STRM-01** | Streamline navigation sidebar to 3 core tabs: App Explorer (`⌘1`), Batch Workbench (`⌘2`), and macOSIcons Cloud Gallery (`⌘3`) | Phase 20 | Planned |
| **STRM-02** | Refactor `MainViewportRouter.ts` to manage only the 3 core views (`explorer`, `batch`, `gallery`) with zero lingering Studio references | Phase 20 | Planned |
| **STRM-03** | Refactor `RightInspector.ts`, `AppMetaInspector.ts`, `HeaderBar.ts`, and shortcuts modal to eliminate Studio/AI controls and provide direct quick actions for Cloud Search and Finder Reveal | Phase 20 | Planned |
| **A11Y-01** | Decommission global `Lenis` wheel event interception, establishing native hardware-accelerated CSS momentum scrolling (`overflow-y: auto`, `overscroll-behavior-y: contain`, `min-h-0` flex bounding) across all primary containers, modals, and lists with `.custom-scrollbar` glass styling | Phase 21 | Planned |
| **A11Y-02** | Restrict `-webkit-app-region: drag` strictly to the top header bar non-interactive background, ensuring full mouse wheel event pass-through on all viewport content | Phase 21 | Planned |
| **A11Y-03** | Fix contextual floating hover action menus in `AppCard.ts` by streamlining to 3 compact actions (<= 80px width) that fit within squircle bounds without wrapping, truncating, or distortion | Phase 22 | Planned |
| **A11Y-04** | Remove `contain: paint layout` from interactive card elements, implementing a fixed body portal pattern for popovers, tooltips, and candidate row dropdowns to eliminate boundary clipping | Phase 22 | Planned |
| **CORE-01** | Polish App Explorer 1-Click icon replacement, instant factory rollback, 150ms debounced Fuse.js instant search, filter chips, and native Finder drag-and-drop | Phase 23 | Planned |
| **CORE-02** | Polish Batch Workbench workflow for multi-app selection, automated candidate matching from macosicons.com, replacement row swapping, and atomic Dock restart | Phase 23 | Planned |
| **CORE-03** | Polish macOSIcons Cloud Gallery search (10,000+ community icons), multi-DPI `.icns` priority download, LRU thumbnail cache, and 1-click injection to selected app | Phase 23 | Planned |
| **CORE-04** | Polish Launchpad SQLite Doctor modal for anomaly diagnosis, orphaned ghost icon record removal, and icon cache purging | Phase 23 | Planned |
| **QUAL-01** | Update Python Pytest test suite to achieve 100% passing rate with zero missing module import errors | Phase 24 | Planned |
| **QUAL-02** | Update TypeScript Vitest test suite to achieve 100% passing rate across all retained components, stores, and routers | Phase 24 | Planned |
| **QUAL-03** | Run full `/gsd-ui-review` and `/gsd-code-review` checks to verify zero dead code remnants, WCAG accessibility compliance, and clean packaging | Phase 24 | Planned |

**Coverage:** 18 of 18 Milestone v5.0 requirements mapped across 6 phases (100% coverage).
