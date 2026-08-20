# Project: Launchpad Icon Studio & Changer

## What This Is
Launchpad Icon Studio is a fast, lightweight macOS desktop application dedicated to seamless per-app and batch application icon customization via macosicons.com & local assets, Launchpad database repair (fixing ghost and orphaned icons), and system icon cache purging.

## Core Value
Seamless, reliable, and accessible macOS application icon injection, batch replacement from macosicons.com, and Launchpad maintenance with zero desktop glitching, fluid mouse wheel scrolling, and clean desktop ergonomics.

## Current Milestone: v5.0 Streamlined Icon Manager & Desktop Accessibility Overhaul

**Goal:** Remove non-functional AGY AI Generator and Canvas Icon Studio to focus purely on high-performance single-app and batch icon management with macosicons.com, while fixing all desktop mouse scrolling, clipping floating hover menus, and accessibility issues.

**Target features:**
- **Remove AGY AI Generator Subsystem**: Completely purge AI generator frontend drawer/views, prompt generation, backend routes/engine (`core/agy_engine.py`), API endpoints, and associated tests.
- **Remove Canvas Icon Customizer Studio**: Remove customizer canvas, 512x512 / 1024x1024 squircle editor, Lucide glyph picker, gradient tool, and related export tabs/stores.
- **Core App Focus (Per-App & Batch Apply via macosicons.com)**: Streamline navigation and UI exclusively for App Explorer single-app replacement, batch apply workbench, and macOSIcons cloud gallery search & injection.
- **Fix Contextual Floating Hover Menus**: Prevent action menus and tooltips from clipping or wrapping inside parent containers (`overflow: hidden` / stacking contexts).
- **Fix Desktop Accessibility & Mouse Scroll Engine**: Resolve mouse wheel scroll failures across containers (investigating Lenis smooth scroll interception, overflow CSS, flex layouts, and focus traps), ensuring seamless keyboard and mouse wheel scrolling across all views.
- **Comprehensive UI & Code Review**: Conduct thorough `/gsd-code-review` and `/gsd-ui-review` passes to guarantee zero dead code, WCAG accessibility compliance, and 100% passing test suites.

## Requirements

### Validated
- [x] **CORE-01**: Native Swift helper & NSWorkspace icon injection with automatic cache refresh.
- [x] **CORE-02**: macOSIcons REST API client with multi-resolution `.icns` priority downloading.
- [x] **CORE-03**: SQLite 3 Launchpad database repair for orphaned and ghost icon records.
- [x] **CORE-05**: Menubar status item integration (rumps / AppKit / fallback).
- [x] **ELEC-01**: `electron-vite` scaffold with Main, Preload, and Renderer architecture matching macOS HIG and Liquid Glass styling.
- [x] **ELEC-02**: Background Python process supervisor with dynamic port negotiation, healthcheck polling, and leak-proof shutdown.
- [x] **ELEC-03**: PyInstaller spec and build script to produce a standalone darwin executable for `mac_icon_studio`.
- [x] **ELEC-04**: Typed Electron IPC bridge for native macOS file dialogs, drag-and-drop, and system events.
- [x] **ELEC-05**: `electron-builder` configuration for building DMG and `.app` bundles with ad-hoc signing scripts.
- [x] **DESK-01**: Modern macOS Sequoia Shell with collapsible sidebar navigation, window controls integration, and responsive view containers.
- [x] **DESK-02**: Updated Liquid Glass design token system (colors, glass blur, borders, glow effects, typography) aligned with Figma reference.
- [x] **DESK-03**: Revamped App Explorer grid with compact cards, multi-selection, quick-actions, and status indicators.
- [x] **DESK-05**: Streamlined 1-Click & Batch Icon Changer flow with drag-and-drop dropzones and feedback toasts.
- [x] **DESK-06**: Redesigned macOSIcons Cloud Gallery with card layouts, tags, and direct injection.

### Active
- [ ] **PURG-01**: Complete removal of AGY AI Generator backend engine (`core/agy_engine.py`), API routes, frontend drawer components, store bindings, and AI test suites.
- [ ] **PURG-02**: Complete removal of Canvas Icon Customizer Studio (squircle editor, gradient tools, layer controls, glyph picker, canvas preview/export stores).
- [ ] **STRM-01**: Streamlined sidebar navigation and view routing focused exclusively on App Explorer, Batch Workbench, macOSIcons Cloud Search, and Launchpad Doctor.
- [ ] **A11Y-01**: Fix mouse wheel scroll failures across all desktop views, containers, and modals (Lenis scroll interception, overflow containers, focus traps).
- [ ] **A11Y-02**: Fix contextual floating hover action menus getting wrapped or clipped by overflow boundaries.
- [ ] **QUAL-01**: Full `/gsd-ui-review` and `/gsd-code-review` verification pass with zero dead code and 100% passing test suites.

### Out of Scope
- Windows / Linux porting (macOS-specific Cocoa and Launchpad APIs).
- Online subscription / mandatory cloud login (all operations remain completely local).
- Heavy frontend framework migration (maintaining pure Vanilla TS + Tailwind CSS v4 performance).
- In-app custom icon creation/drawing studio (delegated to standard macOS design tools; app focuses on management & injection).
- Local AI model generation (removed per product focus).

## Context
- **Desktop Wrapper**: Electron 39+ with `electron-vite` and `electron-builder`, modeled after reference implementation in `/Users/chiio/VSCode/moonvert`.
- **Backend**: Python 3.11+ REST API Server (`mac_icon_studio.py`), Cocoa NSWorkspace bridge (`core/bridge.py`), and macOS utility functions (`core/mac_utils.py`).
- **Frontend Architecture**: Vite + TypeScript + Tailwind CSS v4 + native/smooth scroll + Nanostores.
- **Design Guidelines**: macOS Sequoia Human Interface Guidelines + Liquid Dark Glass + Doppelrand double-bezel geometry + Figma Design Reference.

## Constraints
- **Compatibility**: macOS 12+ (Monterey, Ventura, Sonoma, Sequoia) on Apple Silicon (arm64) & Intel (x64).
- **Zero Orphaned Processes**: Python backend daemon MUST cleanly terminate when the Electron app window is closed or quit.
- **Accessibility & Scroll Ergonomics**: Native mouse wheel scrolling must work on every scrollable container without keyboard dependency.

## Key Decisions
| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Electron-Vite (moonvert pattern) | Unified TypeScript build tool for main/preload/renderer with instant HMR | ✓ Validated |
| Sidecar Process Supervisor | Decouples native UI from Python Cocoa engine while managing lifecycle securely | ✓ Validated |
| PyInstaller Binary Sidecar | Eliminates requirement for end users to install Python or pip dependencies | ✓ Validated |
| Native ICNS Priority | Highest quality multi-DPI asset preservation for macOS system icons | ✓ Validated |
| Liquid Glass & Doppelrand | Delivers Awwwards-tier Apple/Linear agency aesthetics matching modern macOS Sequoia | ✓ Validated |
| Focus on Icon Management | Removing AI and Canvas studio streamlines bundle size, maintenance, and focuses on core value | Proposed (v5.0) |
| Native Scroll Ergonomics | Eliminate scroll traps and mouse wheel blocking across desktop app views | Proposed (v5.0) |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd-transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `/gsd-complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-08-20 after milestone v5.0 initialization*

