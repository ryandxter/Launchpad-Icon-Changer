# Roadmap: Launchpad Icon Studio & Changer (Milestone v4.0)

**Milestone:** v4.0 — Modern Desktop UI Overhaul & Liquid Studio Experience  
**Status:** Complete (All 6 Phases Verified ✓)  
**Created:** 2026-08-20  
**Target Completion:** Milestone v4.0 Release  

---

## Milestone Overview

Milestone v4.0 elevates Launchpad Icon Studio into an agency-grade, high-performance macOS desktop studio built on modern macOS Sequoia Human Interface Guidelines (HIG), authentic Apple continuous superellipse ($n=4.5$) curvature, and refined Liquid Dark Glassmorphism with Doppelrand double-bezel geometry.

Eliminating virtual DOM runtime overhead, the architecture is powered by **Vanilla TypeScript OOP Component Architecture** (`BaseComponent` lifecycle model), **Nanostores** for micro-reactive state synchronization, and **Tailwind CSS v4** zero-runtime CSS `@theme` tokens. High-DPI icon rasterization is driven by native HTML5 Canvas 2D with a fixed 1024×1024 Retina backing store and multi-pass compositing.

### Strategic Architecture Waves

```mermaid
graph TD
    classDef foundation fill:#16241b,stroke:#22c55e,stroke-width:2px,color:#f8fbf2;
    classDef core fill:#0c140e,stroke:#3b82f6,stroke-width:2px,color:#f8fbf2;
    classDef engine fill:#1f132b,stroke:#a855f7,stroke-width:2px,color:#f8fbf2;
    classDef integration fill:#2a1b0e,stroke:#f59e0b,stroke-width:2px,color:#f8fbf2;

    subgraph Wave1 ["Wave 1: Foundation & Design Language"]
        P13["Phase 13: macOS Sequoia Window Shell & Navigation (SHELL-01..04)"]:::foundation
        P14["Phase 14: Liquid Glass Tokens & Micro-Interactions (TOKN-01..03)"]:::foundation
    end

    subgraph Wave2 ["Wave 2: Core Workspace Experience"]
        P15["Phase 15: App Explorer Grid & Fast Filtering (EXPL-01..03)"]:::core
        P16["Phase 16: High-DPI Squircle Canvas & Dock Studio (STUD-01..04)"]:::core
    end

    subgraph Wave3 ["Wave 3: Injection Engine & Batch Operations"]
        P17["Phase 17: 1-Click Injection & Batch Workbench (INJC-01..03)"]:::engine
    end

    subgraph Wave4 ["Wave 4: Cloud Ecosystem & System Maintenance"]
        P18["Phase 18: Cloud Gallery, AGY AI & Launchpad Doctor (CLOD-01..03)"]:::integration
    end

    P13 --> P14
    P14 --> P15
    P14 --> P16
    P15 --> P17
    P16 --> P17
    P17 --> P18
```

---

## Phase Summary

