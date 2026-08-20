# Project: Launchpad Icon Studio & Changer

## What This Is
Launchpad Icon Studio is a premium standalone macOS desktop application and interactive studio for customizing application icons, repairing Launchpad database anomalies (ghost icons), purging system icon caches, and generating custom Big Sur/Sequoia squircle icons using the Google Antigravity (AGY) AI Engine.

## Core Value
Seamless, reliable, and visually stunning macOS application icon injection, generation, and Launchpad customization with zero desktop glitching or cache corruption — delivered as a self-contained, independent macOS desktop application.
## Current Milestone: v4.0 Modern Desktop UI Overhaul & Liquid Studio Experience

**Goal:** Overhaul the distributed macOS Electron app interface with a refined macOS Sequoia aesthetic, modern sidebar navigation, interactive icon customizer canvas, streamlined 1-click & batch injection workflows, and updated AI/Cloud drawers matching the Figma reference.

**Target features:**
- **Modern macOS Sequoia Shell & Sidebar Layout**: Native collapsible sidebar navigation, traffic-light integrated window frame, fluid responsive layout (Sidebar + App Explorer Grid + Canvas Inspector + Live Dock simulator).
- **Refined Liquid Dark Glass Design System & Tokens**: Updated design tokens, typography, Doppelrand double-bezel card geometry, ambient glow lighting, and Spring/Lenis physics.
- **Revamped Canvas & Icon Customizer Studio**: Interactive 512x512 squircle editor with live layer controls, custom gradients, icon glyph picker, drop shadow tuning, and real-time Dock preview.
- **Streamlined 1-Click & Batch Icon Changer Workflow**: Intuitive multi-app selection, drag-and-drop icon replacement, instant rollback, and feedback toasts.
- **Modernized macOSIcons Cloud Gallery & AGY AI Drawer**: High-fidelity modal/drawer UI for browsing 10,000+ community icons and AI icon synthesis.
- **Lightweight Vanilla TS + Tailwind CSS v4 Architecture**: Zero-runtime framework bloat, fast HMR, and smooth 60fps animations.

## Requirements

### Validated
- [x] **CORE-01**: Native Swift helper & NSWorkspace icon injection with automatic cache refresh.
- [x] **CORE-02**: macOSIcons REST API client with multi-resolution `.icns` priority downloading.
- [x] **CORE-03**: SQLite 3 Launchpad database repair for orphaned and ghost icon records.
- [x] **CORE-04**: Google Antigravity (AGY) AI icon synthesis engine integration.
- [x] **CORE-05**: Menubar status item integration (rumps / AppKit / fallback).
- [x] **CORE-06**: Comprehensive test suite (149 passing unit, integration, and UI parser tests).
- [x] **UI-01**: Liquid Dark Glass design tokens, OLED backdrop, Doppelrand double-bezel card architecture, and ambient mesh lighting.
- [x] **UI-02**: Modern Vite build configuration and bundling pipeline outputting clean static assets for backend serving.
- [x] **UI-03**: Physics-based smooth scrolling (Lenis) and GPU-safe viewport entry animations.
- [x] **UI-04**: Redesigned 512x512 squircle canvas editor with live gradient preview, layer controls, and real-time Dock simulator.
- [x] **UI-05**: Modernized App list grid with fuzzy instant search, status badges, and 1-click batch injection.
- [x] **UI-06**: Overhauled AI Generation & macOSIcons cloud search drawers with fluid island modals.
- [x] **ELEC-01**: `electron-vite` scaffold with Main, Preload, and Renderer architecture matching macOS HIG and Liquid Glass styling.
- [x] **ELEC-02**: Background Python process supervisor with dynamic port negotiation, healthcheck polling, and leak-proof shutdown.
- [x] **ELEC-03**: PyInstaller spec and build script to produce a standalone darwin executable for `mac_icon_studio`.
- [x] **ELEC-04**: Typed Electron IPC bridge for native macOS file dialogs, drag-and-drop, and system events.
- [x] **ELEC-05**: `electron-builder` configuration for building DMG and `.app` bundles with ad-hoc signing scripts.
- [x] **DESK-01**: Modern macOS Sequoia Shell with collapsible sidebar navigation, window controls integration, and responsive view containers. (`SHELL-01`, `SHELL-02`, `SHELL-03`, `SHELL-04` -> Phase 13 Complete ✓)
- [x] **DESK-02**: Updated Liquid Glass design token system (colors, glass blur, borders, glow effects, typography) aligned with Figma reference. (`TOKN-01`, `TOKN-02`, `TOKN-03` -> Phase 14 Complete ✓)
- [x] **DESK-03**: Revamped App Explorer grid with compact cards, multi-selection, quick-actions, and status indicators. (`EXPL-01`, `EXPL-02`, `EXPL-03` -> Phase 15 Complete ✓)
- [x] **DESK-04**: Enhanced Canvas & Customizer Studio with squircle geometry controls, gradient/color pickers, icon scaling/shadows, and real-time Dock preview. (`STUD-01`, `STUD-02`, `STUD-03`, `STUD-04` -> Phase 16 Complete ✓)
- [x] **DESK-05**: Streamlined 1-Click & Batch Icon Changer flow with drag-and-drop dropzones and feedback toasts. (`INJC-01`, `INJC-02`, `INJC-03` -> Phase 17 Complete ✓)
- [x] **DESK-06**: Redesigned macOSIcons Cloud Gallery & AGY AI generator drawers with card layouts, tags, and direct injection. (`CLOD-01`, `CLOD-02`, `CLOD-03` -> Phase 18 Complete ✓)

