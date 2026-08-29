---
status: resolved
trigger: "Distributed .app causes soft-corrupt in Launchpad DB, installed apps not detected, repair reverts icons to native, and missing xattr / Gatekeeper bypass & Full Disk Access / App Management permissions instructions"
created: 2026-08-29T11:24:00.000Z
updated: 2026-08-29T11:28:40.000Z
symptoms:
  expected: "Launchpad Doctor should accurately clean true orphan records without deleting valid apps like Cloudflare WARP or BlueStacks; scan_all_apps should detect all installed apps and custom icon states; distributed .app should include xattr -cr guidance and Full Disk Access / App Management advice."
  actual: "clean_orphaned_launchpad_records deleted apps based on naive /Applications/{title}.app string matching because apps table has no path column, causing installed apps to disappear from Launchpad. When repaired/reset, Launchpad re-indexed and icons became native. Users had no gatekeeper / xattr instructions or permission guidance."
  error_messages: "Soft-corrupt Launchpad SQLite DB, missing apps in grid, Gatekeeper quarantine blocking distributed app."
  timeline: "Surfaced on distributed v5.0 release with newly installed apps (Cloudflare, BlueStacks)."
  reproduction: "Run Doctor repair on macOS Sonoma/Sequoia with apps whose filenames or paths differ from Launchpad title."
---

## Current Focus

- **root_causes**:
  1. `clean_orphaned_launchpad_records()` in `core/mac_utils.py` executed shallow `/Applications/{title}.app` string checks for modern macOS SQLite schemas that lack a `path` column, erroneously purging valid apps with differing titles (e.g. "Cloudflare WARP", "BlueStacks") or nested directory structures.
  2. `scan_all_apps()` in `core/mac_utils.py` performed a 1-level `os.listdir()` missing nested apps (e.g., Setapp, Utilities, subfolders), did not incorporate `mdfind` for apps in custom locations, and `has_custom_icon` only checked `Icon\r` rather than `FinderInfo` / `ResourceFork` xattrs and backup directories.
  3. `DoctorModal.ts` lacked an in-app Permissions & Gatekeeper Assistant for ad-hoc distributed `.app` users needing `xattr -cr`, Full Disk Access, and App Management.
- **resolution**:
  1. Implemented multi-tier fail-safe app resolution `resolve_app_exists_on_disk()` in `core/mac_utils.py` with `scan_all_apps()` cache, standard candidate paths, Spotlight `mdfind` bundle ID and title queries, and depth-3 recursive directory searches. Records are NEVER deleted if existence is uncertain.
  2. Implemented `find_apps_in_directory()` (depth 3 recursion without traversing inside `.app` bundles), `find_apps_via_mdfind()`, and `check_has_custom_icon()` (checking `Icon\r`, `com.apple.FinderInfo`, and `~/.mac_icon_backups/<bundle_id>/`).
  3. Added "macOS Permissions & Gatekeeper Assistant" card in `DoctorModal.ts` with 1-click clipboard copying of `xattr -cr "/Applications/Launchpad Icon Studio.app"` and guidance for Full Disk Access and App Management.
  4. Added macOS Permissions & Gatekeeper Bypass troubleshooting documentation to `README.md`.
- **verification**:
  - `pytest -v`: 123 passed (100%).
  - `npm test`: 41 test suites, 259 passed (100%).
  - `npm run typecheck`: 0 errors.

## Evidence

- timestamp: 2026-08-29T11:21:17.000Z
  observation: "Real macOS Launchpad DB schema in /var/folders/... has columns ['item_id', 'title', 'bundleid', 'storeid', 'category_id', 'moddate', 'bookmark'] in 'apps' table without a 'path' column."
- timestamp: 2026-08-29T11:21:20.000Z
  observation: "core/mac_utils.py lines 275-287 deleted records if /Applications/{title}.app didn't exist, completely ignoring bundleid and nested directories."
- timestamp: 2026-08-29T11:27:09.000Z
  observation: "Pytest passed 123/123 tests including bundle ID resolution for differing app titles and nested paths."
- timestamp: 2026-08-29T11:28:31.000Z
  observation: "Vitest passed 259/259 tests across 41 test suites including DoctorModal permissions assistant card and clipboard copy."