| Phase | Name | Focus | Requirements Covered | Status |
|---|---|---|---|---|
| **Phase 13** | **macOS Sequoia Window Shell, Base Component Lifecycle & Multi-View Navigation** | 3-pane desktop layout (`hiddenInset`), 84px traffic-light clearance, collapsible sidebar, `BaseComponent` lifecycle, virtual view router, and companion right inspector. | `SHELL-01`, `SHELL-02`, `SHELL-03`, `SHELL-04` | Complete ✓ |
| **Phase 14** | **Liquid Dark Glass Design System, Micro-Interactions & Doppelrand Geometry** | Tailwind CSS v4 token architecture, Doppelrand double-bezel geometry, OLED Obsidian & Matcha palettes, ambient mesh lighting, Lenis smooth scrolling, and floating toast system. | `TOKN-01`, `TOKN-02`, `TOKN-03` | Complete ✓ |
| **Phase 15** | **App Explorer Grid, Instant Fuzzy Filtering & Card Quick-Actions** | Dual-mode grid/list application browser, sub-5ms Fuse.js search across `/Applications`, status pills (Custom, Native, Running), hover quick-actions, and multi-selection state. | `EXPL-01`, `EXPL-02`, `EXPL-03` | Complete ✓ |
| **Phase 16** | **High-DPI Squircle Canvas Studio, Gradient Editor & Asset Export** | 1024×1024 Retina canvas with Gabriel Lamé superellipse ($n=4.5$) math, multi-stop gradient editor, 1,500+ Lucide vector picker, live Dock simulator with parabolic spring physics, and `.icns`/PNG/clipboard export. | `STUD-01`, `STUD-02`, `STUD-03`, `STUD-04` | Complete ✓ |
| **Phase 17** | **1-Click Injection Engine, Finder Drag-and-Drop & Batch Workbench** | Swift `set_icon_extended` bridge, Finder drag-and-drop icon targets, 1-click factory restore with undo toast, and batch workbench with single atomic Dock restart. | `INJC-01`, `INJC-02`, `INJC-03` | Complete ✓ |
| **Phase 18** | **macOSIcons Cloud Gallery, AGY AI Synthesis Drawer & Launchpad Doctor** | Redesigned macOSIcons 10,000+ community gallery drawer, AGY AI icon generator with 6 macOS 3D style presets, and Launchpad SQLite Doctor. | `CLOD-01`, `CLOD-02`, `CLOD-03` | Complete ✓ |
| **Phase 17** | **1-Click Injection Engine, Finder Drag-and-Drop & Batch Workbench** | Non-destructive `NSWorkspace` injection with automatic factory backup and rollback, sandboxed Finder drag-and-drop (`webUtils.getPathForFile`), and atomic single-restart batch injection. | `INJC-01`, `INJC-02`, `INJC-03` | Complete |
| **Phase 18** | **macOSIcons Cloud Gallery, AGY AI Synthesis Drawer & Launchpad Doctor** | 10,000+ macOSIcons community gallery with 1-click injection, Google Antigravity (AGY) 3D AI icon drawer with 6 presets, Launchpad SQLite doctor & deep cache purge hub, and test suite verification. | `CLOD-01`, `CLOD-02`, `CLOD-03` | Complete |

---

## Phase Specifications

### Phase 13: macOS Sequoia Window Shell, Base Component Lifecycle & Multi-View Navigation

**Goal:** Establish the foundational 3-pane macOS desktop shell layout, component lifecycle framework (`BaseComponent`), traffic-light safe regions, collapsible sidebar, virtual view router, and companion right inspector panel.

**Scope & Key Deliverables:**
- Native `hiddenInset` window frame with non-conflicting drag header and 84px left traffic-light clearance (`.traffic-light-clearance`).
- Abstract `BaseComponent` lifecycle foundation with automated Nanostores unsubscription (`unsubs[]`) to eliminate memory leaks.
- Collapsible navigation sidebar (`NavSidebar`) with categorized sections (Library, Studio, Cloud & AI, Utilities), count badges, and keyboard shortcuts (`⌘1`–`⌘4`, `⌘S`).
- High-performance `MainViewportRouter` caching instantiated view controllers (`AppExplorerView`, `CanvasStudioView`, `CloudGalleryView`, `BatchWorkbenchView`) for zero-lag instant switching without state loss.
- Collapsible companion `RightInspector` container (`⌘I`) housing app metadata inspection and live Dock slots.

**Requirements Covered:**
- `SHELL-01`: Frameless macOS Sequoia desktop shell with 84px traffic-light clearance, non-conflicting drag header, active view breadcrumbs, and window state persistence.
- `SHELL-02`: Collapsible navigation sidebar with categorized sections (Library, Studio, Cloud & AI, Utilities), count badges, and keyboard navigation (`⌘1`–`⌘4`, `⌘S` collapse toggle).
- `SHELL-03`: Virtual multi-view viewport router caching instantiated view controllers (`AppExplorerView`, `CanvasStudioView`, `CloudGalleryView`, `BatchWorkbenchView`) for zero-lag instant switching without input loss.
- `SHELL-04`: Collapsible companion right inspector panel (`⌘I`) housing app metadata inspection, real-time live Dock preview, and quick AI generator widget.

