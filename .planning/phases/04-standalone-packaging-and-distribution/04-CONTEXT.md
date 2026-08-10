# Phase 4 Context: Standalone Packaging & Distribution

**Phase**: Phase 4 — Standalone Packaging & Distribution  
**Status**: Context & Decision Lock  
**Target Path**: `.planning/phases/04-standalone-packaging-and-distribution/04-CONTEXT.md`  

---

## Executive Summary

Phase 4 completes the development lifecycle of **launchpad-ico** by building a **standalone macOS App Bundle** (`macOS Icon Studio.app`), adding a native **macOS Menu Bar Status Item** for quick icon customization and 1-click Launchpad cleanup, and establishing automated build and release packaging scripts.

---

## Key Decisions & Implementation Contracts

### 1. PyInstaller Standalone macOS Bundle Architecture
- **Packaging Framework**: Use `PyInstaller` (or `py2app`) configured with `mac_icon_studio.py` as entry point.
- **Bundled Data Assets**: Bundle static web assets (`web/index.html`, `web/styles.css`, `web/app.js`, `web/playground.js`) and default icons via `--add-data "web:web"`.
- **Swift Helper Bundling**: Automatically embed or compile `SWIFT_HELPER_CODE` during startup, ensuring zero external tool dependencies.
- **Target Bundle Output**: `dist/macOS Icon Studio.app` and single-file binary `dist/launchpad-ico`.

### 2. macOS Menu Bar Status Item Integration
- **Tray Icon Architecture**: Implement a lightweight system tray menu bar item (`core/menu_bar.py`) using `rumps` or Cocoa `NSStatusItem` / `PySide6`.
- **Menu Bar Actions**:
  - `⚡ Launch Web Studio GUI`: Opens default web browser targeting `http://127.0.0.1:8999`.
  - `🧹 1-Click Launchpad Cleanup`: Triggers `clean_launchpad_ghost_icons()` and `clean_orphaned_launchpad_records()`.
  - `🔄 Single-Pulse Dock Refresh`: Triggers `refresh_mac_cache()`.
  - `❌ Quit App`: Shuts down HTTP server and tray application cleanly.

### 3. Build Script, Release Packaging & Milestone Archival
- **Automated Build Script**: `scripts/build_app.sh` compiles PyInstaller bundle, signs executable (ad-hoc), and packages `macOS-Icon-Studio-v1.0.0.zip`.
- **Build Cache Cleanup**: Enforce mandatory build cache cleanup purging `.pytest_cache`, `__pycache__`, `build/`, `dist/`, and `*.egg-info`.
- **Final Milestone Verification**: Run 100% pytest suite verification and produce milestone archival summary.
