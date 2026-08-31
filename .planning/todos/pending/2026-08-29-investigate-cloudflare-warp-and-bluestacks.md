---
created: 2026-08-29T11:36:00.000Z
updated: 2026-08-31T08:50:00.000Z
title: Investigate Cloudflare WARP & BlueStacks Icon Injection and Duplicate Launchpad Icons
area: core
severity: blocker
files:
  - /Applications/BlueStacks.app
  - /Applications/BlueStacks Air multi-instance manager.app
  - core/mac_utils.py:280-346
  - core/bridge.py:100-128
  - core/bridge.py:343-479
  - core/swift/launchpad_helper.swift:45-85
  - src/renderer/src/services/injectionService.ts:12-120
---

## Problem

1. **BlueStacks & BlueStacks Air Multi-Instance Manager Icon Injection Failure**:
   - `/Applications/BlueStacks.app` (Bundle ID: `com.now.gg.BlueStacks`) and `/Applications/BlueStacks Air multi-instance manager.app` (Bundle ID: `com.now.gg.BlueStacksAirMIM`) cannot have their icons replaced through standard non-elevated injection.
   - **Root Causes Discovered**:
     1. **Root/Wheel File Ownership & Read-Only Permissions**: Both `.app` bundles are installed by root pkg with `root:wheel` ownership and `drwxr-xr-x` (0755) permissions. Standard users (UID 501) lack write permissions on the directory, causing `NSWorkspace.setIcon` to fail (`isWritableFile = false`) when attempting to create `Icon\r` and set `com.apple.FinderInfo` / `com.apple.ResourceFork`.
     2. **Symlink Complexity in MIM**: `BlueStacks Air multi-instance manager.app` contains thousands of symbolic links pointing directly into `/Applications/BlueStacks.app/Contents/Resources/qml/...`. Naive recursive permission modifications (`chmod -R` / `chown -R`) without `-h` traverse into BlueStacks.app, causing permission mismatches or bundle corruption.
     3. **Hardened Runtime & Sealed Resources Code Signing**: Both apps are signed by Apple Developer ID `now.gg, Inc. (UJYFHY4XNR)` with Hardened Runtime (`flags=0x10000(runtime)`) and Sealed Resources (`rules=13 files=1007`). Directly replacing `.icns` inside `Contents/Resources/` breaks the cryptographic code signature, causing macOS AMFI / Gatekeeper to crash the app on launch. Only native `Icon\r` + `FinderInfo` (bit 0x0400) custom icon layer preserves the code signature.
     4. **Launchpad & Dock Cache Retention**: Even after elevated icon injection, LaunchServices and Dock maintain cached bitmap representations under `/var/folders/.../com.apple.dock.iconcache` and `com.apple.iconservicesagent`, requiring a coordinated deep cache purge and Launchpad SQLite synchronization.

2. **Cloudflare WARP Icon Injection Failure**:
   - Cloudflare WARP is installed with root/wheel ownership and runs a persistent system extension/daemon (`warp-svc` / `Cloudflare WARP GUI`) with active file descriptors holding the bundle structure.

## Solution

1. **Non-Destructive Elevation Handling**:
   - Trigger single-prompt batch elevation (`elevate_batch_app_permissions` / `osascript with administrator privileges`) for both BlueStacks bundles before executing Swift helper icon injection.
   - Ensure `chown` uses `-hR` or avoids following symlinks across bundle boundaries.
2. **Standard Mach-O Helper Injection**:
   - Apply custom icons exclusively via `NSWorkspace.shared.setIcon(image, forFile: appPath, options: [])` (which writes `Icon\r` and sets `kHasCustomIcon` bit 0x0400 in `com.apple.FinderInfo`), preserving the Developer ID CodeSignature and Sealed Resources.
3. **Deep Icon Cache Busting & Dock Synchronization**:
   - Execute `invalidate_app_icon_cache` on both `com.now.gg.BlueStacks` and `com.now.gg.BlueStacksAirMIM`.
   - Flush `iconservicesagent`, purge `/tmp/mac_icon_cache/`, `~/.mac_icon_cache/`, and restart Dock / Finder via `refresh_mac_cache()`.
