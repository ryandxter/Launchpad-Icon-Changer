# Feature Research: Milestone v5.0 Streamlined Icon Manager & Desktop Accessibility Overhaul

**Domain:** macOS Desktop Application Icon Manager, Batch Injection Engine & Launchpad Maintenance  
**Researched:** 2026-08-20  
**Confidence:** HIGH (Grounded in macOS Sequoia 15.0+ HIG, Electron 39+ Architecture, Vanilla TS + Tailwind CSS v4 Engine, Native Cocoa NSWorkspace Core, and Empirical UI/UX Accessibility Audits)

---

## Executive Summary & Milestone v5.0 Scope

Milestone v5.0 pivots **Launchpad Icon Studio & Changer** into a razor-focused, lightning-fast, and accessible macOS desktop utility. By systematically purging non-functional generative AI features and the redundant in-app canvas drawing studio, v5.0 reclaims memory, eliminates bundle bloat, and concentrates 100% on the core product value: **effortless single-app and batch application icon customization from macosicons.com & local assets, accompanied by Launchpad SQLite database repair**.

Crucially, Milestone v5.0 resolves critical desktop accessibility defects:
1. **Mouse Wheel & Trackpad Scrolling**: Eliminating global window scroll interception traps (Lenis hijacking) to restore fluid, native momentum scrolling across all views, modals, lists, and drawers.
2. **Contextual Floating Hover Menus**: Re-architecting action bars, toolbars, and hover overlays so they never wrap, truncate, or get clipped by parent containers with `overflow: hidden` or `contain: paint layout`.

---

## Feature Landscape

```
+---------------------------------------------------------------------------------------------------+
|                                 MILESTONE v5.0 FEATURE LANDSCAPE                                   |
+---------------------------------------------------------------------------------------------------+
|  [RETAINED & POLISHED]               [ACCESSIBILITY & ERGONOMICS]        [PERMANENTLY PURGED]     |
|  - App Explorer (Single-App Change)  - Mouse Wheel Scroll Engine (All Views) - AGY AI Generator   |
|  - Batch Apply Workbench             - Unclipped Contextual Hover Menus   - Canvas Customizer     |
|  - macOSIcons 10k+ Cloud Gallery     - Kinetic Momentum Trackpad Scroll   - Squircle Studio & Dial|
|  - Launchpad SQLite Doctor           - Visual Glass Scrollbars            - Lucide Vector Library |
|  - Finder Drag & Drop Ingestion      - Keyboard & Range Selection (Shift) - AI Preset Engine      |
+---------------------------------------------------------------------------------------------------+
```

### Table Stakes (Users Expect These)

Features users assume exist in a modern macOS desktop utility. Missing any of these causes the application to feel broken, frustrating, or inaccessible.

