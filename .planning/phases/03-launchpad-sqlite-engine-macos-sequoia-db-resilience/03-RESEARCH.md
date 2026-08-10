# 03-RESEARCH.md: Technical Research & Architectural Deep-Dive

**Phase**: Phase 3 — Launchpad SQLite Engine & macOS Sequoia DB Resilience  
**Status**: Research Completed  
**Target File**: `.planning/phases/03-launchpad-sqlite-engine-macos-sequoia-db-resilience/03-RESEARCH.md`  

---

## Executive Overview

Phase 3 addresses system-level resilience for application icon management and Launchpad database maintenance on modern macOS releases, specifically **macOS 13 (Ventura)**, **macOS 14 (Sonoma)**, and **macOS 15 (Sequoia)**.

This research establishes:
1. **Dynamic SQLite Schema Adaptation**: Handling variations in the Launchpad SQLite database schema without hardcoded SQL queries or brittle assumptions.
2. **Database Resolution & Concurrency Control**: Resolving the dynamic Launchpad database path under `/var/folders/` and managing Write-Ahead Logging (WAL) concurrency locks.
3. **Cascading Ghost & Orphan Purge Engine**: Designing transactional SQL deletion pipelines to eliminate persistent ghost icons (e.g., `com.shuffle.app`) and orphaned application records while preserving database relational integrity.
4. **SIP/SSV Security & Non-Destructive Rollback**: Enforcing System Integrity Protection (SIP) boundaries against `/System/Applications`, pre-flight file access validation, and 1-click icon backup/restore guarantees.
5. **Pytest Testing Strategy**: Building multi-OS schema fixtures and transactional rollback mocks for automated test coverage.

---

## 1. macOS Launchpad SQLite Schema Architecture & OS Differences

### 1.1 Core Database Entity Model

The macOS Launchpad database is a SQLite 3 database located inside the user's Darwin temporary directory (`com.apple.dock.launchpad/db/db`). The layout relies on five primary interconnecting tables:

```
┌─────────────────┐       ┌─────────────────┐       ┌─────────────────┐
│     items       │1     1│      apps       │       │     groups      │
│ ─────────────── │───────│ ─────────────── │       │ ─────────────── │
│ rowid (PK)      │       │ item_id (FK)    │       │ item_id (FK)    │
│ uuid            │       │ title           │       │ title           │
│ flags           │       │ bundleid        │       └─────────────────┘
│ type            │       │ storeid         │
│ parent_id       │       │ categoryid      │       ┌─────────────────┐
│ ordering        │       │ modtime         │       │     views       │
└────────┬────────┘       │ bookmark (BLOB) │       │ ─────────────── │
         │                └─────────────────┘       │ rowid (PK)      │
         │                                          │ type            │
         │                ┌─────────────────┐       │ ordering        │
         └───────────────>│   view_items    │       │ parent_id       │
                         1│ ─────────────── │*      └────────┬────────┘
                          │ view_id (FK)    │<───────────────┘
                          │ item_id (FK)    │
                          │ ordering        │
                          └─────────────────┘
```

#### Table Definitions:
- **`items`**: The master registry for all elements displayed in Launchpad.
  - `rowid` (INTEGER PRIMARY KEY): Unique identifier for the item.
  - `uuid` (TEXT): Unique string identifier for Apple layout synchronization.
  - `flags` (INTEGER): Bitfield flags (e.g., system app, hidden, widget).
  - `type` (INTEGER): Entity type discriminator:
    - `1`: Root page view container.
    - `2`: Group folder (Launchpad folder containing apps).
    - `3`: Page view grid container.
    - `4`: Standard Application item.
    - `5`: Widget / Web App item.
    - `6`: Downloading / Installing App item.
  - `parent_id` (INTEGER): `rowid` of parent container (`views` or `groups`).
  - `ordering` (INTEGER): Sequence index inside parent grid.