**Success Criteria:**
1. Window shell renders with frameless titlebar styling, traffic-light clearance (`84px`), draggable header area with non-draggable interactive controls (`.app-no-drag`), and persisted window bounds across reboots.
2. Collapsible navigation sidebar mounts with categorized sections (Library, Studio, Cloud & AI, Utilities), live badge counters, and keyboard navigation (`⌘1`–`⌘4` view hotkeys, `⌘S` sidebar toggle).
3. `MainViewportRouter` instantiates and caches persistent view containers (`AppExplorerView`, `CanvasStudioView`, `CloudGalleryView`, `BatchWorkbenchView`), allowing instant view switching without re-rendering or losing ephemeral user state.
4. Collapsible companion inspector panel toggles via `⌘I` and header controls, hosting application metadata inspector and live Dock container slots without layout distortion.
5. `BaseComponent` lifecycle base class cleanly manages DOM creation, event delegation, and automatic Nanostores unsubscription (`unsubs[]`) on teardown.

**Key Technical Decisions & Mitigations:**
- Isolate `-webkit-app-region: drag` strictly to empty header strips and apply `.app-no-drag` to all buttons, tabs, and inputs to prevent mouse click hijacking (Pitfall 2).
- Use `BaseComponent` lifecycle hooks (`mount()`, `unmount()`, `track()`) to prevent event listener leaks during dynamic view switching (Pitfall 5).

---

### Phase 14: Liquid Dark Glass Design System, Micro-Interactions & Doppelrand Geometry

**Goal:** Implement the refined Liquid Dark Glass design token system in Tailwind CSS v4, Doppelrand double-bezel card borders, ambient radial mesh lighting, Lenis smooth kinetic physics, and the centralized toast notification system.

**Scope & Key Deliverables:**
- Tailwind CSS v4 `@theme` configuration with semantic CSS custom properties (`tokens.css`, `theme.css`, `animations.css`).
- OLED Obsidian (`#080f0a` / `#0c140e`) and Organic Matcha (`#f8fbf2`) themes with system appearance synchronization.
- Doppelrand double-bezel card styling (`inset 0 1px 1px 0 rgba(255,255,255,0.15)` + hairline border) with GPU isolation (`contain: paint`).
- Ambient radial mesh background lighting with GPU-accelerated pulse animation and zero startup flash.
- Lenis kinetic smooth scrolling and magnetic button hover interactions.
- Centralized `ToastSystem` for animated floating feedback toasts (success, error, progress, warning).

**Requirements Covered:**
- `TOKN-01`: Liquid Dark Glass design token system featuring Doppelrand double-bezel geometry (`inset 0 1px 1px 0 rgba(255,255,255,0.15)` + `1px border`), OLED obsidian backdrop (`#080f0a` / `#0c140e`), and Matcha accent palette.
- `TOKN-02`: Ambient radial mesh lighting backdrop with subtle GPU-accelerated pulse animation, automatic dark/light theme synchronization, and zero window flash on startup.
- `TOKN-03`: Kinetic physics including Lenis smooth scrolling, magnetic button hover interactions, and GPU containment (`contain: paint`) to eliminate multi-pass backdrop-filter GPU thrashing.

**Success Criteria:**
1. Tailwind CSS v4 design token system (`tokens.css`, `theme.css`) is fully active with OLED obsidian dark (`#080f0a` / `#0c140e`), organic light theme (`#f8fbf2`), and matcha accent palettes (`#22c55e`, `#16a34a`).
2. Doppelrand double-bezel geometry (`inset 0 1px 1px 0 rgba(255,255,255,0.15)` + outer hairline border) renders crisply across all cards and interactive surfaces with zero GPU blur thrashing (`contain: paint`).
3. Ambient radial mesh background lighting renders a GPU-accelerated pulsing mesh with zero window startup flash and automatic macOS dark/light mode synchronization.
4. Lenis smooth kinetic scrolling and magnetic hover interactions execute at sustained 60fps/120fps without triggering multi-pass backdrop-filter slowdowns.
5. Centralized `ToastSystem` delivers animated glass floating toasts for success, error, progress, and warning events with auto-dismiss and action buttons.

