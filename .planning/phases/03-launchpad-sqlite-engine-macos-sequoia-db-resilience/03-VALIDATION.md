# Phase 3: Launchpad SQLite Engine & macOS Sequoia DB Resilience — Validation Strategy

**File Path**: [`.planning/phases/03-launchpad-sqlite-engine-macos-sequoia-db-resilience/03-VALIDATION.md`](file:///Users/chiio/VSCode/launchpad-ico/.planning/phases/03-launchpad-sqlite-engine-macos-sequoia-db-resilience/03-VALIDATION.md)  
**Created At**: 2026-08-10  
**Phase**: Phase 3 — Launchpad SQLite Engine & macOS Sequoia DB Resilience  

---

## 1. Validation Architecture & Test Suite Map

### Automated Test Coverage Target
- **Target Framework**: `pytest`
- **Target Location**: `tests/test_launchpad_db.py`
- **Pass Rate Gate**: 100% test pass rate
- **Coverage Target**: 100% coverage on Launchpad SQLite functions and SIP protection handlers

| Test Module | Coverage Domain | Key Assertion / Verification |
| :--- | :--- | :--- |
| `tests/test_launchpad_db.py` | `core/mac_utils.py` | Validates dynamic schema detection (`PRAGMA table_info`) across macOS 13 Ventura, 14 Sonoma, and 15 Sequoia database structures. |
| `tests/test_launchpad_db.py` | `core/mac_utils.py` | Verifies SQLite transaction wrapper (`BEGIN IMMEDIATE ... COMMIT`) and `busy_timeout=5000` under database locking scenarios. |
| `tests/test_launchpad_db.py` | `core/mac_utils.py` | Asserts `clean_launchpad_ghost_icons()` removes target bundle IDs (e.g., `com.shuffle.app`) and associated dangling entries. |
| `tests/test_launchpad_db.py` | `core/mac_utils.py` | Asserts `clean_orphaned_launchpad_records()` detects uninstalled app paths/broken symlinks and purges orphans cleanly. |
| `tests/test_launchpad_db.py` | `core/mac_utils.py` | Asserts `is_system_protected_path()` blocks write/chmod operations on `/System/Applications` read-only SSV paths. |
| `tests/test_launchpad_db.py` | `mac_icon_injector.py` | Validates CLI commands (`clean-ghosts`, `clean-orphans`) parse arguments and execute database cleanup routines. |
| `tests/test_launchpad_db.py` | `mac_icon_studio.py` | Validates Web GUI `POST /api/clean-launchpad` REST API handler returns structured JSON responses. |
| `tests/test_launchpad_db.py` | `core/bridge.py` | Asserts app icon backup to `~/.mac_icon_backups/` and 1-click restore integrity. |

---

## 2. Security & Compliance Gates (`/gsd-secure-phase`)

- [ ] **SIP / SSV Boundary Enforcement**: `is_system_protected_path()` strictly rejects any attempt to modify `/System/Applications` or system-sealed directories, returning `False` for `ensure_app_writable()`.
- [ ] **Parameterized Query Hardening**: 100% of SQLite queries in `clean_launchpad_ghost_icons` and `clean_orphaned_launchpad_records` use parameterized bindings (`?`) to prevent SQL injection vulnerabilities.
- [ ] **Locking & Busy Timeout Guard**: Database connection opens with `busy_timeout=5000` (5-second wait) to handle concurrent writes by `com.apple.dock` gracefully without crashing or throwing database locked exceptions.
- [ ] **Icon Backup Integrity**: `set_app_icon()` automatically archives the original `AppIcon.icns` or icon bundle to `~/.mac_icon_backups/<app_name>/` before applying changes, guaranteeing safe 1-click rollback.
- [ ] **Single Pulse Execution**: Dock and Launchpad reset commands (`defaults write com.apple.dock ResetLaunchPad -bool true` and `killall Dock Finder`) run in a single atomic pulse to eliminate screen flickering.

---

## 3. Schema Resilience & Functional Gates

- [ ] **macOS 13 Ventura Compatibility**: Successfully parses and cleans Launchpad SQLite databases with standard 6-column `apps` schema (`item_id`, `title`, `bundleid`, `storeid`, `categoryid`, `moddate`).
- [ ] **macOS 14 Sonoma Compatibility**: Successfully parses and cleans Launchpad SQLite databases with extra bookmark or flags columns in `apps` and `items` tables.
- [ ] **macOS 15 Sequoia Compatibility**: Dynamically inspects table columns via `PRAGMA table_info()` prior to query execution, ignoring missing columns gracefully.
- [ ] **Orphan Detection Accuracy**: Correctly identifies app entries pointing to non-existent `/Applications` paths or dangling symlinks without removing valid active applications.

---

## 4. Verification Execution Commands

```bash
# 1. Run full pytest test suite including new Launchpad DB test module
pytest tests/test_launchpad_db.py tests/test_mac_utils.py -v

# 2. Verify 100% test pass rate across the full test suite
pytest tests/ -v

# 3. Security Audit Checks (SIP protection, SQL parameterization, shell=True checks)
grep -rn "is_system_protected_path" core/
grep -rn "PRAGMA table_info" core/
grep -rn "busy_timeout" core/

# 4. Validate Python syntax compilation for modified files
python3 -m py_compile core/mac_utils.py mac_icon_injector.py mac_icon_studio.py tests/test_launchpad_db.py
```
