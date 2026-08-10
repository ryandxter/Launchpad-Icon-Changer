# Discussion Log: Phase 3 — Launchpad SQLite Engine & macOS Sequoia DB Resilience

**Date**: 2026-08-10  
**Phase**: Phase 3  
**Status**: Decisions Finalized  

---

## Discussion Topics & Agreed Items

### Topic 1: SQLite Schema Resilience across macOS 13, 14, and 15
- **User Preference**: Full compatibility with macOS 13 Ventura, 14 Sonoma, and 15 Sequoia DB schema variations.
- **Resolution**: Implement dynamic schema detection using `PRAGMA table_info()` prior to executing DELETE/UPDATE SQL queries.

### Topic 2: Ghost Icon & Orphan Purging
- **User Preference**: Automated purging of uninstalled app records (e.g., `com.shuffle.app`) and broken symlinks.
- **Resolution**: Expand `core/mac_utils.py` with `clean_launchpad_ghost_icons(bundle_id)` and `clean_orphaned_launchpad_records()` to purge dangling Launchpad DB entries cleanly.

### Topic 3: SIP & Permission Safety (`/gsd-secure-phase`)
- **User Preference**: Strict adherence to macOS security boundaries, pre-flight permission checks, non-destructive app bundle modifications, and 1-click rollback guarantees.
- **Resolution**: Enforce `/System/Applications` read-only protection, pre-flight `os.access(app_path, os.W_OK)`, and archive original icon backups before injection.

### Topic 4: Single-Pulse Icon Cache Purging
- **User Preference**: Single-pulse cache invalidation with "No Blinking" Dock restart.
- **Resolution**: Batch cache purging operations and execute `killall Dock Finder` once per injection cycle.