| Feature | Why Expected | Complexity | Implementation Notes |
|---------|--------------|------------|----------------------|
| **Native Mouse Wheel & Trackpad Scrolling Across All Views** | macOS desktop apps must respond immediately to mouse wheel scrolling and trackpad momentum flicks on all scrollable views without requiring keyboard arrows or manual scrollbar dragging. | MEDIUM | Remove global `window` Lenis wheel interception. Enforce native hardware-accelerated scrolling (`overflow-y: auto`, `overscroll-behavior: contain`) on `#app-explorer-viewport`, `#batch-table-container`, `#macosicons-gallery-section`, `#doctor-modal-card`, and modal list bodies. |
| **Unclipped & Non-Wrapping Contextual Action Menus** | Quick actions on app cards, list items, and gallery cards must render cleanly with proper flex dimensions (`flex-nowrap`, `shrink-0`) and adequate spacing, never getting cut off by card boundaries or squircle clips. | LOW | Redesign hover overlays to sit cleanly on cards with fixed non-wrapping widths, or float above containers with appropriate padding and `z-index` layering. Remove deleted Studio/AI buttons to reduce action bar width from 130px to <75px. |
| **System Application Discovery & Instant Keystroke Search** | Users expect immediate scanning of `/Applications`, `~/Applications`, and `/System/Applications` with instantaneous fuzzy filtering (<5ms latency) and `⌘K` global search focus. | LOW | Fast multi-directory scanning, cached bundle metadata, 150ms debounced keystroke matching against app name and bundle ID, instant clear button (`Escape` / `✕`). |
| **1-Click Icon Injection & Instant Rollback** | The primary utility value: changing an app icon instantly without opening Terminal or modifying `Info.plist`, plus 1-click restore to original factory icon. | HIGH | Precompiled native Swift Cocoa helper invoking `NSWorkspace.setIcon:forFile:options:`, writing extended attribute `com.apple.ResourceFork` / `kCustomIconAttribute`. Automatically cleans Dock cache and touches bundle timestamp. |
| **Sandboxed Finder Drag-and-Drop Dropzones** | Mac users naturally drag images (`.icns`, `.png`, `.jpg`, `.svg`, `.webp`) or `.app` bundles from Finder directly into the window onto application cards or the workbench. | MEDIUM | Electron Preload `webUtils.getPathForFile` bridge with drag guard overlay (`dragenter`/`dragover`/`drop`), global navigation prevention, and inline base64/file path injection. |
| **macOSIcons Cloud Gallery (10,000+ Community Icons)** | Users want immediate in-app access to high-quality community icons from `macosicons.com` with category tags, fuzzy search, multi-DPI `.icns` priority downloading, and direct 1-click injection. | MEDIUM | Asynchronous REST client with pagination, tag filtering, LRU memory-bounded thumbnail caching, multi-resolution preview modal, and direct assignment to any installed app. |
| **Batch Apply Workbench** | Bulk customization: selecting multiple applications, automatically fetching matching community icons, adjusting individual rows, skipping apps, and applying all in a single atomic Dock restart. | HIGH | Multi-selection state (`Set<string>`), parallel API search, candidate replacement comparison rows (Target App vs Candidate Icon), per-row alternative swapping, and batched queue execution. |
| **Launchpad SQLite Doctor & Icon Cache Purge** | Fixes orphaned ghost icons (deleted apps still lingering in Launchpad) and resolves corrupt QuickLook/Dock icon caches. | MEDIUM | Safe SQLite transaction on `com.apple.dock.launchpad/db`, anomaly diagnostic report, orphaned record purge, default grid reset, and atomic Dock daemon restart. |
| **macOS Sequoia Frameless Shell & Sidebar Navigation** | Native macOS aesthetics: collapsible sidebar navigation (`⌘S`), traffic light clearance (`{ x: 18, y: 18 }`), window dragging (`-webkit-app-region: drag`), and dark/light theme synchronization. | LOW | Frameless Electron `hiddenInset` window with 3 core navigation tabs (App Explorer `⌘1`, Batch Workbench `⌘2`, macOSIcons Cloud `⌘3`), system doctor trigger, and OLED obsidian glass styling. |

---

### Differentiators (Competitive Advantage)

Features that set Launchpad Icon Studio v5.0 apart from legacy utilities (Image2icon, Icon Slate) and web-only repositories:

| Feature | Value Proposition | Complexity | Implementation Notes |
|---------|-------------------|------------|----------------------|
| **Parallel Community Auto-Matching Engine** | Users can select 30+ applications at once and click "Auto-Match Community". The system concurrently queries `macosicons.com`, scores name matches, and populates candidates in seconds. | HIGH | Concurrency-limited promise pool querying API, fuzzy score ranking against app display name, and live telemetry progress bar (`$batchProgress`). |
| **Non-Destructive ResourceFork Injection** | Unlike crude tools that overwrite internal `.icns` files inside `.app` bundles, our Cocoa engine sets the macOS ResourceFork attribute. This preserves Gatekeeper signatures, prevents Hardened Runtime crashes, and allows instant 100% factory rollback. | HIGH | Pure Cocoa `NSWorkspace` API execution via native universal Swift binary helper (`launchpad_helper`), avoiding binary mutation or SIP disabling. |
| **Integrated SQLite 3 Launchpad DB Anomaly Scanner** | Automatic detection and 1-click repair of orphaned bundle paths, broken group IDs, and duplicate ghost icons in the Launchpad SQLite database without manual SQL queries or Terminal commands. | MEDIUM | Structured SQLite query inspecting `apps`, `items`, and `groups` tables in `~/Library/Application Support/Dock/*.db`, generating a diagnostic scorecard. |
| **Dual Grid / List Adaptive Ergonomics with Keyboard Range Selection** | Power-user selection ergonomics: `Shift+Click` for continuous range selection, `⌘+Click` for toggle selection, `⌘A` to select all filtered apps, and instant Grid (80px squircle cards) vs List (compact row strips) view toggle. | MEDIUM | Fine-grained selection store (`$selectedAppPaths`), anchor index tracking, reactive checkbox synchronization, and floating batch action capsule. |
| **Native macOS Clipboard Bridge (`NSFilenamesPboardType`)** | 1-click "Copy Icon to Clipboard" writes both raw PNG bitmap data and native Cocoa pasteboard types, allowing users to paste directly into Finder's `Get Info` window (`⌘I` -> `⌘V`). | LOW | Electron IPC bridge invoking `clipboard.writeImage` and `clipboard.writeBuffer` with Cocoa pasteboard types. |
| **Zero-Lag Liquid Glass & Doppelrand Design Language** | Agency-grade visual polish with obsidian surfaces, hairline glass borders, subtle ambient lighting mesh, and GPU paint containment (`contain: paint layout`) ensuring constant 60/120fps UI responsiveness. | LOW | Tailwind CSS v4 `@theme` design tokens, CSS hardware acceleration, and zero layout-shift glass blur shaders. |

