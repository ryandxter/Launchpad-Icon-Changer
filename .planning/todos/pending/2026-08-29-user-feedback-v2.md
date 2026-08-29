---
created: 2026-08-29T12:22:00.000Z
title: Launchpad/Dock Only Filter, Icon Cache Invalidation, Single-Prompt Batch Elevation & Launchpadder Concurrency
area: core
severity: blocker
files:
  - core/mac_utils.py:56-150
  - core/mac_utils.py:107-160
  - core/bridge.py:225-345
  - mac_icon_studio.py:464-580
  - src/renderer/src/api/appsApi.ts:15-35
  - src/renderer/src/stores/appStore.ts:1-120
  - src/renderer/src/components/Explorer/AppCard.ts:250-320
---

## Problem

1. **Background Services & Daemons Clutter**:
   - `scan_all_apps()` discovers background service bundles, helpers, and agents that are not in Launchpad or macOS Dock.
2. **Stale Cache on Reset**:
   - After resetting an icon to default, the app and browser still display the old cached icon from macosicons because disk caches and `<img>` tags lack reactive cache-busting versioning.
3. **Repeated Password Prompts**:
   - When executing batch operations or multiple injections, macOS asks for the administrator password repeatedly for each individual app instead of once.
4. **Launchpadder Concurrency Conflicts**:
   - External tools like Launchpadder holding locks on `com.apple.dock.launchpad/db/db` cause SQLite lock errors during batch operations.

## Solution

1. **Launchpad & Dock-Only Filtering**:
   - Read Launchpad SQLite DB entries and filter out bundles with `LSUIElement = true` / `1` or `LSBackgroundOnly = true` / `1` in `Info.plist`.
2. **Deep Cache Purge & Reactive Cache Busting**:
   - Invalidate `/tmp/mac_icon_cache/` and append dynamic `?v=${Date.now()}` timestamps on icon URLs in frontend stores upon inject/restore.
3. **Single-Prompt Batch Elevation**:
   - Implement `elevate_batch_app_permissions(app_paths: List[str])` to elevate all root-owned apps in a single `osascript` prompt.
4. **Resilient SQLite Backoff**:
   - Configure 10-second busy timeouts with exponential retry backoff for all Launchpad database connections.