- **`apps`**: Application-specific metadata linked to an item of `type = 4`.
  - `item_id` (INTEGER UNIQUE): Foreign key referencing `items.rowid`.
  - `title` (TEXT): Display title of the app in Launchpad.
  - `bundleid` (TEXT): Reverse-DNS bundle identifier (e.g., `com.apple.Safari`).
  - `storeid` (TEXT): Mac App Store identifier (if applicable).
  - `categoryid` (TEXT): Primary category descriptor.
  - `modtime` (REAL): Modification timestamp.
  - `bookmark` (BLOB): Security-scoped URL bookmark data pointing to `.app` bundle on disk.
- **`groups`**: Metadata for folders containing multiple apps.
  - `item_id` (INTEGER UNIQUE): Foreign key referencing `items.rowid` where `type = 2`.
  - `title` (TEXT): Display title of the Launchpad folder.
- **`views`**: Page containers that group `items`.
  - `rowid` (INTEGER PRIMARY KEY): Unique view container identifier.
  - `type` (INTEGER): Page type (1 = main page, 2 = folder inner page).
  - `ordering` (INTEGER): Page order sequence.
  - `parent_id` (INTEGER): Parent container identifier.
- **`view_items`**: Junction table mapping items onto specific page views.
  - `view_id` (INTEGER): Foreign key referencing `views.rowid`.
  - `item_id` (INTEGER): Foreign key referencing `items.rowid`.
  - `ordering` (INTEGER): Grid position index on that page.
- **`dbinfo`**: Key-value metadata table containing database schema versioning details (`key = 'version'`).

---

### 1.2 Schema Evolution Across macOS Versions

| Feature / Table Column | macOS 13 (Ventura) | macOS 14 (Sonoma) | macOS 15 (Sequoia) |
| :--- | :--- | :--- | :--- |
| **`apps.path` column** | Removed in modern schemas (uses `bookmark` BLOB). | Absent (relies on `bundleid` + `bookmark`). | Absent (strict `bundleid` resolution). |
| **`apps.bookmark`** | Optional BLOB. | Standard binary bookmark BLOB. | Encrypted/Enforced Security Bookmark. |
| **`items.flags`** | Standard app flags. | Includes Sonoma web app / PWA bits. | Added Sequoia privacy/system app flags. |
| **`dbinfo` Version** | Version ~17–19 | Version ~20–21 | Version ~22+ |
| **Table Column Order** | `item_id`, `title`, `bundleid` | `item_id`, `title`, `bundleid` | `item_id`, `title`, `bundleid` |

#### Key Insight for Implementation:
Direct SQL operations must **NEVER** assume static column presence (such as legacy `path` columns). Column discovery must be dynamic at runtime.

---

### 1.3 Dynamic Schema Inspection Strategy

To ensure zero runtime exceptions across macOS Ventura, Sonoma, and Sequoia, `core/mac_utils.py` will execute `PRAGMA table_info()` queries prior to SQL generation:

```python
import sqlite3
from typing import Dict, List, Set

def get_table_columns(conn: sqlite3.Connection, table_name: str) -> List[str]:
    """Dynamically retrieve column names for a given table."""
    cursor = conn.cursor()
    cursor.execute(f"PRAGMA table_info({table_name});")
    return [row[1] for row in cursor.fetchall()]

def build_app_search_query(conn: sqlite3.Connection) -> str:
    """Build a version-agnostic SELECT query based on present columns."""
    app_cols = set(get_table_columns(conn, "apps"))
    item_cols = set(get_table_columns(conn, "items"))
    
    select_fields = ["a.item_id", "a.title", "a.bundleid"]
    if "path" in app_cols:
        select_fields.append("a.path")
    else:
        select_fields.append("NULL AS path")
        
    if "flags" in item_cols:
        select_fields.append("i.flags")
    else:
        select_fields.append("0 AS flags")

    fields_sql = ", ".join(select_fields)
    return f"""
        SELECT {fields_sql}
        FROM apps a
        JOIN items i ON a.item_id = i.rowid
    """
```

---

## 2. Launchpad DB File Resolution & Lock Management

### 2.1 Dynamic Database File Discovery

The Launchpad SQLite database is located inside a user-specific system directory that changes per login session.

