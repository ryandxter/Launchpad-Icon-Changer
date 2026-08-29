---
created: 2026-08-29T11:22:00.000Z
title: Fix Launchpad DB Soft Corruption, App Detection & Quarantine Permissions
area: core
severity: blocker
files:
  - core/mac_utils.py:56-120
  - core/mac_utils.py:244-326
  - core/bridge.py:228-348
  - src/renderer/src/services/doctorService.ts:40-150
  - src/renderer/src/components/Modals/DoctorModal.ts:68-150
  - scripts/sign-adhoc-darwin.sh:1-51
  - README.md:1-250
---

## Problem

1. **Launchpad SQLite DB Soft-Corruption**:
   - `clean_orphaned_launchpad_records()` in `core/mac_utils.py` checked naive paths `/Applications/{title}.app` when the `apps` table had no `path` column (which is standard on macOS Ventura, Sonoma, and Sequoia).
   - Valid installed applications whose bundle file name differs from Launchpad's displayed title, localized app names, or nested app bundles (e.g. Cloudflare WARP, BlueStacks, Utilities, Setapp) were erroneously flagged as "orphaned" and deleted from the Launchpad SQLite database.
   - When users performed repair/reset (`defaults write com.apple.dock ResetLaunchPad -bool true`), Launchpad re-indexed from scratch and wiped custom icon cache representations, reverting all apps to "native" icon status.

2. **Application Discovery & Custom Icon Detection Limits**:
   - `scan_all_apps()` performed shallow non-recursive directory listings in only 4 directories, missing apps located in subdirectories (e.g., `/Applications/Utilities/`, `/Applications/Setapp/`, user applications).
   - `has_custom_icon` checked only `Icon\r` file existence, missing `FinderInfo` extended attributes (`com.apple.FinderInfo` bit 0x0400) and backup registry entries (`~/.mac_icon_backups/<bundle_id>/`).

3. **Gatekeeper Quarantine & Permissions Guidance**:
   - Distributed `.app` and `.dmg` binaries on macOS 14/15 trigger Gatekeeper "damaged or unverified" quarantine without clear instructions to run `xattr -cr "/Applications/Launchpad Icon Studio.app"`.
   - Missing explicit in-app and documentation guidance for macOS Privacy & Security permissions (Full Disk Access and App Management) required for writing to `/Applications/*.app` bundles and Launchpad SQLite databases.

## Solution

1. **Robust Launchpad Orphan Detection**:
   - Implement bundle ID and Spotlight (`mdfind`) resolution in `clean_orphaned_launchpad_records()` before determining an app is truly deleted from disk.
   - If an app's bundle exists anywhere on the system (via `NSWorkspace`, `mdfind "kMDItemCFBundleIdentifier == '...'"` or recursive lookup), never delete it from Launchpad DB.

2. **Deep Application Scanner & Custom Icon Recognition**:
   - Enhance `scan_all_apps()` to recursively scan application directories (up to depth 3) and merge Spotlight results.
   - Enhance `has_custom_icon` check to verify `Icon\r`, `com.apple.FinderInfo` custom icon bit, and backup manifest existence.

3. **Permissions & Gatekeeper Guidance**:
   - Add a dedicated "macOS Permissions & Gatekeeper Assistant" card in `DoctorModal` with 1-click clipboard copy for `xattr -cr` and instructions for Full Disk Access / App Management.
   - Update `README.md` and distribution scripts with clear setup instructions.
   - Rebuild and package distributed `.app` and `.dmg` with ad-hoc signing.
