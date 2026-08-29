---
created: 2026-08-29T11:37:00.000Z
title: Auto-Elevation Engine for Root-Owned Applications
area: core
severity: major
files:
  - core/mac_utils.py:18-60
  - core/bridge.py:129-150
  - core/bridge.py:252-348
  - mac_icon_studio.py:464-580
  - src/renderer/src/components/Inspector/AppMetaInspector.ts:80-130
---

## Problem

Applications installed with root/admin ownership (such as Cloudflare WARP, BlueStacks, Docker, VMware) have `drwxr-xr-x` permissions owned by `root:wheel` (UID 0). When a regular user attempts to inject or restore custom icons, `NSWorkspace.shared.setIcon` fails silently because the app bundle directory is read-only for standard users.

## Solution

1. Implement `elevate_app_permissions(app_path: str) -> bool` using macOS native AppleScript administrator privileges prompt (`osascript -e 'do shell script "..." with administrator privileges'`).
2. Integrate auto-elevation into `ensure_app_writable()` across `core/mac_utils.py`, `core/bridge.py`, and `mac_icon_studio.py` so icon injection on root-owned apps seamlessly triggers the native macOS Touch ID / Password authorization dialog.
3. Update `scan_all_apps()` to include `is_writable` and `is_root_owned` metadata.
4. Update UI in `AppMetaInspector.ts` to show an admin lock badge with auto-elevation readiness.
5. Add unit and integration tests covering elevation flows and SIP protection safeguards.