---

### Anti-Features (What Must Stay Removed & Guardrails)

Milestone v5.0 explicitly removes and prevents problematic features that cause bloat, maintenance overhead, API failures, or poor desktop UX:

| Anti-Feature | Why Requested | Why Problematic & Why Removed in v5.0 | Alternative / Better Approach |
|--------------|---------------|----------------------------------------|------------------------------|
| **AGY AI Generator Subsystem (PURGED)** | Users liked the idea of generating icons via AI text prompts in-app. | Generative AI models produce inconsistent squircle geometry, introduce slow 10-30s API latency, require fragile external API keys/servers, bloat the backend (`core/agy_engine.py`), and deliver inferior results compared to human-crafted community icons. | **Search 10,000+ community icons on macosicons.com** or import professional icons generated in dedicated AI/design tools. |
| **Canvas Customizer Studio (PURGED)** | Desire to draw or build icons from scratch (squircle editor, gradient angle dials, Lucide glyphs, layer tools). | Redundant with dedicated design tools (Figma, Illustrator, Sketch). Adds 1,000+ lines of custom canvas 2D rasterization code, gradient math, and asset packaging overhead that distracts from high-speed icon management. | **Drag-and-drop ingestion of standard `.icns`, `.png`, and `.svg` files** created in Figma or downloaded from the web. |
| **Global Window Scroll Hijacking (Lenis on Window)** | Web design trend for smooth momentum scrolling. | On Electron desktop with fixed viewport containers (`h-screen overflow-hidden`), Lenis captures wheel events globally on `window` and calls `preventDefault()`. This **completely breaks mouse wheel scrolling** on all nested scroll containers (`overflow-y-auto`, modals, drawers, sidebar)! | **macOS Native Hardware-Accelerated Momentum Scrolling**. Standard CSS `overflow-y: auto`, `-webkit-overflow-scrolling: touch`, and `overscroll-behavior: contain`. Provides silky 120Hz ProMotion scrolling without JS interception bugs. |
| **Monolithic `Info.plist` Mutation & Bundle Overwrite** | Assumption that replacing files inside `/Applications/Target.app/Contents/Resources/` is "permanent". | Mutating bundle contents breaks Apple Gatekeeper code signatures, triggers macOS Hardened Runtime blocks, trips anti-malware scanners, and is wiped on app updates. | **Cocoa `NSWorkspace` ResourceFork extended attributes** (`com.apple.ResourceFork` / `kCustomIconAttribute`), preserving code signatures and surviving updates. |
| **Forcing SIP Disabling (`csrutil disable`) for System Apps** | Desire to modify Finder, Safari, App Store, and System Settings icons. | Modifying root system apps requires disabling System Integrity Protection (SIP) in Recovery Mode, creating severe security vulnerabilities and breaking macOS system updates. | **Visual "System App" badge** in App Explorer. Protects users from accidental root corruption while supporting user-space aliases and Launchpad redirects. |
| **Mandatory Cloud Accounts & Telemetry Tracking** | Standard SaaS user tracking and cloud synchronization. | Creates login friction, introduces network dependency for offline local operations, and violates user privacy by uploading installed application lists. | **100% Local-First Architecture**. Zero login, zero telemetry, full offline functionality for local icon injection and Launchpad repair. |
| **Internal Vector Pen / Bezier Spline Editor** | Requests to draw custom vector shapes inside the desktop app. | Extreme development complexity, poor UX compared to dedicated vector apps. | **Vector SVG File Dropzone** allowing users to design in Figma/Illustrator and drag-and-drop directly into the app. |

---

## Detailed UX Behavior Requirements & Ergonomics

### 1. Mouse Wheel & Kinetic Momentum Scrolling Specifications

