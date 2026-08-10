# Discussion Log: Phase 4 — Standalone Packaging & Distribution

**Date**: 2026-08-10  
**Phase**: Phase 4  
**Status**: Decisions Finalized  

---

## Discussion Topics & Agreed Items

### Topic 1: PyInstaller Standalone Executable & macOS .app Bundle
- **User Preference**: Single-file binary distribution including static `web/` assets and Cocoa Swift helper.
- **Resolution**: Configure PyInstaller spec to bundle `web/` directory, set app bundle metadata (`macOS Icon Studio.app`), and include ad-hoc code signing.

### Topic 2: Menu Bar Status Item Integration
- **User Preference**: System tray bar item for quick icon customization and 1-click Launchpad cleanup.
- **Resolution**: Create `core/menu_bar.py` with tray menu items: Launch Web Studio, 1-Click Launchpad Cleanup, Single-Pulse Dock Refresh, and Quit.

### Topic 3: Release Packaging & Cleanup
- **User Preference**: Build script generating release DMGs/ZIPs, build cache purging, and milestone archival.
- **Resolution**: Create `scripts/build_app.sh`, run automated verification tests, purge build artifacts, and prepare release package `macOS-Icon-Studio-v1.0.0.zip`.
