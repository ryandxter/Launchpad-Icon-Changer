# Requirements: Launchpad Icon Studio (Milestone v4.0)

**Defined:** 2026-08-20
**Core Value:** Seamless, reliable, and visually stunning macOS application icon injection, generation, and Launchpad customization with zero desktop glitching or cache corruption — delivered as a self-contained, independent macOS desktop application.

## v4.0 Requirements

### Shell & Navigation

- [ ] **SHELL-01**: Frameless macOS Sequoia desktop shell with 84px traffic-light clearance (`.traffic-light-clearance`), non-conflicting drag header (`-webkit-app-region: drag`), active view breadcrumbs, and window state persistence.
- [ ] **SHELL-02**: Collapsible navigation sidebar with categorized sections (Library, Studio, Cloud & AI, Utilities), count badges, and keyboard navigation (`⌘1`–`⌘4`, `⌘S` collapse toggle).
- [ ] **SHELL-03**: Virtual multi-view viewport router caching instantiated view controllers (`AppExplorerView`, `CanvasStudioView`, `CloudGalleryView`, `BatchWorkbenchView`) for zero-lag instant switching without input loss.
- [ ] **SHELL-04**: Collapsible companion right inspector panel (`⌘I`) housing app metadata inspection, real-time live Dock preview, and quick AI generator widget.

### Design Tokens & Micro-Interactions

- [x] **TOKN-01**: Liquid Dark Glass design token system featuring Doppelrand double-bezel geometry (`inset 0 1px 1px 0 rgba(255,255,255,0.15)` + `1px border`), OLED obsidian backdrop (`#080f0a` / `#0c140e`), and Matcha accent palette.
- [x] **TOKN-02**: Ambient radial mesh lighting backdrop with subtle GPU-accelerated pulse animation, automatic dark/light theme synchronization, and zero window flash on startup.
- [x] **TOKN-03**: Kinetic physics including Lenis smooth scrolling, magnetic button hover interactions, and GPU containment (`contain: paint`) to eliminate multi-pass backdrop-filter GPU thrashing.

- [x] **EXPL-01**: Dual-mode grid and list application browser with compact cards, high-DPI icon previews, status pills (Custom, Native, Running), and keyboard navigation.
- [x] **EXPL-02**: Real-time fuzzy search across `/Applications`, `~/Applications`, and `/System/Applications` with category quick-filter chips and `⌘K` global search focus shortcut.
- [x] **EXPL-03**: Quick-action card hover menu supporting 1-click loading into Customizer Studio, macOSIcons cloud search, 1-click factory icon restore, and Finder reveal (`showItemInFolder`).

### Squircle Canvas Studio & Customizer

- [x] **STUD-01**: High-resolution 1024×1024 Retina canvas 2D rendering pipeline generating authentic Apple continuous superellipse squircle curvature ($\|x/a\|^{4.5} + \|y/b\|^{4.5} = 1$).
- [x] **STUD-02**: Interactive multi-stop linear/radial gradient editor with draggable angle dial, color stops, alpha opacity slider, and curated macOS preset palettes via `colord`.
- [x] **STUD-03**: Local vector icon library picker (1,500+ Lucide icons), custom SVG/PNG dropzone, glyph scaling/offset controls, and specular sheen / drop shadow adjustment.
- [x] **STUD-04**: Multi-resolution export pipeline generating `.icns` packages, multi-DPI PNG bundles, and native macOS clipboard pasteboard synchronization (`NSFilenamesPboardType`).

### Icon Injection & Batch Workbench

- [x] **INJC-01**: 1-Click icon injection engine targeting individual applications with instant system icon cache refresh and 1-click original factory icon rollback.
- [x] **INJC-02**: Sandboxed Finder drag-and-drop ingestion with global navigation prevention, supporting direct drop of `.icns`, `.png`, `.jpg`, `.svg`, and `.app` bundles via `webUtils.getPathForFile`.
- [x] **INJC-03**: Batch Workbench supporting multi-app selection, automatic community icon matching, bulk injection queue with progress telemetry, and single atomic Dock restart to prevent Window Server thrashing.

### Cloud Gallery & AI Drawers

- [x] **CLOD-01**: Redesigned macOSIcons 10,000+ community gallery drawer with high-resolution thumbnail grid, instant fuzzy search, tag filtering, and 1-click direct injection.
- [x] **CLOD-02**: Google Antigravity (AGY) AI icon generator drawer featuring 6 macOS 3D style presets, prompt history, generation progress telemetry, and 1-click canvas import.
- [x] **CLOD-03**: Launchpad SQLite Doctor & Maintenance Hub for detecting orphan/ghost database records, rebuilding Launchpad database, and purging system icon caches.

## Future Requirements (v5.0+)

### Community & Sync

- **COMM-01**: Cloud icon pack synchronization and user profile presets.
- **COMM-02**: Community preset sharing and rating system.

## Out of Scope

| Feature | Reason |
|---------|--------|
| Windows / Linux icon customization | Tool relies exclusively on macOS Cocoa (`NSWorkspace`), Mach-O helpers, and Launchpad SQLite architecture |
| Mandatory cloud user accounts | All customization, canvas editing, and system repairs remain 100% local-first and offline-capable |
| Direct `Info.plist` binary patching | Destroys Apple Gatekeeper signatures and triggers macOS Hardened Runtime execution blocks |
| Heavy framework migration (React/Vue) | Pure Vanilla TS + Tailwind CSS v4 provides superior 60fps rendering, instant launch, and <80MB memory footprint |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| SHELL-01 | Phase 13 | Complete |
| SHELL-02 | Phase 13 | Complete |
| SHELL-03 | Phase 13 | Complete |
| SHELL-04 | Phase 13 | Complete |
| TOKN-01 | Phase 14 | Complete |
| TOKN-02 | Phase 14 | Complete |
| TOKN-03 | Phase 14 | Complete |
| EXPL-01 | Phase 15 | Complete |
| EXPL-02 | Phase 15 | Complete |
| EXPL-03 | Phase 15 | Complete |
| STUD-01 | Phase 16 | Complete |
| STUD-02 | Phase 16 | Complete |
| STUD-03 | Phase 16 | Complete |
| STUD-04 | Phase 16 | Complete |
| INJC-01 | Phase 17 | Complete |
| INJC-02 | Phase 17 | Complete |
| INJC-03 | Phase 17 | Complete |
| CLOD-01 | Phase 18 | Complete |
| CLOD-02 | Phase 18 | Complete |
| CLOD-03 | Phase 18 | Complete |

**Coverage:**
- v4.0 requirements: 20 total
- Mapped to phases: 20
- Unmapped: 0 ✓

---
*Requirements defined: 2026-08-20*
*Last updated: 2026-08-20 after Milestone v4.0 research synthesis*