#### Resolution Pipeline:
1. **Primary Method**: Shell execution of `getconf DARWIN_USER_DIR`.
   - Command: `getconf DARWIN_USER_DIR`
   - Returns: `/var/folders/xx/yyyyy_zzzz/C/` (or `/private/var/folders/...`).
   - Appended Path: `com.apple.dock.launchpad/db/db`
2. **Fallback Directory Search**: Glob search under `/private/var/folders/`.
   - Pattern: `/private/var/folders/*/*/*/com.apple.dock.launchpad/db/db`
   - Target selection: Take the database with the most recent modification time (`os.path.getmtime`).

```python
import glob
import os
import subprocess
from pathlib import Path
from typing import Optional

def resolve_launchpad_db_path() -> Optional[Path]:
    """Dynamically resolve the macOS Launchpad SQLite database path."""
    # Method 1: getconf DARWIN_USER_DIR
    try:
        raw_dir = subprocess.check_output(
            ["getconf", "DARWIN_USER_DIR"], text=True, stderr=subprocess.DEVNULL
        ).strip()
        if raw_dir:
            db_candidate = Path(raw_dir) / "com.apple.dock.launchpad" / "db" / "db"
            if db_candidate.exists():
                return db_candidate
    except Exception:
        pass

    # Method 2: Glob search in /private/var/folders/
    pattern = "/private/var/folders/*/*/*/com.apple.dock.launchpad/db/db"
    matches = glob.glob(pattern)
    if matches:
        # Sort by last modification time descending
        matches.sort(key=lambda p: os.path.getmtime(p), reverse=True)
        return Path(matches[0])

    return None
```

---

### 2.2 SQLite WAL & Lock Handling

macOS `dock` maintains an active write connection to the Launchpad DB and uses **Write-Ahead Logging (WAL)** (`db-wal` and `db-shm` sidecar files).

#### Risk:
If Python attempts to modify `db` while `dock` is processing UI animations or app layout updates, SQLite throws `sqlite3.OperationalError: database is locked`.

#### Mitigation Strategy:
1. **Pragma Busy Timeout**: Configure `PRAGMA busy_timeout = 5000;` (wait up to 5000ms for lock release before throwing error).
2. **Explicit Transaction Boundaries**: Use `BEGIN IMMEDIATE` transactions to acquire write locks cleanly.
3. **Post-Write Dock Refresh**: Issue `defaults write com.apple.dock ResetLaunchPad -bool true && killall Dock` after write completion so `dock` re-initializes cleanly without WAL conflicts.

```python
import sqlite3
from contextlib import contextmanager

@contextmanager
def open_launchpad_db(db_path: Path):
    """Open Launchpad SQLite DB with WAL lock resilience and timeout handling."""
    conn = sqlite3.connect(str(db_path), timeout=5.0)
    try:
        conn.execute("PRAGMA busy_timeout = 5000;")
        conn.execute("PRAGMA journal_mode = WAL;")
        yield conn
    finally:
        conn.close()
```

---

## 3. Ghost Icon & Orphan Purge Engine Architecture

### 3.1 Ghost Icon Purging (`com.shuffle.app`)

A **Ghost Icon** occurs when a record exists in `apps` and `items`, but the referenced application was uninstalled or removed without triggering Dock database hooks (e.g. `com.shuffle.app`).

#### SQL Deletion Protocol:
To purge a specific bundle ID without breaking foreign key layout integrity, deletions must follow a strict cascade sequence across `apps`, `view_items`, and `items`:

```sql
-- Step 1: Identify target item_id
-- Target: bundleid = 'com.shuffle.app'

BEGIN IMMEDIATE;

-- Step 2: Delete from apps metadata
DELETE FROM apps 
WHERE bundleid = 'com.shuffle.app';

-- Step 3: Delete from view_items junction table
DELETE FROM view_items 
WHERE item_id IN (
    SELECT rowid FROM items WHERE rowid NOT IN (SELECT item_id FROM apps) AND type = 4
);

-- Step 4: Delete from items master table
DELETE FROM items 
WHERE type = 4 AND rowid NOT IN (SELECT item_id FROM apps);

COMMIT;
```

---

### 3.2 Orphan Record Purging Engine

