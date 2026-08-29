---
created: 2026-08-29T12:21:00.000Z
title: Launchpad-Only App Filtering, Icon Cache Busting on Reset & Batch Robustness
area: core
severity: blocker
files:
  - core/mac_utils.py:180-320
  - core/bridge.py:225-345
  - mac_icon_studio.py:410-600
  - src/renderer/src/api/appsApi.ts:1-50
  - src/renderer/src/stores/appStore.ts:1-100
  - src/renderer/src/components/Explorer/AppCard.ts:250-320
---

## Problem

1. **Over-Scanning Non-Launchpad / Background Services**:
   - `scan_all_apps()` currently returns background services, helper agents, and system daemons that are not visible in Launchpad or macOS Dock.
   - Users expect the App Explorer to strictly show applications that exist in Launchpad or are genuine visible GUI apps.

2. **Persistent macosicons Cache on Reset**:
   - When an application icon is reset to default (factory reset), the distributed app and browser still display the cached icon from macosicons because disk caches (`/tmp/mac_icon_cache/`, `~/.mac_icon_cache/`) and image URLs lack reactive cache-busting timestamps (`?t=...`).

3. **Batch Apply Conflicts & Launchpadder Concurrency**:
   - External Launchpad organizers (like `Launchpadder`) actively hold locks or sort the Launchpad SQLite database.
   - Batch operations need resilient SQLite busy retry loops, per-app isolation, and non-destructive Dock notification to guarantee success without database lock contention.

## Solution

1. **Launchpad & GUI-Only App Filtering**:
   - Read `com.apple.dock.launchpad/db/db` during scan to prioritize registered Launchpad apps.
   - Filter out bundles with `LSUIElement = true` / `1` and `LSBackgroundOnly = true` / `1` in Info.plist (background daemons, status bar items, and helper tools).

2. **Full Cache Purging & Frontend Reactive Cache Busting**:
   - Purge all disk caches (`/tmp/mac_icon_cache/`, `~/.mac_icon_cache/`, `~/.mac_icon_backups/<bundle_id>/`) on restore.
   - Add dynamic cache-busting query parameter `?v=${Date.now()}` on icon image URLs in the renderer store upon inject/restore so the UI immediately shows the authentic default icon.

3. **High-Resilience Batch Engine with SQLite Lock Backoff**:
   - Wrap Launchpad SQLite operations in exponential backoff retry loops (up to 5 retries with 10s busy timeout) to prevent collisions with tools like Launchpadder.
   - Ensure per-app error isolation in batch injection.
