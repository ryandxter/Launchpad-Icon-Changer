# Requirements: launchpad-ico

## Functional Requirements

### 1. Code Architecture & Core Refactoring
- **REQ-F01 (Shared Utility Core)**: Consolidate duplicate Cocoa Swift bridge scripts and helper functions between `mac_icon_studio.py` and `mac_icon_injector.py` into a shared module.
- **REQ-F02 (Security Hardening)**: Replace hardcoded developer API keys with environment variables/keychain storage, enforce strict SSL verification for API requests, and sanitize shell input arguments.
- **REQ-F03 (Automated Test Suite)**: Implement pytest unit and integration tests covering CLI argument parsing, API request parsing, Swift bridge generator, and SQLite query building.

### 2. Web GUI & AGY AI Studio (`/gsd-ui-phase`)
- **REQ-F04 (UI/UX Enhancement)**: Elevate Web GUI with agency-grade glassmorphism, responsive canvas tools, live Dock preview bar, dark/light theme switching, and accessible keyboard navigation.
- **REQ-F05 (AGY AI Generator Expansion)**: Enhance AGY AI engine prompt parsing to generate rich multi-layer vector glyphs, color palettes, and lighting overlays.
- **REQ-F06 (Batch Management UI)**: Add multi-select application icon scanning, bulk download, and single-click batch injection with "No Blinking" Dock refresh.

### 3. CLI & macOS System Integration (`/gsd-secure-phase`)
- **REQ-F07 (Launchpad & Cache Engine)**: Robust SQLite Launchpad ghost record purge (`com.shuffle.app` and orphans), system icon cache resetting (`iconservices.store`), and SIP-aware permission checks.
- **REQ-F08 (Icon Backup & Restoration)**: Automatic backup of original app icons before injection with single-command rollback capability.

### 4. Packaging & Distribution
- **REQ-F09 (Standalone Bundle)**: Package the application into a standalone macOS app bundle / PyInstaller executable with menu bar status item support.

---

## Non-Functional Requirements
- **NFR-01 (Performance)**: Subprocess calls to Swift CLI helpers must finish in <200ms per app.
- **NFR-02 (Compatibility)**: Full compatibility with macOS 13 Ventura, 14 Sonoma, and 15 Sequoia (handling DB schema changes gracefully).
- **NFR-03 (Security)**: Zero unauthenticated external network listeners, zero hardcoded secrets, zero insecure SSL fallbacks.