**Key Technical Decisions & Mitigations:**
- Restrict `backdrop-filter: blur(...)` strictly to fixed shell chrome and sidebar; style inner cards with semi-transparent solid backgrounds (`rgba(22, 36, 27, 0.75)`) with `contain: paint` to prevent GPU compositor thrashing on 4K/5K displays (Pitfall 1).
- Set initial HTML background to dark obsidian `#080f0a` in static template to eliminate white vibrancy startup flash (Pitfall 8).

---

### Phase 15: App Explorer Grid, Instant Fuzzy Filtering & Card Quick-Actions

**Goal:** Deliver an ultra-fast, responsive application browser capable of searching and categorizing 500+ installed macOS applications with compact visual cards, status indicators, quick-actions, and multi-selection state.

**Scope & Key Deliverables:**
- High-performance `AppExplorerView` with dual-mode grid and list rendering layouts.
- Compact `AppCard` components featuring high-DPI icon previews, bundle metadata, running indicators, and status pills (`Custom`, `Native`, `Running`).
- Sub-5ms Fuse.js fuzzy search filtering across `/Applications`, `~/Applications`, and `/System/Applications`.
- Category quick-filter pill chips (`All`, `Custom`, `Native`, `Running`) and global search shortcut (`⌘K`).
- Card hover quick-action menu (Load in Studio, Cloud Search, 1-Click Factory Restore, Finder Reveal).
- Multi-selection state management in `appStore.ts` with Shift+Click and ⌘+Click range selection.

**Requirements Covered:**
- `EXPL-01`: Dual-mode grid and list application browser with compact cards, high-DPI icon previews, status pills (Custom, Native, Running), and keyboard navigation.
- `EXPL-02`: Real-time fuzzy search across `/Applications`, `~/Applications`, and `/System/Applications` with category quick-filter chips and `⌘K` global search focus shortcut.
- `EXPL-03`: Quick-action card hover menu supporting 1-click loading into Customizer Studio, macOSIcons cloud search, 1-click factory icon restore, and Finder reveal (`showItemInFolder`).

**Success Criteria:**
1. Dual-mode grid and list application browser displays compact cards with high-DPI icon previews, bundle metadata, running status, and custom/native icon status pills.
2. Sub-5ms fuzzy search (`fuse.js`) filters installed applications across `/Applications`, `~/Applications`, and `/System/Applications`, with category filter chips (`All`, `Custom`, `Native`, `Running`) and `⌘K` global search focus shortcut.
3. Card hover quick-action menu allows 1-click loading into Customizer Studio, macOSIcons community search, 1-click factory icon restore, and native Finder reveal (`showItemInFolder`).
4. Multi-selection model in `appStore.ts` enables Shift+Click and ⌘+Click selection modes with a persistent count badge ready for batch operations.

**Key Technical Decisions & Mitigations:**
- Apply CSS `contain: content` to `AppCard` elements and debounce fuzzy search input (150ms) to ensure smooth scrolling and filtering across 500+ installed applications.
- Pre-cache extracted app icon PNGs in memory and revoke object URLs on teardown to prevent memory bloat.

---

### Phase 16: High-DPI Squircle Canvas Studio, Gradient Editor & Asset Export

**Goal:** Build the interactive 1024×1024 Retina squircle editor with authentic Gabriel Lamé superellipse math ($n=4.5$), multi-stop linear/radial gradient controls, local vector glyph library, drop shadow/sheen tuning, live Dock simulator, and multi-DPI export pipeline.

**Scope & Key Deliverables:**
- 1024×1024 Retina HTML5 Canvas backing store (`SquircleCanvas`) executing authentic Gabriel Lamé continuous superellipse math ($\|x/a\|^{4.5} + \|y/b\|^{4.5} = 1$).
- 3-pass draw sequence: Pass 1 (unclipped drop shadow) $\rightarrow$ Pass 2 (clipped gradient, sheen, vector glyph) $\rightarrow$ Pass 3 (specular border).
- Interactive multi-stop linear and radial gradient editor with draggable angle dial, color stops via `colord`, alpha opacity slider, and curated macOS Sequoia presets.
- Local vector glyph picker modal (`LucidePickerModal`) with 1,500+ searchable Lucide icons and scale/offset/shadow controls.
- Live `DockSimulator` mirroring canvas artwork in real-time with parabolic spring cursor magnification physics and running app indicator lights.
- Multi-resolution export pipeline generating `.icns` packages, multi-DPI PNG bundles (16px to 1024px), and macOS clipboard synchronization (`NSFilenamesPboardType`).

