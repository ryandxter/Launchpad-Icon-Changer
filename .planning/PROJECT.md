# Project: Launchpad Icon Studio & Changer

## What This Is
Launchpad Icon Studio is a premium macOS system utility and interactive Web GUI studio for customizing application icons, repairing Launchpad database anomalies (ghost icons), purging system icon caches, and generating custom Big Sur/Sequoia squircle icons using the Google Antigravity (AGY) AI Engine.

## Core Value
Seamless, reliable, and visually stunning macOS application icon injection, generation, and Launchpad customization with zero desktop glitching or cache corruption.

## Current Milestone: v2.0 Liquid Glass UI Overhaul & Modern Vite Web Engine

**Goal:** Transform Launchpad Icon Studio into an agency-grade (Awwwards-tier) interactive web experience featuring liquid dark glassmorphism, kinetic smooth scrolling, double-bezel haptic depth, and a high-performance modern Vite build pipeline.

**Target features:**
- **Modern Vite Web Engine Pipeline**: Scaffold and bundle frontend with Vite + TypeScript / Tailwind CSS, maintaining zero-friction integration and production serving from the Python `mac_icon_studio.py` backend.
- **Liquid Glass Design System (AAS Product Design Studio)**: Implement deep OLED dark theme (`#050505`), radial mesh gradient lighting, Doppelrand double-bezel concentric cards (`rounded-[2rem]`), and crisp typography (`Geist` / `Plus Jakarta Sans`).
- **Kinetic Motion & Smooth Scrolling**: Integrate Lenis/physics-based smooth scrolling, staggered entry animations with IntersectionObserver, fluid spring micro-interactions (`cubic-bezier(0.32, 0.72, 0, 1)`), and magnetic button hover dynamics.
- **Next-Gen Icon Studio & Canvas Workspace**: Overhaul the 512x512 squircle editor, real-time Dock / Launchpad live simulator, Lucide icon picker, macOSIcons cloud browser, and AI icon generator with instant preview and 1-click injection.

## Requirements

### Validated
- [x] **CORE-01**: Native Swift helper & NSWorkspace icon injection with automatic cache refresh.
- [x] **CORE-02**: macOSIcons REST API client with multi-resolution `.icns` priority downloading.
- [x] **CORE-03**: SQLite 3 Launchpad database repair for orphaned and ghost icon records.
- [x] **CORE-04**: Google Antigravity (AGY) AI icon synthesis engine integration.
- [x] **CORE-05**: Menubar status item integration (rumps / AppKit / fallback).
- [x] **CORE-06**: Comprehensive test suite (149 passing unit, integration, and UI parser tests).

### Active
- [ ] **UI-01**: Liquid Dark Glass design tokens, OLED backdrop, Doppelrand double-bezel card architecture, and ambient mesh lighting.
- [ ] **UI-02**: Modern Vite build configuration and bundling pipeline outputting clean static assets for `mac_icon_studio.py`.
- [ ] **UI-03**: Physics-based smooth scrolling (Lenis) and GPU-safe viewport entry animations.
- [ ] **UI-04**: Redesigned 512x512 squircle canvas editor with live gradient preview, layer controls, and real-time Dock simulator.
- [ ] **UI-05**: Modernized App list grid with fuzzy instant search, status badges, and 1-click batch injection.
- [ ] **UI-06**: Overhauled AI Generation & macOSIcons cloud search drawers with fluid island modals.

### Out of Scope
- Framework runtime bloat: Heavy heavy SSR or multi-megabyte runtime frameworks (keep bundle lean, fast, responsive).
- External cloud backend dependency: All core operations remain 100% local macOS utility with optional cloud icon APIs.

## Context
- **Backend**: Python 3.11+ REST API Server (`mac_icon_studio.py`), Cocoa NSWorkspace bridge (`core/bridge.py`), macOS utility functions (`core/mac_utils.py`), and AGY AI engine (`core/agy_engine.py`).
- **Frontend Architecture**: Currently Vanilla JS + HTML5 Canvas in `web/`. Migrating to Vite-powered modern toolchain with TypeScript / Tailwind / Vanilla-optimized components.
- **Design Guidelines**: Strict adherence to AAS `high-end-visual-design` and `ui-ux-pro-max` (Doppelrand nested containers, button-in-button trailing icons, custom spring beziers, WCAG 4.5:1 contrast, 44px touch targets).

## Constraints
- **Compatibility**: macOS 12+ (Monterey, Ventura, Sonoma, Sequoia).
- **Backend Compatibility**: Python backend `mac_icon_studio.py` must continue to serve the web UI seamlessly both in development and production builds.
- **Testing**: All existing 149 pytest suites and new frontend DOM/behavioral tests must pass 100%.

## Key Decisions
| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Vite + Modern Toolchain | Ultra-fast HMR in dev, optimized minified bundling in prod, seamless static serving by Python | — Pending |
| Liquid Glass & Doppelrand | Delivers Awwwards-tier Apple/Linear agency aesthetics matching modern macOS Sequoia | — Pending |
| Lenis Smooth Scrolling | Eliminates jerky scrolling, provides butter-smooth kinetic feel without layout repaints | — Pending |
| Native ICNS Priority | Highest quality multi-DPI asset preservation for macOS system icons | ✓ Good |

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
*Last updated: 2026-08-14 after milestone v2.0 initialization*