```
+---------------------------------------------------------------------------------------------------+
|                              MOUSE WHEEL SCROLLING ARCHITECTURE                                   |
+---------------------------------------------------------------------------------------------------+
|                                                                                                   |
|  [ Electron Frameless Window ]                                                                    |
|  └── [ #mac-shell-root (w-screen h-screen overflow-hidden) ]                                       |
|       ├── [ HeaderBar (h-14 shrink-0 app-drag-region) ]                                           |
|       └── [ #mac-shell-viewport (h-[calc(100vh-56px)] flex-row overflow-hidden) ]                 |
|            ├── [ NavSidebar (w-[240px] overflow-y-auto custom-scrollbar) ]                        |
|            │    └──> Wheel events scroll sidebar links naturally                                  |
|            ├── [ MainViewportRouter (flex-1 h-full min-h-0 overflow-hidden) ]                    |
|            │    ├── [ AppExplorerView (h-full flex-col min-h-0) ]                                 |
|            │    │    └── [ #app-explorer-viewport (flex-1 overflow-y-auto custom-scrollbar) ]    |
|            │    │         └──> Wheel events scroll 100+ app cards smoothly (0ms latency)          |
|            │    ├── [ BatchWorkbenchView (h-full flex-col min-h-0) ]                             |
|            │    │    └── [ #batch-table-container (flex-1 overflow-y-auto custom-scrollbar) ]    |
|            │    │         └──> Wheel events scroll batch comparison rows                          |
|            │    └── [ CloudGalleryView (h-full flex-col min-h-0) ]                                |
|            │         └── [ #macosicons-gallery-section (flex-1 overflow-y-auto custom-scrollbar) ]|
|            │              └──> Wheel events scroll 10k+ icon grid smoothly                        |
|            └── [ RightInspector (w-[340px] overflow-y-auto custom-scrollbar) ]                    |
|                 └──> Wheel events scroll app metadata and Dock preview cards                      |
|                                                                                                   |
|  [ Modals & Dialogs (DoctorModal, IconPreviewModal, AppPickerOverlay) ]                           |
|  └──> Fixed backdrop (z-50) with inner card (max-h-[90vh] overflow-y-auto custom-scrollbar)       |
|  └──> Wheel events scroll inner anomaly lists & app pickers with overscroll-behavior: contain     |
+---------------------------------------------------------------------------------------------------+
```

#### Acceptance Criteria for Scrolling:
1. **Zero Global Wheel Interception**: No script (`motionEngine` or third-party smooth scroll library) may attach a non-passive `wheel` event listener calling `preventDefault()` to `window` or `document`.
2. **Immediate Responsiveness**: Rolling the mouse wheel over `#app-explorer-viewport`, `#batch-table-container`, `#macosicons-gallery-section`, `DoctorModal`, `IconPreviewModal`, or `NavSidebar` must instantly scroll the content with 0ms delay.
3. **Hardware Acceleration**: All scroll containers must include `min-h-0`, `flex-1`, `overflow-y: auto`, `-webkit-overflow-scrolling: touch`, and `overscroll-behavior: contain`.
4. **Visual Glass Scrollbars**: Replace invisible `.no-scrollbar` on primary viewports with sleek `.custom-scrollbar` featuring a thin, translucent glass thumb (`width: 6px`, `border-radius: 4px`, `background: rgba(255,255,255,0.15)`, hovering to `0.35`) so users have visual scroll position feedback and can drag the scrollbar if desired.
5. **Overscroll Isolation**: Modals and dropdowns must contain their scroll events so that scrolling to the top or bottom of a modal list does not bounce or scroll the underlying background view.

---

### 2. Contextual Floating Hover Menus & Action Toolbars

#### Problem Analysis in Prior Versions:
In previous versions, `AppCard.ts` attempted to cram 4 action buttons (Edit in Studio [28px], Cloud Search [28px], Restore Factory [28px], Reveal in Finder [28px] + gaps = 130px width) into an 80px x 80px squircle container with `overflow: hidden`. This caused buttons to wrap into ugly multi-row stacks or get clipped entirely by the squircle boundary.

#### Redesigned v5.0 Hover Action Architecture:

```
+---------------------------------------------------------------------------------------------------+
|                             AppCard Grid Mode (210px x 220px Card)                                |
+---------------------------------------------------------------------------------------------------+
|  +---------------------------------------------------------------------------------------------+  |
|  | [Checkbox]                                                               [System / Run Pill]|  |
|  |                                                                                             |  |
|  |                             +-------------------------------+                               |  |
|  |                             |     80px Squircle Icon        |                               |  |
|  |                             |   (Native / Custom Icon)      |                               |  |
|  |                             +-------------------------------+                               |  |
|  |                                                                                             |  |
|  |                             Application Title (14px Bold)                                   |  |
|  |                             com.bundle.identifier (11px Mono)                               |  |
|  |                                                                                             |  |
|  |  [ FLOATING CONTEXTUAL HOVER ACTION CAPSULE - 3 Focused Actions, flex-nowrap, shrink-0 ]    |  |
|  |  +---------------------------------------------------------------------------------------+  |  |
|  |  | [ 🔍 Search Cloud ]  |  [ ↺ Restore Factory (if custom) ]  |  [ 📂 Finder Reveal ]     |  |  |
|  |  +---------------------------------------------------------------------------------------+  |  |
|  |  (Width: ~108px max | Fits comfortably in 210px card | Never wraps | Never clipped)         |  |
|  +---------------------------------------------------------------------------------------------+  |
+---------------------------------------------------------------------------------------------------+
```