An **Orphan Record** occurs when:
1. An app entry exists in `apps`, but its `bundleid` does not match any valid `.app` bundle present in `/Applications`, `/System/Applications`, or `~/Applications`.
2. A `group` folder becomes completely empty (0 apps inside), leaving dangling `items` records of `type = 2`.

#### Algorithmic Workflow:

```
┌─────────────────────────────────────────────────────────────┐
│ 1. Query all (item_id, bundleid, title) from Launchpad DB   │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│ 2. Inspect Installed Applications on Disk                   │
│    - Check /Applications, ~/Applications                     │
│    - Query Cocoa NSWorkspace.shared.urlForApplication()     │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│ 3. Filter Orphaned Bundle IDs                               │
│    - If bundleid NOT found on disk AND NOT in /System/      │
│      ==> Mark item_id as ORPHAN                             │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│ 4. Execute Transactional Cascading Purge                    │
│    - Delete from apps WHERE item_id IN (orphans)            │
│    - Delete from view_items WHERE item_id IN (orphans)       │
│    - Delete from items WHERE rowid IN (orphans)             │
│    - Clean empty groups (type = 2 with 0 items)             │
└─────────────────────────────────────────────────────────────┘
```

#### Python Core Implementation Pattern:

```python
def purge_orphaned_launchpad_records(conn: sqlite3.Connection, valid_bundle_ids: Set[str]) -> int:
    """Purge orphaned Launchpad DB entries whose bundle IDs no longer exist on disk."""
    cursor = conn.cursor()
    
    # 1. Fetch all app records
    cursor.execute("SELECT item_id, bundleid FROM apps;")
    records = cursor.fetchall()
    
    orphan_item_ids = []
    for item_id, bundleid in records:
        if bundleid and bundleid not in valid_bundle_ids:
            # Verify system applications exemption
            if not bundleid.startswith("com.apple."):
                orphan_item_ids.append(item_id)
                
    if not orphan_item_ids:
        return 0

    placeholders = ",".join("?" for _ in orphan_item_ids)

    cursor.execute("BEGIN IMMEDIATE;")
    try:
        # Cascade delete apps
        cursor.execute(f"DELETE FROM apps WHERE item_id IN ({placeholders});", orphan_item_ids)
        # Cascade delete view_items
        cursor.execute(f"DELETE FROM view_items WHERE item_id IN ({placeholders});", orphan_item_ids)
        # Cascade delete items
        cursor.execute(f"DELETE FROM items WHERE rowid IN ({placeholders});", orphan_item_ids)
        
        # Clean empty groups (folders)
        cursor.execute("""
            DELETE FROM items 
            WHERE type = 2 
              AND rowid NOT IN (
                SELECT DISTINCT parent_id FROM items WHERE parent_id IS NOT NULL
              );
        """)
        conn.commit()
        return len(orphan_item_ids)
    except Exception as e:
        conn.rollback()
        raise RuntimeError(f"Orphan purge transaction failed: {e}") from e
```

---

## 4. Security, SIP/SSV Boundaries & Backup/Rollback Protocol (`/gsd-secure-phase`)

### 4.1 System Integrity Protection (SIP) & Signed System Volume (SSV) Safety

On modern macOS versions (Ventura, Sonoma, Sequoia), `/System/Applications` resides on a read-only cryptographic Sealed System Volume (SSV).

#### Security Directives:
1. **Never Attempt Write Operations on `/System/Applications`**:
   Any attempt to call `chmod`, `chown`, or replace resources inside `/System/Applications` (e.g. Safari, Calculator, Notes) will fail with `Read-only file system` errors and may trigger macOS security logging.
2. **Pre-flight Safety Boundary Verification**:
   Before performing icon injection or permission updates, `core/mac_utils.py` MUST verify the path prefix and file permissions.