**Requirements Covered:**
- `STUD-01`: High-resolution 1024×1024 Retina canvas 2D rendering pipeline generating authentic Apple continuous superellipse squircle curvature ($\|x/a\|^{4.5} + \|y/b\|^{4.5} = 1$).
- `STUD-02`: Interactive multi-stop linear/radial gradient editor with draggable angle dial, color stops, alpha opacity slider, and curated macOS preset palettes via `colord`.
- `STUD-03`: Local vector icon library picker (1,500+ Lucide icons), custom SVG/PNG dropzone, glyph scaling/offset controls, and specular sheen / drop shadow adjustment.
- `STUD-04`: Multi-resolution export pipeline generating `.icns` packages, multi-DPI PNG bundles, and native macOS clipboard pasteboard synchronization (`NSFilenamesPboardType`).

**Success Criteria:**
1. HTML5 Canvas 2D engine renders continuous superellipse curvature ($\|x/a\|^{4.5} + \|y/b\|^{4.5} = 1$) on a 1024×1024 Retina backing store with 3-pass compositing (unclipped shadow $\rightarrow$ clipped gradient/glyph $\rightarrow$ specular border).
2. Interactive multi-stop gradient editor supports linear and radial modes, draggable angle dial, color stop manipulation via `colord`, alpha opacity slider, and curated macOS Sequoia preset palettes.
3. Local vector glyph picker modal provides offline search across 1,500+ Lucide icons with scale, position offset, and specular top sheen / drop shadow controls.
4. Live macOS Dock Simulator mirrors canvas artwork in real-time with parabolic cursor magnification physics and running app indicator lights.
5. Multi-resolution export pipeline generates valid `.icns` packages, multi-DPI PNG bundles (16px to 1024px), and synchronizes directly with the macOS clipboard (`NSFilenamesPboardType`).

**Key Technical Decisions & Mitigations:**
- Execute 3-pass draw sequence with `requestAnimationFrame` render coalescing to prevent canvas flicker and eliminate dark shadow clipping artifacts (Pitfall 3).
- Debounce state serialization to prevent Base64 bottlenecks during rapid slider adjustments (Pitfall 7).

---

### Phase 17: 1-Click Injection Engine, Finder Drag-and-Drop & Batch Workbench

**Goal:** Provide a rock-solid, non-destructive icon injection workflow supporting 1-click single-app injection, Finder drag-and-drop ingestion, and a batch workbench with queue telemetry and atomic single-restart Dock refresh.

**Scope & Key Deliverables:**
- 1-Click icon injection engine connecting canvas artwork or image files to targeted `.app` bundles via the native Cocoa helper.
- Automatic factory icon backup creation (`/Applications/Target.app/Icon\r` preservation) and 1-click instant rollback.
- Sandboxed Finder drag-and-drop `DropZone` integration using `webUtils.getPathForFile` with global window navigation suppression.
- Batch Workbench view (`BatchWorkbenchView`) with multi-app selection management, automated community icon matching, and bulk injection queue.
- Atomic single-restart Dock cache refresh: batch items inject with `refresh: false` and execute exactly one atomic Dock restart upon completion.

**Requirements Covered:**
- `INJC-01`: 1-Click icon injection engine targeting individual applications with instant system icon cache refresh and 1-click original factory icon rollback.
- `INJC-02`: Sandboxed Finder drag-and-drop ingestion with global navigation prevention, supporting direct drop of `.icns`, `.png`, `.jpg`, `.svg`, and `.app` bundles via `webUtils.getPathForFile`.
- `INJC-03`: Batch Workbench supporting multi-app selection, automatic community icon matching, bulk injection queue with progress telemetry, and single atomic Dock restart to prevent Window Server thrashing.

