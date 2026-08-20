# Project: Launchpad Icon Studio & Changer

## What This Is
Launchpad Icon Studio is a fast, lightweight macOS desktop application dedicated to seamless per-app and batch application icon customization via macosicons.com & local assets, Launchpad database repair (fixing ghost and orphaned icons), and system icon cache purging.

## Core Value
Seamless, reliable, and accessible macOS application icon injection, batch replacement from macosicons.com, and Launchpad maintenance with zero desktop glitching, fluid mouse wheel scrolling, and clean desktop ergonomics.

## Shipped Milestone: v5.0 Streamlined Icon Manager & Desktop Accessibility Overhaul

**Shipped:** 2026-08-20

**Key Achievements:**
- Decommissioned generative AGY AI engine (`core/agy_engine.py`) and Canvas Customizer Studio subsystems.
- Purged dead packages (`lenis`, AI deps, Pillow) and over 3,500 lines of dead code.
- Streamlined 2-tab navigation (App Explorer `⌘1`, Cloud Gallery `⌘3`) with Batch Workbench sub-mode (`⌘2`) and 0ms in-DOM view caching.
- Restored native Chromium GPU compositor momentum scrolling (`overflow-y: auto`, `min-h-0`, `overscroll-behavior: contain`), auto-hiding glass scrollbars, and window drag region isolation.
- Implemented fixed body portal architecture (`#portal-root`, `portal.ts`, `tooltip.ts`) with dynamic collision auto-flipping, preventing hover quick-action menu clipping/wrapping.
- Polished 1-Click icon apply with 5s Undo toast, Batch parallel auto-match from macosicons.com with single atomic Dock restart, and Launchpad SQLite Doctor scorecard.
- 100% test pass rate across 41 Vitest frontend suites (257 tests) and 12 Pytest backend suites (118 tests).

## Requirements

### Validated
- [x] **PURG-01**: Complete removal of AGY AI Generator backend engine (`core/agy_engine.py`), API routes, frontend drawer components, store bindings, and AI test suites — v5.0
- [x] **PURG-02**: Complete removal of Canvas Icon Customizer Studio (squircle editor, gradient tools, layer controls, glyph picker, canvas preview/export stores) — v5.0
- [x] **PURG-03**: Lucide dataset & dependency purge (`generate_lucide_dataset.py`, `lucide-icons.json`, `lenis`, Pillow) — v5.0
- [x] **STRM-01**: Streamlined sidebar navigation and view routing focused exclusively on App Explorer, Batch Workbench, macOSIcons Cloud Search, and Launchpad Doctor — v5.0
- [x] **STRM-02**: In-DOM view caching for 0ms instantaneous route switching — v5.0
- [x] **STRM-03**: RightInspector, AppMetaInspector, and shortcuts modal with hotkey engine — v5.0
- [x] **A11Y-01**: Native hardware-accelerated CSS momentum scrolling and auto-hiding glass scrollbars across all desktop containers — v5.0
- [x] **A11Y-02**: Restrict `-webkit-app-region: drag` to header background whitespace, ensuring full mouse event pass-through — v5.0
- [x] **A11Y-03**: Streamlined 3-button in-card hover quick actions ($\le 80\text{px}$) with `flex-nowrap` inside squircles — v5.0
- [x] **A11Y-04**: Fixed body portal pattern (`#portal-root`) with dynamic boundary auto-flipping — v5.0
- [x] **CORE-01**: App Explorer 1-Click injection, 5s undo toast, Fuse.js search, and Finder drag-and-drop — v5.0
- [x] **CORE-02**: Batch Workbench auto-matching from macosicons.com and single atomic Dock restart — v5.0
- [x] **CORE-03**: macOSIcons Cloud Gallery 3-tab discovery (All, Popular, Recent) with multi-DPI ICNS priority — v5.0
- [x] **CORE-04**: Launchpad SQLite Doctor scorecard with Clean Ghosts, Reset Layout, and Purge Cache actions — v5.0
- [x] **QUAL-01**: 100% Pytest backend test suite pass rate (118 tests) — v5.0
- [x] **QUAL-02**: 100% Vitest frontend test suite pass rate (257 tests) — v5.0
- [x] **QUAL-03**: 0 TypeScript compilation errors and clean release packaging — v5.0

### Out of Scope
- Windows / Linux porting (macOS-specific Cocoa and Launchpad APIs).
- Online subscription / mandatory cloud login (all operations remain completely local).
- In-app custom icon creation/drawing studio (delegated to standard macOS design tools; app focuses on management & injection).
- Local AI model generation (removed per product focus).

## Context
- **Desktop Wrapper**: Electron 39+ with `electron-vite` and `electron-builder`.
- **Backend**: Python 3.11+ REST API Server (`mac_icon_studio.py`), Cocoa NSWorkspace bridge (`core/bridge.py`), and macOS utility functions (`core/mac_utils.py`).
- **Frontend Architecture**: Vite + TypeScript + Tailwind CSS v4 + native GPU momentum scroll + Nanostores.
- **Design Guidelines**: macOS Sequoia Human Interface Guidelines + Liquid Dark Glass + Doppelrand double-bezel geometry.

## Key Decisions
| Decision | Rationale | Outcome |
|---|---|---|
| Electron-Vite architecture | Unified TypeScript build tool for main/preload/renderer with instant HMR | ✓ Validated (v3.0) |
| Sidecar Process Supervisor | Decouples native UI from Python Cocoa engine while managing lifecycle securely | ✓ Validated (v3.0) |
| PyInstaller Binary Sidecar | Eliminates requirement for end users to install Python or pip dependencies | ✓ Validated (v3.0) |
| Native ICNS Priority | Highest quality multi-DPI asset preservation for macOS system icons | ✓ Validated (v1.0) |
| Liquid Glass & Doppelrand | Delivers Awwwards-tier Apple/Linear agency aesthetics matching modern macOS Sequoia | ✓ Validated (v4.0) |
| Subsystem Purge (No AI/Studio) | Streamlines bundle size, removes dead code, focuses on core icon management & batch injection | ✓ Validated (v5.0) |
| Native Scroll Ergonomics | Eliminated Lenis wheel hijacking; restores native 120 FPS momentum scrolling | ✓ Validated (v5.0) |
| Fixed Body Portals | Mounted overlays to `#portal-root` to eliminate card `overflow: hidden` bounding traps | ✓ Validated (v5.0) |

---
*Last updated: 2026-08-20 after shipping milestone v5.0*