```python
def is_system_protected_path(app_path: str) -> bool:
    """Return True if path is inside System Sealed Volume (/System/Applications)."""
    resolved_path = os.path.realpath(app_path)
    return (
        resolved_path.startswith("/System/") or
        resolved_path.startswith("/System/Applications") or
        resolved_path.startswith("/System/Library")
    )

def ensure_app_writable_safe(app_path: str) -> bool:
    """Pre-flight check for app bundle writability respecting SIP/SSV boundaries."""
    if is_system_protected_path(app_path):
        # Protected system application: cannot modify bundle resources directly
        return False
        
    if os.access(app_path, os.W_OK):
        return True

    # Non-interactive chmod fallback only if current user owns the application directory
    try:
        st = os.stat(app_path)
        if st.st_uid == os.getuid():
            subprocess.run(
                ["chmod", "-R", "u+w", app_path],
                check=True,
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL
            )
            return os.access(app_path, os.W_OK)
    except Exception:
        pass

    return False
```

---

### 4.2 Icon Backup Archiving & 1-Click Restoration Logic

Before executing any icon replacement, `launchpad-ico` must safely archive the original application icon asset.

#### Backup Architecture:
- **Archive Directory**: `~/.mac_icon_backups/<bundle_id>/`
- **Stored Files**:
  - `original_icon.icns` or `original_icon.png`
  - `backup_manifest.json` (metadata containing app path, bundle ID, injection timestamp, original icon checksum).

```
~/.mac_icon_backups/
├── com.visualstudio.code/
│   ├── original_icon.icns
│   └── backup_manifest.json
└── com.apple.Terminal/
    ├── original_icon.icns
    └── backup_manifest.json
```

#### Restoration Logic:
To restore an application's icon:
1. Cocoa NSWorkspace Native Reset: `NSWorkspace.shared.setIcon(nil, forFile: app_path, options: [])`
2. Fallback Re-Injection: If native reset leaves stale artifacts, re-inject `original_icon.icns` from `~/.mac_icon_backups/<bundle_id>/`.

```python
import json
import shutil
import time

def backup_app_icon(app_path: str, bundle_id: str, current_icon_path: str) -> str:
    """Archive original app icon before injection to support 1-click restore."""
    backup_dir = Path.home() / ".mac_icon_backups" / bundle_id
    backup_dir.mkdir(parents=True, exist_ok=True)
    
    target_icns = backup_dir / "original_icon.icns"
    if not target_icns.exists():
        shutil.copy2(current_icon_path, target_icns)
        
        manifest = {
            "bundle_id": bundle_id,
            "app_path": app_path,
            "timestamp": time.time(),
            "backup_file": str(target_icns)
        }
        with open(backup_dir / "backup_manifest.json", "w") as f:
            json.dump(manifest, f, indent=2)
            
    return str(target_icns)
```

---

## 5. Pytest Strategy & SQLite Mocking Architecture

### 5.1 Multi-OS Schema Fixtures

To validate Launchpad SQLite repair logic across macOS 13 (Ventura), macOS 14 (Sonoma), and macOS 15 (Sequoia), pytest fixtures will generate temporary in-memory or file-backed SQLite databases representing each OS version.