### Active
- None (Milestone v4.0 Shipped ✓)

### Out of Scope
- Windows / Linux porting (macOS-specific Cocoa and Launchpad APIs).
- Online subscription / mandatory cloud login (all operations remain completely local).
- Heavy frontend framework migration (maintaining pure Vanilla TS + Tailwind CSS v4 performance).

## Context
- **Desktop Wrapper**: Electron 39+ with `electron-vite` and `electron-builder`, modeled after reference implementation in `/Users/chiio/VSCode/moonvert`.
- **Backend**: Python 3.11+ REST API Server (`mac_icon_studio.py`), Cocoa NSWorkspace bridge (`core/bridge.py`), macOS utility functions (`core/mac_utils.py`), and AGY AI engine (`core/agy_engine.py`).
- **Frontend Architecture**: Vite + TypeScript + Tailwind CSS v4 + Lenis smooth scroll + Canvas Studio.
- **Design Guidelines**: macOS Sequoia Human Interface Guidelines + Liquid Dark Glass + Doppelrand double-bezel geometry + Figma Design Reference.

## Constraints
- **Compatibility**: macOS 12+ (Monterey, Ventura, Sonoma, Sequoia) on Apple Silicon (arm64) & Intel (x64).
- **Zero Orphaned Processes**: Python backend daemon MUST cleanly terminate when the Electron app window is closed or quit.
- **Preserve Existing Web Engine**: Web UI must function both when run standalone in Electron and when served locally.

## Key Decisions
| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Electron-Vite (moonvert pattern) | Unified TypeScript build tool for main/preload/renderer with instant HMR | ✓ Validated |
| Sidecar Process Supervisor | Decouples native UI from Python Cocoa engine while managing lifecycle securely | ✓ Validated |
| PyInstaller Binary Sidecar | Eliminates requirement for end users to install Python or pip dependencies | ✓ Validated |
| Native ICNS Priority | Highest quality multi-DPI asset preservation for macOS system icons | ✓ Validated |
| Liquid Glass & Doppelrand | Delivers Awwwards-tier Apple/Linear agency aesthetics matching modern macOS Sequoia | ✓ Validated |
| Vanilla TS + Tailwind CSS v4 | High-performance zero-runtime UI layer for responsive desktop rendering | ✓ Validated |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd-transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `/gsd:complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-08-20 after milestone v4.0 initialization*