#### Acceptance Criteria for Contextual Hover Menus:
1. **Purged Studio & AI Triggers**: Remove the "Edit in Studio" and "AI Generator" buttons from all card overlays, list rows, inspector panels, and header bars.
2. **Fixed Action Geometry (Grid Mode)**:
   - Action buttons are grouped into a floating pill bar positioned either at the bottom of the card or as a clean overlay above the icon.
   - Layout strictly enforces `display: flex`, `flex-direction: row`, `flex-wrap: nowrap`, `align-items: center`, `justify-content: center`, `gap: 6px`.
   - Maximum width of 3 buttons (Search Cloud, Restore Factory, Finder Reveal) is 3 × 28px + 12px gap = **96px**, which sits comfortably inside the 210px minimum card width with 0% risk of clipping.
3. **Fixed Action Geometry (List Mode)**:
   - Action strip on the right column has `flex-shrink: 0`, `flex-wrap: nowrap`, and `min-width: 96px`.
   - Text elements (Name, Bundle ID) use `truncate`, `min-w-0`, and `flex-1` so they never push action buttons off-screen on narrow window sizes.
4. **macOSIcons Gallery Cards**:
   - Action row at the bottom of each gallery card features: `[ ⚡ Inject (flex-1) ]`, `[ 🔍 Inspect (28px shrink-0) ]`, `[ ⬇ ICNS (28px shrink-0) ]`.
   - No "Send to Studio" button.
   - Total width fits 100% of card width with `flex-nowrap`.
5. **Batch Workbench Comparison Rows**:
   - Target Application (col-span-5) → Transfer Arrow (col-span-1) → Candidate Match (col-span-4) → Row Actions (col-span-2, `flex-nowrap`, `justify-end`, `gap-1.5`): `[ ⇄ Swap ]`, `[ 👁 Skip ]`, `[ ✕ Remove ]`.
   - Candidate Swap popover uses fixed viewport portal (`fixed inset-0 z-50`) with backdrop blur and inner list scrolling, eliminating all parent container clipping.

---

## Feature Dependencies

```
[ macOS Sequoia Frameless Shell & Navigation (SHELL-01 / STRM-01) ]
    ├──hosts──> [ App Explorer View (EXPL-01 / EXPL-02) ]
    │                ├──renders──> [ Unclipped AppCard Grid & List (A11Y-02) ]
    │                ├──scrolls──> [ Native Mouse Wheel Scroll Engine (A11Y-01) ]
    │                ├──accepts──> [ Finder Drag-and-Drop Dropzone (INJC-02) ]
    │                └──triggers─> [ 1-Click Injection & Rollback (INJC-01) ]
    │
    ├──hosts──> [ Batch Apply Workbench (INJC-03) ]
    │                ├──queries──> [ macOSIcons Community API (CLOD-01) ]
    │                ├──scrolls──> [ Native Mouse Wheel Scroll Engine (A11Y-01) ]
    │                └──executes─> [ Atomic Batch Injection Queue (INJC-03) ]
    │
    ├──hosts──> [ macOSIcons Cloud Gallery (CLOD-01) ]
    │                ├──scrolls──> [ Native Mouse Wheel Scroll Engine (A11Y-01) ]
    │                ├──inspects─> [ Multi-Resolution Preview Modal (CLOD-01) ]
    │                └──triggers─> [ Direct 1-Click Injection (INJC-01) ]
    │
    └──hosts──> [ Launchpad SQLite Doctor (CLOD-03) ]
                     ├──scans────> [ SQLite 3 Launchpad DB Records ]
                     ├──purges───> [ Orphaned Ghost Icons & Caches ]
                     └──restarts─> [ macOS Dock & Launchpad Daemons ]

[ Cocoa Swift Injection Helper (CORE-01) ]
    └──executes──> [ NSWorkspace.setIcon:forFile:options: (ResourceFork API) ]
                       └──refreshes──> [ macOS QuickLook & Dock Cache ]

[ PURGED IN v5.0 (PURG-01 / PURG-02) ]
    ├── X - AGY AI Generator Engine (`core/agy_engine.py` & AI drawer/modal)
    └── X - Canvas Customizer Studio (Squircle canvas, gradient dial, Lucide picker)
```

