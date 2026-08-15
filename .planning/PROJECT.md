# Project: Launchpad Icon Studio & Changer

## What This Is
Launchpad Icon Studio is a premium standalone macOS desktop application and interactive studio for customizing application icons, repairing Launchpad database anomalies (ghost icons), purging system icon caches, and generating custom Big Sur/Sequoia squircle icons using the Google Antigravity (AGY) AI Engine.

## Core Value
Seamless, reliable, and visually stunning macOS application icon injection, generation, and Launchpad customization with zero desktop glitching or cache corruption — delivered as a self-contained, independent macOS desktop application.

## Current Milestone: v3.0 Standalone Electron Desktop App & Native macOS Architecture

**Goal:** Transform Launchpad Icon Studio from a browser-dependent web server into a completely self-contained, standalone macOS desktop application powered by Electron, electron-vite, electron-builder, and managed Python sidecar lifecycle.

**Target features:**
- **Electron-Vite & Native Glass Window Architecture**: Native macOS desktop wrapper with `titleBarStyle: 'hiddenInset'`, liquid OLED glass backdrop, traffic light insets, and zero browser tab dependencies.
- **Python Lifecycle & Sidecar Daemon**: Automated spawning, dynamic port discovery, robust healthchecks, and guaranteed graceful shutdown of the Python backend on app quit.
- **Offline PyInstaller Standalone Binary**: Pre-compiled Python sidecar binary enabling true zero-dependency desktop execution on macOS without requiring system Python.
- **Secure Electron IPC & Native Dialogs**: Preload context bridge exposing native macOS file pickers, drag-and-drop icon ingestion, dock controls, and clipboard sync.
- **Electron-Builder Packaging & DMG Distribution**: Production build pipeline generating signed/ad-hoc macOS `.app` and `.dmg` installers (matching `moonvert` standards).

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

### Active
- [ ] **ELEC-01**: `electron-vite` scaffold with Main, Preload, and Renderer architecture matching macOS HIG and Liquid Glass styling.
- [ ] **ELEC-02**: Background Python process supervisor with dynamic port negotiation, healthcheck polling, and leak-proof shutdown.
- [ ] **ELEC-03**: PyInstaller spec and build script to produce a standalone darwin executable for `mac_icon_studio`.
- [ ] **ELEC-04**: Typed Electron IPC bridge for native macOS file dialogs, drag-and-drop, and system events.
- [ ] **ELEC-05**: `electron-builder` configuration for building DMG and `.app` bundles with ad-hoc signing scripts.

### Out of Scope
- Windows / Linux porting (macOS-specific Cocoa and Launchpad APIs).
- Online subscription / mandatory cloud login (all operations remain completely local).

## Context
- **Desktop Wrapper**: Electron 39+ with `electron-vite` and `electron-builder`, modeled after reference implementation in `/Users/chiio/VSCode/moonvert`.
- **Backend**: Python 3.11+ REST API Server (`mac_icon_studio.py`), Cocoa NSWorkspace bridge (`core/bridge.py`), macOS utility functions (`core/mac_utils.py`), and AGY AI engine (`core/agy_engine.py`).
- **Frontend Architecture**: Vite + TypeScript + Tailwind CSS v4 + Lenis smooth scroll + Canvas Studio.
- **Design Guidelines**: macOS Sequoia Human Interface Guidelines + Liquid Dark Glass + Doppelrand double-bezel geometry.

## Constraints
- **Compatibility**: macOS 12+ (Monterey, Ventura, Sonoma, Sequoia) on Apple Silicon (arm64) & Intel (x64).
- **Zero Orphaned Processes**: Python backend daemon MUST cleanly terminate when the Electron app window is closed or quit.
- **Preserve Existing Web Engine**: Web UI must function both when run standalone in Electron and when served locally.

## Key Decisions
| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Electron-Vite (moonvert pattern) | Unified TypeScript build tool for main/preload/renderer with instant HMR | — Pending |
| Sidecar Process Supervisor | Decouples native UI from Python Cocoa engine while managing lifecycle securely | — Pending |
| PyInstaller Binary Sidecar | Eliminates requirement for end users to install Python or pip dependencies | — Pending |
| Native ICNS Priority | Highest quality multi-DPI asset preservation for macOS system icons | ✓ Validated |
| Liquid Glass & Doppelrand | Delivers Awwwards-tier Apple/Linear agency aesthetics matching modern macOS Sequoia | ✓ Validated |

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
*Last updated: 2026-08-15 after milestone v3.0 initialization*