**Success Criteria:**
1. 1-Click injection applies custom icons to targeted `.app` bundles via the native Cocoa helper with automatic factory icon backup creation and 1-click instant rollback.
2. Drag-and-drop dropzones accept `.icns`, `.png`, `.jpg`, `.svg`, and `.app` files from Finder using `webUtils.getPathForFile` while preventing default Chromium window navigation.
3. Batch Workbench provides multi-app selection management, automated community icon matching, and a sequential injection queue with live progress percentage.
4. Batch injection executes with `refresh: false` for all intermediate items and performs exactly one atomic Dock restart upon queue completion, eliminating Dock crash loops.

**Key Technical Decisions & Mitigations:**
- Global window drag-over prevention (`e.preventDefault()`) and `webUtils.getPathForFile` preload bridging prevent browser navigation and missing file paths in sandboxed Electron 39+ (Pitfall 4).
- Decouple icon file writing from cache invalidation during batch operations, executing exactly one atomic `killall Dock` upon queue completion to prevent Dock crash loops (Pitfall 6).

---

### Phase 18: macOSIcons Cloud Gallery, AGY AI Synthesis Drawer & Launchpad Doctor

**Goal:** Integrate the expanded cloud ecosystem into the studio, including the 10,000+ community icon gallery, Google Antigravity (AGY) 3D generative AI drawer, and SQLite Launchpad database repair & icon cache purging hub.

**Scope & Key Deliverables:**
- Redesigned `CloudGalleryView` browsing 10,000+ community icons from macosicons.com with high-resolution thumbnails, author tags, fuzzy search, and 1-click direct injection.
- Google Antigravity (AGY) generative AI icon drawer (`AgyDrawerWidget` / `AgyFullModal`) featuring 6 curated 3D macOS style presets, prompt history, generation progress telemetry, and 1-click canvas import.
- Launchpad SQLite Doctor & Maintenance Hub (`MaintenanceModal`) for detecting orphaned/ghost database records, rebuilding the Launchpad database, and purging system icon caches (`lsregister` / `iconcache`).
- Full end-to-end regression test pass across all desktop views, keyboard shortcuts, IPC bridges, and sidecar communications.

**Requirements Covered:**
- `CLOD-01`: Redesigned macOSIcons 10,000+ community gallery drawer with high-resolution thumbnail grid, instant fuzzy search, tag filtering, and 1-click direct injection.
- `CLOD-02`: Google Antigravity (AGY) AI icon generator drawer featuring 6 macOS 3D style presets, prompt history, generation progress telemetry, and 1-click canvas import.
- `CLOD-03`: Launchpad SQLite Doctor & Maintenance Hub for detecting orphan/ghost database records, rebuilding Launchpad database, and purging system icon caches.

**Success Criteria:**
1. macOSIcons Cloud Gallery drawer allows browsing and searching 10,000+ community icons with high-res thumbnails, author tags, and 1-click direct injection to the active application.
2. Google Antigravity (AGY) AI generator drawer enables prompt-based icon creation with 6 curated 3D macOS style presets, generation progress telemetry, prompt history, and 1-click canvas import.
3. Launchpad SQLite Doctor scans for orphaned and ghost icon database records, repairs corrupted Launchpad tables, and triggers deep system icon cache purging (`lsregister` / `iconcache`).
4. Comprehensive end-to-end integration and UI tests verify all desktop views, keyboard navigation, and IPC bridge contracts with zero regressions.

**Key Technical Decisions & Mitigations:**
- Cache downloaded cloud thumbnails locally with in-memory LRU caching to eliminate repeated network fetches and API rate limit bottlenecks.
- Sanitize AGY AI prompt inputs and display real-time generation progress telemetry with timeout safeguards.

---

## Complete Requirements Traceability Matrix