### Dependency Notes

- **`STRM-01` (Streamlined Navigation) simplifies `SHELL`**: Removing Canvas Studio and AI Generator reduces sidebar navigation tabs to 3 primary views: App Explorer (`⌘1`), Batch Workbench (`⌘2`), and macOSIcons Cloud (`⌘3`), plus the Launchpad Doctor modal.
- **`A11Y-01` (Mouse Wheel Scroll Engine) empowers all 3 views & modals**: Every view container and modal list relies on native scroll mechanics without JS interception.
- **`A11Y-02` (Unclipped Contextual Menus) depends on `PURG-02`**: Removing Studio and AI action buttons allows the card hover action bar to shrink from 130px to 96px, eliminating clipping and wrapping completely.
- **`INJC-01` (Injection Engine) feeds App Explorer, Batch Workbench, and Cloud Gallery**: A unified `InjectionService` handles single-app injection, drag-and-drop replacement, batch queuing, and cloud assignment.

---

## MVP Definition (Milestone v5.0)

### Launch With (Milestone v5.0 Core Release)

The exact features required for a complete, accessible, and polished v5.0 release:

- [ ] **Complete Purge of AGY AI Generator (`PURG-01`)**
  - Delete `core/agy_engine.py`, AI backend API endpoints in `mac_icon_studio.py`, `AgyGeneratorDrawer.ts`, `AgyGeneratorModal.ts`, `aiStore.ts`, and test suites (`test_agy_engine.py`).
  - Remove all AI buttons, prompt history, and AI sidebar/inspector entries.
- [ ] **Complete Purge of Canvas Icon Customizer Studio (`PURG-02`)**
  - Delete `CanvasStudioView.ts`, `SquircleCanvas.ts`, `CanvasToolbar.ts`, `GradientEditor.ts`, `LucidePickerModal.ts`, `AngleDial.ts`, `StudioWorkspace.ts`, `canvasStore.ts`, `generate_lucide_dataset.py`, and `test_lucide_icons.py`.
  - Remove all canvas editing tools, Lucide glyph libraries, and gradient dials.
- [ ] **Streamlined 3-View Sidebar Navigation & Routing (`STRM-01`)**
  - Update `NavSidebar.ts`, `HeaderBar.ts`, and `MainViewportRouter.ts` to cleanly route between:
    1. **App Explorer** (`⌘1`)
    2. **Batch Workbench** (`⌘2`)
    3. **macOSIcons Cloud Gallery** (`⌘3`)
    4. **Launchpad Doctor** (System Modal)
- [ ] **Native Fluid Mouse Wheel & Trackpad Scrolling Engine (`A11Y-01`)**
  - Decommission global Lenis window interception in `motionEngine.ts`.
  - Configure all scrollable viewports (`#app-explorer-viewport`, `#batch-table-container`, `#macosicons-gallery-section`, `DoctorModal`, `IconPreviewModal`, `NavSidebar`, `RightInspector`) with `overflow-y: auto`, `min-h-0`, `overscroll-behavior: contain`, and `.custom-scrollbar` styling.
  - Verify effortless mouse wheel and trackpad kinetic scrolling across all views on macOS.
- [ ] **Unclipped & Non-Wrapping Contextual Action Menus (`A11Y-02`)**
  - Redesign `AppCard.ts` (Grid & List), `BatchWorkbenchView.ts`, and `MacosiconsGallery.ts` action bars with strict `flex-nowrap`, `shrink-0`, and adequate sizing.
  - Guarantee zero button truncation, clipping, or wrapping on any screen size.
- [ ] **App Explorer Single-App Customization & Rollback (`EXPL-01`, `EXPL-02`, `INJC-01`)**
  - Instant fuzzy search, category filters (`All`, `Custom`, `Native`, `Running`, `System`), 1-click cloud search, 1-click factory restore, and Finder reveal.
- [ ] **Sandboxed Finder Drag-and-Drop Ingestion (`INJC-02`)**
  - Direct drop of `.icns`, `.png`, `.jpg`, `.svg`, `.webp`, or `.app` bundles onto cards or workbench via `webUtils.getPathForFile`.
- [ ] **Batch Apply Workbench with Community Auto-Matching (`INJC-03`)**
  - Multi-app selection, parallel macosicons.com auto-matching, candidate swap modal, skip toggles, queue progress bar, and atomic Dock restart.