```python
import sqlite3
import pytest
from pathlib import Path

VENTURA_SCHEMA_SQL = """
CREATE TABLE dbinfo (key TEXT, value TEXT);
INSERT INTO dbinfo VALUES ('version', '18');

CREATE TABLE items (
    rowid INTEGER PRIMARY KEY AUTOINCREMENT,
    uuid TEXT,
    flags INTEGER,
    type INTEGER,
    parent_id INTEGER,
    ordering INTEGER
);

CREATE TABLE apps (
    item_id INTEGER UNIQUE,
    title TEXT,
    bundleid TEXT,
    storeid TEXT,
    categoryid TEXT,
    modtime REAL,
    bookmark BLOB
);

CREATE TABLE groups (item_id INTEGER UNIQUE, title TEXT);
CREATE TABLE views (rowid INTEGER PRIMARY KEY AUTOINCREMENT, type INTEGER, ordering INTEGER, parent_id INTEGER);
CREATE TABLE view_items (view_id INTEGER, item_id INTEGER, ordering INTEGER);
"""

SEQUOIA_SCHEMA_SQL = """
CREATE TABLE dbinfo (key TEXT, value TEXT);
INSERT INTO dbinfo VALUES ('version', '23');

CREATE TABLE items (
    rowid INTEGER PRIMARY KEY AUTOINCREMENT,
    uuid TEXT,
    flags INTEGER,
    type INTEGER,
    parent_id INTEGER,
    ordering INTEGER
);

CREATE TABLE apps (
    item_id INTEGER UNIQUE,
    title TEXT,
    bundleid TEXT,
    storeid TEXT,
    categoryid TEXT,
    modtime REAL,
    bookmark BLOB
);

CREATE TABLE groups (item_id INTEGER UNIQUE, title TEXT);
CREATE TABLE views (rowid INTEGER PRIMARY KEY AUTOINCREMENT, type INTEGER, ordering INTEGER, parent_id INTEGER);
CREATE TABLE view_items (view_id INTEGER, item_id INTEGER, ordering INTEGER);
"""

@pytest.fixture
def sequoia_db(tmp_path: Path):
    """Fixture providing a mock Launchpad SQLite DB with Sequoia schema and sample data."""
    db_file = tmp_path / "launchpad_sequoia.db"
    conn = sqlite3.connect(str(db_file))
    conn.executescript(SEQUOIA_SCHEMA_SQL)
    
    # Populate test data: Valid app + Ghost app (com.shuffle.app) + Orphan app
    conn.execute("INSERT INTO items (rowid, type) VALUES (1, 4), (2, 4), (3, 4);")
    conn.execute("INSERT INTO apps (item_id, title, bundleid) VALUES (1, 'Safari', 'com.apple.Safari');")
    conn.execute("INSERT INTO apps (item_id, title, bundleid) VALUES (2, 'Shuffle', 'com.shuffle.app');")
    conn.execute("INSERT INTO apps (item_id, title, bundleid) VALUES (3, 'OrphanApp', 'com.deleted.orphan');")
    conn.execute("INSERT INTO view_items (view_id, item_id, ordering) VALUES (1, 1, 0), (1, 2, 1), (1, 3, 2);")
    conn.commit()
    yield conn
    conn.close()
```

---

### 5.2 Test Coverage Specifications

| Test Case | Scenario | Expected Outcome |
| :--- | :--- | :--- |
| `test_dynamic_schema_inspection` | Inspect column schemas across Ventura, Sonoma, Sequoia fixtures. | Correctly detects presence/absence of columns without SQL syntax errors. |
| `test_purge_ghost_icon_shuffle` | Run targeted ghost purge for `com.shuffle.app`. | `com.shuffle.app` deleted from `apps`, `view_items`, `items`; `Safari` remains intact. |
| `test_purge_orphaned_records` | Pass set of valid bundle IDs (excluding `com.deleted.orphan`). | Orphan record purged across all tables; count returned is 1. |
| `test_system_applications_sip_boundary` | Call `ensure_app_writable_safe("/System/Applications/Safari.app")`. | Returns `False` without attempting `chmod` or `chown`. |
| `test_transaction_rollback_on_error` | Simulate database error during cascade delete operation. | Transaction rolls back, zero partial modifications committed. |

---

## 6. Implementation Roadmap for Phase 3 Plan (`03-PLAN.md`)

Based on this research, Phase 3 implementation will proceed in three structured waves:

1. **Task 3.1: Core SQLite Repair Engine (`core/launchpad_db.py`)**:
   - Implement `resolve_launchpad_db_path()`.
   - Implement dynamic schema detection using `PRAGMA table_info()`.
   - Implement `purge_ghost_icon(bundle_id)` and `purge_orphaned_records(valid_bundle_ids)`.
2. **Task 3.2: Security & SIP Enforcement (`core/mac_utils.py` & `/gsd-secure-phase`)**:
   - Integrate `is_system_protected_path()` pre-flight checks.
   - Implement `backup_app_icon()` and 1-click restore mechanism.
   - Harden permission escalation logic to be non-interactive.
3. **Task 3.3: Integration & Testing (`tests/test_launchpad_db.py`)**:
   - Build pytest fixtures for Ventura, Sonoma, and Sequoia schemas.
   - Validate ghost purge, orphan cleanup, SIP protection, and backup/restore.
   - Verify single-pulse Dock cache invalidation (`killall Dock Finder`).