| Requirement ID | Requirement Description | Target Phase | Status |
|---|---|---|---|
| **SHELL-01** | Frameless macOS Sequoia desktop shell with 84px traffic-light clearance, non-conflicting drag header, active view breadcrumbs, and window state persistence | Phase 13 | Complete |
| **SHELL-02** | Collapsible navigation sidebar with categorized sections (Library, Studio, Cloud & AI, Utilities), count badges, and keyboard navigation (`⌘1`–`⌘4`, `⌘S`) | Phase 13 | Complete |
| **SHELL-03** | Virtual multi-view viewport router caching instantiated view controllers (`AppExplorerView`, `CanvasStudioView`, `CloudGalleryView`, `BatchWorkbenchView`) for zero-lag instant switching | Phase 13 | Complete |
| **SHELL-04** | Collapsible companion right inspector panel (`⌘I`) housing app metadata inspection, real-time live Dock preview, and quick AI generator widget | Phase 13 | Complete |
| **TOKN-01** | Liquid Dark Glass design token system featuring Doppelrand double-bezel geometry, OLED obsidian backdrop (`#080f0a` / `#0c140e`), and Matcha accent palette | Phase 14 | Complete |
| **TOKN-02** | Ambient radial mesh lighting backdrop with subtle GPU-accelerated pulse animation, automatic dark/light theme synchronization, and zero window flash on startup | Phase 14 | Complete |
| **TOKN-03** | Kinetic physics including Lenis smooth scrolling, magnetic button hover interactions, and GPU containment (`contain: paint`) to eliminate backdrop-filter GPU thrashing | Phase 14 | Complete |
| **EXPL-01** | Dual-mode grid and list application browser with compact cards, high-DPI icon previews, status pills (Custom, Native, Running), and keyboard navigation | Phase 15 | Complete |
| **EXPL-02** | Real-time fuzzy search across `/Applications`, `~/Applications`, and `/System/Applications` with category quick-filter chips and `⌘K` global search focus shortcut | Phase 15 | Complete |
| **EXPL-03** | Quick-action card hover menu supporting 1-click loading into Customizer Studio, macOSIcons cloud search, 1-click factory icon restore, and Finder reveal | Phase 15 | Complete |
| **STUD-01** | High-resolution 1024×1024 Retina canvas 2D rendering pipeline generating authentic Apple continuous superellipse squircle curvature ($\|x/a\|^{4.5} + \|y/b\|^{4.5} = 1$) | Phase 16 | Complete |
| **STUD-02** | Interactive multi-stop linear/radial gradient editor with draggable angle dial, color stops, alpha opacity slider, and curated macOS preset palettes via `colord` | Phase 16 | Complete |
| **STUD-03** | Local vector icon library picker (1,500+ Lucide icons), custom SVG/PNG dropzone, glyph scaling/offset controls, and specular sheen / drop shadow adjustment | Phase 16 | Complete |
| **STUD-04** | Multi-resolution export pipeline generating `.icns` packages, multi-DPI PNG bundles, and native macOS clipboard pasteboard synchronization (`NSFilenamesPboardType`) | Phase 16 | Complete |
| **INJC-01** | 1-Click icon injection engine targeting individual applications with instant system icon cache refresh and 1-click original factory icon rollback | Phase 17 | Complete |
| **INJC-02** | Sandboxed Finder drag-and-drop ingestion with global navigation prevention, supporting direct drop of `.icns`, `.png`, `.jpg`, `.svg`, and `.app` bundles via `webUtils.getPathForFile` | Phase 17 | Complete |
| **INJC-03** | Batch Workbench supporting multi-app selection, automatic community icon matching, bulk injection queue with progress telemetry, and single atomic Dock restart | Phase 17 | Complete |
| **CLOD-01** | Redesigned macOSIcons 10,000+ community gallery drawer with high-resolution thumbnail grid, instant fuzzy search, tag filtering, and 1-click direct injection | Phase 18 | Complete |
| **CLOD-02** | Google Antigravity (AGY) AI icon generator drawer featuring 6 macOS 3D style presets, prompt history, generation progress telemetry, and 1-click canvas import | Phase 18 | Complete |
| **CLOD-03** | Launchpad SQLite Doctor & Maintenance Hub for detecting orphan/ghost database records, rebuilding Launchpad database, and purging system icon caches | Phase 18 | Complete |

**Coverage:** 20 of 20 Milestone v4.0 requirements mapped across 6 phases (100% completion).