- [ ] **macOSIcons Cloud Gallery Search & Injection (`CLOD-01`)**
  - Search 10,000+ icons, category chips, LRU thumbnail cache, multi-DPI ICNS download, and direct 1-click injection.
- [ ] **Launchpad SQLite Doctor & Maintenance Hub (`CLOD-03`)**
  - Diagnostic scan, orphaned record cleanup, layout reset, and icon cache purge.
- [ ] **Comprehensive UI & Code Review Pass (`QUAL-01`)**
  - Zero dead code, 100% passing Vitest and Pytest test suites, and strict WCAG accessibility compliance.

---

### Add After Validation (v5.1 - v5.2)

Features to introduce once the streamlined v5.0 core is deployed and validated:

- [ ] **Offline Community Icon Cache & Favorites (v5.1)** — Bookmark favorite macosicons.com icons locally for instant offline re-use.
- [ ] **Icon Theme Pack Export / Import Bundles (v5.1)** — Export a configured set of 30+ custom icons as a `.macpack` bundle and share with other Macs.
- [ ] **Launchpad Visual Grid Drag-and-Drop Reorganizer (v5.2)** — Visual representation of Launchpad pages allowing drag-and-drop icon reordering and folder organization.

---

### Future Consideration (v6.0+)

Features to defer until long-term desktop adoption:

- [ ] **Menubar Quick Drop Mini-Tray (v6.0)** — Compact popup window from macOS menubar for instant drag-and-drop icon replacement without opening the main window.
- [ ] **iCloud Drive Multi-Mac Theme Sync (v6.0)** — Automatic synchronization of customized icon themes across personal MacBooks and iMacs via private iCloud Drive.

---

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority | Target Milestone |
|---------|------------|---------------------|----------|------------------|
| **Native Mouse Wheel Scroll Engine (`A11Y-01`)** | **CRITICAL** | LOW | **P1** | **v5.0** |
| **Unclipped Contextual Hover Menus (`A11Y-02`)** | **HIGH** | LOW | **P1** | **v5.0** |
| **Purge AI Generator Subsystem (`PURG-01`)** | **HIGH** | LOW | **P1** | **v5.0** |
| **Purge Canvas Customizer Studio (`PURG-02`)** | **HIGH** | MEDIUM | **P1** | **v5.0** |
| **Streamlined 3-View Sidebar Navigation (`STRM-01`)** | **HIGH** | LOW | **P1** | **v5.0** |
| **App Explorer 1-Click Change & Rollback (`EXPL-01`)** | **HIGH** | LOW (Retained) | **P1** | **v5.0** |
| **Sandboxed Finder Drag-and-Drop Dropzones (`INJC-02`)** | **HIGH** | LOW (Retained) | **P1** | **v5.0** |
| **Batch Workbench Community Auto-Matching (`INJC-03`)** | **HIGH** | LOW (Retained) | **P1** | **v5.0** |
| **macOSIcons 10k+ Cloud Gallery (`CLOD-01`)** | **HIGH** | LOW (Retained) | **P1** | **v5.0** |
| **Launchpad SQLite Doctor & Cache Purge (`CLOD-03`)** | **HIGH** | LOW (Retained) | **P1** | **v5.0** |
| **Zero Dead Code & 100% Passing Test Suites (`QUAL-01`)** | **CRITICAL** | MEDIUM | **P1** | **v5.0** |
| **Offline Icon Bookmarks & Favorites** | MEDIUM | LOW | **P2** | **v5.1** |
| **Icon Theme Pack Bundles (`.macpack`)** | MEDIUM | MEDIUM | **P2** | **v5.1** |
| **Visual Launchpad Grid Drag Reorganizer** | MEDIUM | HIGH | **P3** | **v5.2** |
| **macOS Menubar Mini-Tray App** | LOW | MEDIUM | **P3** | **v6.0** |

**Priority Key:**
- **P1**: Non-negotiable must-have for Milestone v5.0 release.
- **P2**: High-value enhancements for minor updates (v5.1 - v5.2).
- **P3**: Future explorations for v6.0+.

---

## Competitor Feature Analysis

