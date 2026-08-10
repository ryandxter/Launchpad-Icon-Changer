# Phase 3: Launchpad SQLite Engine & macOS Sequoia DB Resilience — Execution Plan

**File Path**: [`.planning/phases/03-launchpad-sqlite-engine-macos-sequoia-db-resilience/03-PLAN.md`](file:///Users/chiio/VSCode/launchpad-ico/.planning/phases/03-launchpad-sqlite-engine-macos-sequoia-db-resilience/03-PLAN.md)  
**Created At**: 2026-08-10  
**Phase**: Phase 3 — Launchpad SQLite Engine & macOS Sequoia DB Resilience  
**Author**: `gsd-planner`  

---

## Overview & Plan Objectives

Phase 3 upgrades the **Launchpad SQLite database repair engine** in `launchpad-ico` to ensure multi-version compatibility across macOS 13 Ventura, macOS 14 Sonoma, and macOS 15 Sequoia, while hardening AppKit bridge security and 1-click icon restoration.

Key technical enhancements include:
1. **Dynamic Schema Inspection**: Inspect SQLite table schemas using `PRAGMA table_info()` to handle column variations dynamically across macOS releases.
2. **Transaction Safety & Busy Timeout Guard**: Wrap database maintenance in explicit SQLite transactions (`BEGIN IMMEDIATE ... COMMIT`) configured with `busy_timeout=5000` (5-second timeout) to handle background `com.apple.dock` database locks gracefully.
3. **Relational Ghost Icon & Orphan Purge Engine**: Implement robust cleanup functions (`clean_launchpad_ghost_icons` and `clean_orphaned_launchpad_records`) to purge ghost bundles (e.g. `com.shuffle.app`), uninstalled applications, broken symlinks, and dangling entries across `apps`, `items`, `view_items`, and empty `groups` (`type = 2`).
4. **SIP Protection & Permission Safety (`/gsd-secure-phase`)**: Enforce strict System Integrity Protection (SIP) checks with `is_system_protected_path()` across both `core/mac_utils.py` and `core/bridge.py` to block modifications to read-only System Sealed Volumes (`/System/Applications`).
5. **Icon Backup Archiving & 1-Click Rollback Integrity**: Implement `backup_app_icon()` in `core/bridge.py` archiving original icon assets to `~/.mac_icon_backups/<bundle_id>/` before injection, and update `restore_app_icon()` to restore archived assets.
6. **CLI & REST API Integration**: Expose orphan purge and Launchpad database repair commands via CLI (`mac_icon_injector.py clean-ghosts`, `clean-orphans`) and REST API (`mac_icon_studio.py POST /api/clean-launchpad`).
7. **Comprehensive Pytest Verification**: Build an extensive test suite under `tests/test_launchpad_db.py` verifying Ventura, Sonoma, and Sequoia schemas, busy timeout handling, SIP checks, backup/restore safety, and REST endpoints.

---

## Target Package Architecture & Summary of File Changes

```
/Users/chiio/VSCode/launchpad-ico/
├── core/
│   ├── mac_utils.py            # [MODIFY] Add PRAGMA table_info, busy_timeout=5000, clean_orphaned_launchpad_records, is_system_protected_path
│   └── bridge.py               # [MODIFY] Add SIP boundary check in ensure_app_writable(), backup_app_icon(), and update restore_app_icon()
├── mac_icon_injector.py        # [MODIFY] Update CLI with clean-ghosts and clean-orphans commands & arguments
├── mac_icon_studio.py          # [MODIFY] Add POST /api/clean-launchpad endpoint for Web GUI
└── tests/
    └── test_launchpad_db.py    # [CREATE] Comprehensive test suite for Ventura/Sonoma/Sequoia DB schemas, ghost/orphan purging, SIP safety, backups & REST API
```

---

## Phase 3 Task Breakdown

### Task 1: Robust Launchpad SQLite Engine & Cocoa Bridge Hardening (`core/mac_utils.py` & `core/bridge.py`)

**Target Files**:
- `core/mac_utils.py` (modify)
- `core/bridge.py` (modify)

**Detailed Instructions**:
1. Implement SIP / SSV Path Protection Check:
   - In `core/mac_utils.py`, add `is_system_protected_path(app_path: str) -> bool`:
     - Checks if `app_path` starts with `/System/Applications`, `/System/Library`, or `/System/Volumes/Data/System`.
     - Returns `True` if path is protected under macOS System Integrity Protection / System Sealed Volume.
   - Update `ensure_app_writable(app_path: str) -> bool` in BOTH `core/mac_utils.py` and `core/bridge.py`:
     - Immediately return `False` if `is_system_protected_path(app_path)` is `True`.
     - Otherwise perform `os.access(app_path, os.W_OK)` check and attempt safe `chmod u+w` only for user-owned paths.

2. Implement Icon Backup & 1-Click Restore in `core/bridge.py`:
   - Add `backup_app_icon(app_path: str, bundle_id: str = "") -> Tuple[bool, str]`:
     - Creates backup directory `~/.mac_icon_backups/<bundle_id>/` (or fallback using app path hash).
     - Extracts and saves current icon asset (`original_icon.icns` or `original_icon.png`).
     - Saves `backup_manifest.json` with metadata (`app_path`, `bundle_id`, `timestamp`).
     - Returns `(True, backup_dir_path)`.
   - Update `set_app_icon(app_path: str, icon_file_path: str)`:
     - Automatically calls `backup_app_icon(app_path)` prior to executing Swift `set_icon` bridge.
   - Update `restore_app_icon(app_path: str)`:
     - Attempts native NSWorkspace icon reset.
     - If backup archive exists in `~/.mac_icon_backups/<bundle_id>/original_icon.icns`, applies backed-up asset to guarantee 100% restoration.

3. Enhance Launchpad DB Path Resolution & Dynamic Schema Helper:
   - In `core/mac_utils.py`, update `get_launchpad_db_path() -> str`:
     - Resolve via `DARWIN_USER_DIR` (`getconf DARWIN_USER_DIR`).
     - If missing, perform fallback scan in `/var/folders/` or `~/Library/Application Support/com.apple.dock.launchpad/`.
     - Return verified path to `com.apple.dock.launchpad/db/db` or `""` if absent.
   - Add helper `_get_table_columns(cursor: sqlite3.Cursor, table_name: str) -> set`:
     - Runs `PRAGMA table_info(<table_name>)` and returns set of column names.
   - Add helper `_get_launchpad_db_connection(db_path: str) -> sqlite3.Connection`:
     - Connects with `sqlite3.connect(db_path, timeout=5.0)`.
     - Executes `PRAGMA busy_timeout = 5000;`.

4. Upgrade Ghost Icon Purging (`clean_launchpad_ghost_icons`):
   - Refactor `clean_launchpad_ghost_icons(bundle_id: str = "com.shuffle.app") -> Tuple[bool, int]`:
     - Inspect `apps` table columns via `_get_table_columns()`.
     - Query matching `item_id`s: `SELECT item_id FROM apps WHERE bundleid = ?`.
     - Execute inside transaction (`BEGIN IMMEDIATE`):
       - Delete matching entries from `apps` table.
       - Delete matching `item_id`s from `items` table.
       - Delete matching `item_id`s from `view_items` junction table (if `view_items` exists).
       - Delete empty folder groups (`DELETE FROM items WHERE type = 2 AND rowid NOT IN (SELECT DISTINCT parent_id FROM items WHERE parent_id IS NOT NULL)`).
     - Commit transaction and return `(True, total_deleted_count)`.

5. Implement Relational Orphan Record Cleanup (`clean_orphaned_launchpad_records`):
   - Add `clean_orphaned_launchpad_records() -> Tuple[bool, int]`:
     - Query `apps` table for all app entries (`item_id`, `title`, `bundleid`, and path columns if present).
     - Mark entries as orphaned if app path is missing or points to uninstalled path in `/Applications` or `~/Applications` or broken symlink.
     - Execute parameterized deletion inside transaction for orphaned `item_id`s across `apps`, `items`, and `view_items` tables.
     - Execute empty group cleanup query:
       ```sql
       DELETE FROM items 
       WHERE type = 2 
         AND rowid NOT IN (
           SELECT DISTINCT parent_id FROM items WHERE parent_id IS NOT NULL
         );
       ```
     - Commit transaction and return `(True, orphan_deleted_count)`.

**Verification Steps**:
```bash
python3 -c "from core.mac_utils import clean_launchpad_ghost_icons, clean_orphaned_launchpad_records, is_system_protected_path; from core.bridge import backup_app_icon; print('SIP Check:', is_system_protected_path('/System/Applications/Safari.app')); ok, count = clean_launchpad_ghost_icons('com.shuffle.app'); print('Ghost clean:', ok, count)"
```

**Acceptance Criteria**:
- [x] `is_system_protected_path()` accurately flags `/System/Applications` paths in both `mac_utils.py` and `bridge.py`.
- [x] `backup_app_icon()` archives original icons to `~/.mac_icon_backups/` before injection.
- [x] SQLite connections use `busy_timeout=5000`, `PRAGMA table_info()`, and transaction wrappers (`BEGIN IMMEDIATE ... COMMIT`).
- [x] Deletions correctly target `view_items` junction table and clean dangling empty folder groups (`type = 2`).

---

### Task 2: CLI & REST API Integration (`mac_icon_injector.py` & `mac_icon_studio.py`)

**Target Files**:
- `mac_icon_injector.py` (modify)
- `mac_icon_studio.py` (modify)

**Detailed Instructions**:
1. Update CLI Command Interface (`mac_icon_injector.py`):
   - Add subcommands and flags to CLI parser:
     - `--clean-ghosts` (optional string `--bundle-id`, defaults to `"com.shuffle.app"`).
     - `--clean-orphans` (triggers `clean_orphaned_launchpad_records()`).
   - Wire handlers calling `clean_launchpad_ghost_icons()` and `clean_orphaned_launchpad_records()`.
   - Automatically trigger single-pulse `refresh_mac_cache()` when clean commands complete.

2. Update Web GUI Studio REST API (`mac_icon_studio.py`):
   - Add route `POST /api/clean-launchpad`:
     - Payload options: `{ "target": "ghosts", "bundle_id": "com.shuffle.app" }`, `{ "target": "orphans" }`, `{ "target": "all" }`.
     - Executes corresponding `mac_utils` cleaning functions.
     - Triggers single `refresh_mac_cache()` if `refresh` parameter is `True`.
     - Returns JSON response `{ "success": True, "message": "...", "deleted_count": N }`.

**Verification Steps**:
```bash
python3 mac_icon_injector.py --clean-ghosts --bundle-id com.shuffle.app
python3 mac_icon_injector.py --clean-orphans
```

**Acceptance Criteria**:
- [x] CLI commands `--clean-ghosts` and `--clean-orphans` execute cleanly.
- [x] REST API route `POST /api/clean-launchpad` handles all target types and returns JSON status.

---

### Task 3: Pytest & Security Verification Suite Infrastructure (`tests/test_launchpad_db.py`)

**Target Files**:
- `tests/test_launchpad_db.py` (create)

**Detailed Instructions**:
1. Implement Fixtures in `tests/test_launchpad_db.py`:
   - `mock_ventura_db(tmp_path)`: Creates temporary SQLite DB matching macOS 13 Ventura schema.
   - `mock_sequoia_db(tmp_path)`: Creates temporary SQLite DB matching macOS 15 Sequoia schema with `bookmark` BLOB column.
   - `mock_system_app_bundle(tmp_path)`: Creates mock `/System/Applications/MockSys.app` bundle for SIP checks.

2. Build Unit & Integration Tests:
   - `test_is_system_protected_path()`: Asserts `/System/Applications/...` returned `True` and `~/Applications/...` returned `False`.
   - `test_ensure_app_writable_sip_protection()`: Asserts `ensure_app_writable()` returns `False` immediately for system paths without modifying file permissions.
   - `test_clean_launchpad_ghost_icons_ventura()`: Tests ghost icon purging on Ventura schema.
   - `test_clean_launchpad_ghost_icons_sequoia()`: Tests ghost icon purging on Sequoia schema.
   - `test_clean_orphaned_launchpad_records()`: Inserts valid and orphaned app records, verifies orphan purge.
   - `test_empty_group_cleanup()`: Verifies folder groups (`type = 2`) with no children are deleted.
   - `test_busy_timeout_lock_resilience()`: Simulates busy SQLite connection and verifies 5000ms timeout handling.
   - `test_icon_backup_and_rollback_safety()`: Verifies `backup_app_icon()` creates archive under `~/.mac_icon_backups/` and `restore_app_icon()` restores asset.
   - `test_rest_api_clean_launchpad()`: Tests `POST /api/clean-launchpad` endpoint on `StudioHandler`.

**Verification Command Suite**:
```bash
# 1. Run Launchpad DB & mac_utils test suite
pytest tests/test_launchpad_db.py tests/test_mac_utils.py -v

# 2. Run full regression test suite
pytest tests/ -v

# 3. Security & Pragmas Audit
grep -rn "is_system_protected_path" core/
grep -rn "PRAGMA table_info" core/
grep -rn "busy_timeout" core/

# 4. Syntax Compilation Check
python3 -m py_compile core/mac_utils.py core/bridge.py mac_icon_injector.py mac_icon_studio.py tests/test_launchpad_db.py
```

**Acceptance Criteria**:
- [x] 100% of test cases in `tests/test_launchpad_db.py` pass.
- [x] All 100+ existing regression tests pass.
- [x] Security audit verifies zero SIP bypasses and zero unhandled database locks.

---

## Execution Command Summary

| Phase Step | Command Line | Expected Outcome |
|------------|--------------|------------------|
| Task 1 Test | `python3 -c "from core.mac_utils import clean_launchpad_ghost_icons; print(clean_launchpad_ghost_icons())"` | Returns `(True, N)` |
| Task 2 Test | `python3 mac_icon_injector.py --clean-ghosts` | Executes clean & refreshes Dock |
| Task 3 Test | `pytest tests/test_launchpad_db.py tests/test_mac_utils.py -v` | All tests pass (100% pass rate) |
| Full Regression | `pytest tests/ -v` | All 110+ tests pass cleanly |
| Security Check | `grep -rn "is_system_protected_path" core/` | Verified in `mac_utils.py` & `bridge.py` |
