# Roadmap: launchpad-ico

## Overview
This roadmap organizes the development lifecycle of **launchpad-ico** into milestone phases. Each phase follows the OpenGSD workflow with mandatory `/gsd-secure-phase` and `/gsd-ui-phase` integration.

---

## Phase 1: Core Consolidation, Security Hardening & Testing Infrastructure
**Goal**: Refactor shared logic, eliminate security risks, and establish automated testing.
- [ ] Task 1.1: Extract shared Cocoa Swift bridge and OS helpers into a unified core module (`core/bridge.py`, `core/mac_utils.py`).
- [ ] Task 1.2: Security Hardening (`/gsd-secure-phase`): Remove hardcoded API keys, eliminate SSL bypass, sanitize subprocess inputs, and harden permission checks.
- [ ] Task 1.3: Set up pytest testing framework with mocks for AppKit, Swift CLI, and macOSIcons API.

## Phase 2: Web GUI Studio & AGY AI Engine Redesign (`/gsd-ui-phase`)
**Goal**: Deliver a world-class Web GUI studio with high-end visual design and expanded AGY AI capabilities.
- [ ] Task 2.1: UI Design Contract & Redesign (`/gsd-ui-phase`): High-end Dark Space glassmorphism, responsive 512x512 Canvas 2D editor, live Dock bar preview, micro-interactions.
- [ ] Task 2.2: Expand AGY AI Engine prompt generation with dynamic aesthetic presets and multi-layer icon synthesis.
- [ ] Task 2.3: Interactive Batch Management UI for multi-select app icon fetching and single-click injection.

## Phase 3: Launchpad SQLite Engine & macOS System Optimization (`/gsd-secure-phase`)
**Goal**: Deepen macOS Launchpad SQLite database repair and icon cache management across macOS versions.
- [ ] Task 3.1: Upgrade Launchpad SQLite repair engine for macOS Sonoma & Sequoia DB schema compatibility.
- [ ] Task 3.2: Security Audit (`/gsd-secure-phase`): Verify SIP/SSV safety, non-destructive app bundle modifications, and privilege scoping.
- [ ] Task 3.3: Optimize icon cache purging (`iconservices.store`, `dock.iconcache`) and "No Blinking" batch execution.

## Phase 4: Standalone Packaging & Distribution
**Goal**: Package launchpad-ico into a standalone macOS executable.
- [ ] Task 4.1: Build standalone macOS App Bundle / PyInstaller distribution.
- [ ] Task 4.2: Add optional menu bar status item for quick icon customization and Launchpad cleanup.
- [ ] Task 4.3: Final milestone verification, clean build artifacts, and release tagging.
