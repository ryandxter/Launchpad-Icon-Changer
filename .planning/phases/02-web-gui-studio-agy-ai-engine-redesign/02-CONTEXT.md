# Phase 2: Web GUI Studio & AGY AI Engine Redesign — Context & Decisions

## Executive Summary
This document records the locked UI/UX design decisions, visual guidelines, and technical parameters for **Phase 2 (`/gsd-ui-phase`)**. Downstream agents (`gsd-phase-researcher`, `gsd-planner`, `gsd-executor`) MUST follow these decisions.

---

## Canonical References
- [PROJECT.md](file:///Users/chiio/VSCode/launchpad-ico/.planning/PROJECT.md) — High-level vision & UI/UX guidelines
- [REQUIREMENTS.md](file:///Users/chiio/VSCode/launchpad-ico/.planning/REQUIREMENTS.md) — Requirements REQ-F04, REQ-F05, REQ-F06
- [ROADMAP.md](file:///Users/chiio/VSCode/launchpad-ico/.planning/ROADMAP.md) — Phase 2 deliverables & `/gsd-ui-phase` integration
- [01-SUMMARY.md](file:///Users/chiio/VSCode/launchpad-ico/.planning/phases/01-core-consolidation-security-hardening-testing-infrastructure/01-SUMMARY.md) — Modular `core/` package baseline

---

## Locked UI/UX & Implementation Decisions

### 1. Visual Design System & Apple Ecosystem Compliance (`/gsd-ui-phase`)
- **Apple HIG Alignment**: Strict compliance with macOS Big Sur/Sequoia icon guidelines — precise SVG squircle mask (`r=22.37%`), native drop-shadow elevation, and frosted glass Dock shelf.
- **Color Palette & Styling**:
  - Background: Dark Space `#0B0D14`
  - Glass Card Panels: Translucent `#161927` with `backdrop-filter: blur(20px)` and `1px solid rgba(255, 255, 255, 0.08)` border
  - Accents: Electric Purple `#8B5CF6`, Cyan Glow `#06B6D4`, Success Green `#10B981`
- **3-Column Studio Dashboard**:
  - **Left Column**: App Scanner & Selection List with search input, status filter pills (*All*, *Custom*, *Native*, *Running*), and multi-select checkboxes.
  - **Middle Column**: High-DPI 512x512 Squircle Canvas Editor with real-time controls (gradient picker, glass shine slider, vector symbol selector, drop shadow opacity).
  - **Right Column**: AGY AI Generator Prompt Box, 6 Preset Chips, and Live macOS Dock Preview Bar.

### 2. AGY AI Engine & Aesthetic Preset Architecture
- **6 Core Preset Chips**: 3D Glassmorphism, Cyberpunk Neon, Neumorphism, Golden Luxury, Minimalist Flat, Synthwave Sunset.
- **Layered Synthesis Engine**: AGY prompt parser outputs structured JSON layer properties ➔ Canvas 2D engine renders background gradient, border stroke, glass shine arc, center vector glyph, and ambient drop shadow.

### 3. Interactive Batch Management UI
- **Multi-Select Toolbar**: "Select All Native", "Select All Custom", search filter, batch status counter.
- **Bulk Execution & Feedback**: Bulk "Auto-Fetch & Inject Selected" button with real-time progress bar (`x/N apps completed`), live status toast notifications, and single "No Blinking" Dock refresh (`killall Dock Finder` once at end of batch).

### 4. Modular Web Architecture
- **`web/` Directory Structure**:
  - `web/index.html` — Clean semantic HTML structure with ARIA accessibility labels.
  - `web/styles.css` — High-end Dark Space glassmorphism design system & utility classes.
  - `web/app.js` — Client-side state manager, Canvas 2D squircle rendering engine, REST API client, batch queue manager, live Dock bar sync.
- **Server Handler Integration**: `mac_icon_studio.py`'s `StudioHandler` serves static files from `web/` and routes REST API requests (`/api/apps`, `/api/icon`, `/api/agy/generate`, `/api/autofetch`, `/api/inject`, `/api/restore`, `/api/refresh`, `/api/clean_ghosts`).

---

## Deferred / Out of Scope for Phase 2
- Launchpad SQLite schema upgrades for macOS Sequoia DB changes (deferred to Phase 3)
- Standalone macOS App Bundle packaging & menu bar status item (deferred to Phase 4)