| Feature | Image2icon (Mac App Store) | Icon Slate (Commercial) | macOSIcons.com (Web Browser) | Pictogram (Open Source) | Launchpad Icon Studio v5.0 (Our Approach) |
|---|---|---|---|---|---|
| **Primary Architecture** | Native Cocoa App (Freemium/IAP) | Native Cocoa App (Paid) | Web Application (Gallery only) | Native Mac App (Free) | **Lightweight Standalone Desktop App (Electron 39 + Swift Sidecar)** |
| **Cloud Repository Integration** | None (Local files only) | None (Local files only) | 10,000+ icons (Requires manual download & Finder paste) | None | **Integrated 10,000+ Cloud Gallery with Direct 1-Click Injection** |
| **Batch Management** | Manual single-file export | Batch format conversion only | Manual individual file downloads | Single app replacement only | **Multi-App Selection Toolbar with Parallel Community Auto-Match & Atomic Dock Restart** |
| **Launchpad & Cache Maintenance** | None | None | None | Basic Dock reset | **Integrated SQLite 3 Launchpad DB Anomaly Scanner & QuickLook/Dock Cache Purge** |
| **Injection Safety** | Modifies bundle files (Risky) | Format generator only | N/A (Manual user clipboard paste) | Sets ResourceFork attribute | **Non-destructive ResourceFork Cocoa Injection with 1-Click Instant Factory Restore** |
| **Desktop Ergonomics & Accessibility** | Standard Cocoa scroll | Standard Cocoa scroll | Browser native scroll | Standard Cocoa scroll | **Fluid Hardware-Accelerated Mouse Wheel & Trackpad Scroll + Doppelrand Glass Design** |
| **Finder Drag-and-Drop** | Yes (Onto canvas template) | Yes (Onto icon slot) | No | Yes (Onto app card) | **Universal Sandboxed Drag-and-Drop on App Cards, Grid, and Batch Workbench** |
| **Pricing & Freedom** | In-app purchases for formats | $12.99 USD license | Free website | Free / Open Source | **100% Free, Open Source, Local-First, Zero Accounts, Zero Telemetry** |

---

## Acceptance Criteria Summary for Downstream Implementation

```markdown
### Milestone v5.0 Quality Gate Checklist:

1. [ ] Purge Verification:
   - Zero occurrences of `agy_engine`, `aiStore`, `AgyGeneratorModal`, `AgyGeneratorDrawer` in codebase.
   - Zero occurrences of `CanvasStudioView`, `SquircleCanvas`, `GradientEditor`, `LucidePickerModal`, `canvasStore` in codebase.
   - Backend Python REST server routes `/api/ai/*` removed; PyInstaller spec cleaned.

2. [ ] Scrolling Verification:
   - Mouse wheel rolling over App Explorer grid/list immediately scrolls content (0ms lag, no keyboard dependency).
   - Mouse wheel rolling over Batch Workbench table immediately scrolls candidate rows.
   - Mouse wheel rolling over macOSIcons Cloud Gallery immediately scrolls icon cards.
   - Mouse wheel rolling over Launchpad Doctor modal immediately scrolls anomaly cards.
   - Trackpad kinetic momentum flicking operates smoothly without rubber-band clipping.

3. [ ] Hover Menu Verification:
   - AppCard (Grid Mode): Action pill bar contains 3 buttons (Cloud Search, Restore Factory [if custom], Finder Reveal), flex-nowrap, width < 100px, never wraps, never clipped by 80px squircle or card padding.
   - AppCard (List Mode): Right-aligned action strip contains 3 buttons, flex-nowrap, shrink-0, title & bundle ID truncate cleanly.
   - Macosicons Gallery: Action row fits Inject, Inspect, ICNS download with flex-nowrap.

4. [ ] Functional Core Verification:
   - Single-app 1-click icon injection and 1-click rollback succeed with immediate Dock refresh.
   - Finder drag-and-drop of `.icns`, `.png`, `.app` succeeds on app cards and batch workbench.
   - Batch Auto-Match queries macosicons.com concurrently and executes bulk injection atomically.
   - Launchpad Doctor successfully diagnoses SQLite database and purges orphaned ghost icons.
   - 100% passing test suites across Vitest and Pytest.
```

---

## Sources

- **macOS Human Interface Guidelines (HIG)**: [macOS Sequoia 15.0+ App Architecture, Window Controls & Icon Specifications](https://developer.apple.com/design/human-interface-guidelines/)
- **Apple Developer Documentation**: [`NSWorkspace.setIcon(_:forFile:options:)` & Extended Attribute Specifications](https://developer.apple.com/documentation/appkit/nsworkspace)
- **Electron 39+ Architecture**: Frameless `hiddenInset` Window Specifications, Preload Context Bridge Security, and `webUtils.getPathForFile` APIs
- **Tailwind CSS v4 Specification**: Zero-runtime `@theme` custom properties and high-performance CSS Grid layouts
- **Project Documentation**: `.planning/PROJECT.md`, `.planning/REQUIREMENTS.md`, `.planning/STATE.md`, and `.planning/research/ARCHITECTURE.md`

---
*Feature research for: Launchpad Icon Studio & Changer (Milestone v5.0)*  
*Researched: 2026-08-20*
