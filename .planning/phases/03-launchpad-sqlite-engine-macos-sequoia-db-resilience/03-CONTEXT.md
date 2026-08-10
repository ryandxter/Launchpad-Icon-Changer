# Phase 3 Context: Launchpad SQLite Engine & macOS Sequoia DB Resilience

**Phase**: Phase 3 — Launchpad SQLite Engine & macOS System Optimization (`/gsd-secure-phase`)  
**Status**: Context & Decision Lock  
**Target Path**: `.planning/phases/03-launchpad-sqlite-engine-macos-sequoia-db-resilience/03-CONTEXT.md`  

---

## Executive Summary

Phase 3 deepens system-level resilience across macOS versions (Ventura, Sonoma, and Sequoia), upgrading the **Launchpad SQLite database repair engine**, implementing automated orphan and ghost icon purging, enforcing strict **SIP/SSV safety boundaries**, and refining the single-pulse icon cache invalidation protocol.

---

## Key Decisions & Implementation Contracts

### 1. Launchpad SQLite Schema Resilience (macOS 13, 14, 15)
- **Dynamic Schema Inspection**: Inspect database tables via `PRAGMA table_info(apps)` and `PRAGMA table_info(items)` before executing SQL queries to handle schema differences across macOS 13 Ventura, macOS 14 Sonoma, and macOS 15 Sequoia.
- **Database Resolution**: Locate `com.apple.dock.launchpad/db/db` dynamically via `getconf DARWIN_USER_DIR` and fallback searching under `var/folders/`.
- **Transaction Safety**: Wrap database operations in explicit SQLite transactions (`BEGIN IMMEDIATE ... COMMIT`) with timeout handling to prevent locking conflicts when `Dock` is writing.

### 2. Ghost Icon & Orphan Purge Engine
- **Targeted Ghost Purging**: Remove specific ghost records such as `com.shuffle.app` and uninstalled app entries.
- **Orphan Record Cleanup**: Delete orphaned items in `apps` table where `bundleid` points to non-existent `/Applications` or `~/Applications` paths or broken symlinks.
- **Group & View Alignment**: Clean dangling entries in `groups` and `views` tables associated with purged apps.

### 3. SIP, Permission Safety & Security Audit (`/gsd-secure-phase`)
- **SIP / SSV Respect**: Restrict modifications exclusively to user-writable applications and icon caches (`/tmp/mac_icon_cache`, `~/Library`). Never attempt to write to read-only System Sealed Volume (`/System/Applications`).
- **Pre-Flight Permission Verification**: Run `os.access(app_path, os.W_OK)` prior to injection; execute non-interactive `chmod u+w` only when user ownership permits.
- **Icon Rollback & Backup Guarantee**: Ensure original `AppIcon.icns` or Cocoa icon asset is safely archived to `~/.mac_icon_backups/` before any injection, supporting instant 1-click restore.

### 4. Icon Cache Purging & "No Blinking" Dock Pulse
- **Targeted Cache Paths**: Clear `com.apple.iconservices.store`, `com.apple.dock.iconcache`, and user-level `iconservices` cache folders safely without affecting unrelated user preferences.
- **Single Pulse Execution**: Execute `defaults write com.apple.dock ResetLaunchPad -bool true` and `killall Dock Finder` once per batch operation, preventing UI flickering.

---

## Downstream Deliverables for Phase 3
1. `03-RESEARCH.md`: Technical investigation into macOS Sequoia SQLite tables, permission boundaries, and pytest SQLite mock patterns.
2. `03-VALIDATION.md`: Test plan specifying SQLite database migration tests, ghost purge verification, permission check unit tests, and security assertions.
3. `03-PLAN.md`: Executable task plan for core SQLite engine refactoring, CLI/Web API integration, and security verification.
4. `03-SECURITY.md`: `/gsd-secure-phase` audit report verifying SIP/SSV safety, non-destructive file operations, and safe privilege escalation.
