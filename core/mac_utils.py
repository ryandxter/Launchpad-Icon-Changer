"""
App scanner, Launchpad SQLite maintenance, and cache management for macOS Launchpad Icon Injector & Studio.
"""

import os
import plistlib
import sqlite3
import subprocess
from typing import List, Dict, Any, Tuple
from core.bridge import run_command

SYSTEM_PROTECTED_PREFIXES = (
    "/System/Applications",
    "/System/Library",
    "/System/Volumes/Data/System",
)


def is_system_protected_path(app_path: str) -> bool:
    """
    Returns True if app_path starts with /System/Applications, /System/Library,
    or /System/Volumes/Data/System.
    """
    if not app_path:
        return False
    norm_path = os.path.abspath(app_path)
    return norm_path.startswith(SYSTEM_PROTECTED_PREFIXES)


def ensure_app_writable(app_path: str) -> bool:
    """
    Verifies read/write permissions on application bundle.
    Returns False immediately if is_system_protected_path(app_path) is True.
    Performs os.access(app_path, os.W_OK) and safe chmod u+w only for user-owned paths.
    """
    if is_system_protected_path(app_path):
        return False
    if not os.access(app_path, os.W_OK):
        try:
            run_command(["chmod", "-R", "u+w", app_path])
        except Exception:
            pass
    return os.access(app_path, os.W_OK)


def get_running_process_paths() -> List[str]:
    """
    Returns a list of binary paths for currently running processes.
    """
    res = run_command(["ps", "-eo", "comm"])
    if res.success:
        return [line.strip() for line in res.stdout.splitlines() if line.strip()]
    return []


def scan_all_apps() -> List[Dict[str, Any]]:
    """
    Scans application directories, filters out system helpers/daemons,
    and returns a sorted list of discovered app dictionaries with full metadata.
    """
    search_dirs = [
        "/Applications",
        "/System/Applications",
        "/System/Applications/Utilities",
        os.path.expanduser("~/Applications"),
    ]
    running_paths = set(get_running_process_paths())
    apps = []
    seen_paths = set()

    for d in search_dirs:
        if os.path.exists(d):
            try:
                for item in os.listdir(d):
                    if item.endswith(".app"):
                        app_path = os.path.join(d, item)
                        if app_path in seen_paths:
                            continue
                        seen_paths.add(app_path)
                        app_name = item[:-4]

                        # Filter out helper / daemon / background apps
                        skip_keywords = ["Helper", "Daemon", "Agent", "URL Handler"]
                        if any(kw in app_name for kw in skip_keywords):
                            continue

                        is_running = any(p.startswith(app_path) for p in running_paths)
                        has_custom_icon = os.path.exists(os.path.join(app_path, "Icon\r"))

                        bundle_id = ""
                        category = "Application"
                        plist_path = os.path.join(app_path, "Contents", "Info.plist")
                        if os.path.exists(plist_path):
                            try:
                                with open(plist_path, "rb") as fp:
                                    pl = plistlib.load(fp)
                                    bundle_id = str(pl.get("CFBundleIdentifier", "") or "")
                                    cat_type = str(pl.get("LSApplicationCategoryType", "") or "")
                                    if cat_type:
                                        category = cat_type.split(".")[-1].replace("-", " ").title()
                            except Exception:
                                pass

                        apps.append({
                            "name": app_name,
                            "path": app_path,
                            "bundle_id": bundle_id or app_name,
                            "bundleId": bundle_id or app_name,
                            "has_custom_icon": has_custom_icon,
                            "hasCustomIcon": has_custom_icon,
                            "is_running": is_running,
                            "isRunning": is_running,
                            "category": category,
                        })
            except Exception:
                pass

    apps.sort(key=lambda x: x["name"].lower())
    return apps


def refresh_mac_cache() -> bool:
    """
    Purges Dock & Launchpad icon caches and restarts Dock and Finder.
    """
    home = os.path.expanduser("~")
    cache1 = os.path.join(home, "Library/Caches/com.apple.iconservices.store")
    cache2 = os.path.join(home, "Library/Caches/com.apple.dock.iconcache")

    run_command(["rm", "-rf", cache1, cache2])
    run_command(["defaults", "write", "com.apple.dock", "ResetLaunchPad", "-bool", "true"])
    run_command(["killall", "Dock", "Finder"])
    return True


def get_launchpad_db_path() -> str:
    """
    Resolves path to Launchpad SQLite database via getconf DARWIN_USER_DIR.
    """
    res = run_command(["getconf", "DARWIN_USER_DIR"])
    if res.success:
        user_dir = res.stdout.strip()
        db_path = os.path.join(user_dir, "com.apple.dock.launchpad/db/db")
        if os.path.exists(db_path):
            return db_path
    return ""


def _get_table_columns(cursor: sqlite3.Cursor, table_name: str) -> set:
    """
    Runs PRAGMA table_info(<table_name>) and returns column name set.
    """
    try:
        cursor.execute(f'PRAGMA table_info("{table_name}")')
        return {row[1] for row in cursor.fetchall()}
    except Exception:
        return set()


def _get_launchpad_db_connection(db_path: str) -> sqlite3.Connection:
    """
    Connects to SQLite database with timeout=5.0 and sets PRAGMA busy_timeout = 5000;.
    """
    conn = sqlite3.connect(db_path, timeout=5.0)
    conn.execute("PRAGMA busy_timeout = 5000;")
    return conn


def clean_launchpad_ghost_icons(bundle_id: str = "com.shuffle.app") -> Tuple[bool, int]:
    """
    Removes ghost icon entries from Launchpad SQLite database using parameterized queries,
    inspecting table columns and wrapping operations in a transaction.
    Deletes from apps, items, view_items, and cleans empty folder groups.
    """
    db_path = get_launchpad_db_path()
    if not db_path or not os.path.exists(db_path):
        return False, 0

    conn = None
    try:
        conn = _get_launchpad_db_connection(db_path)
        cursor = conn.cursor()

        cursor.execute("SELECT name FROM sqlite_master WHERE type='table'")
        existing_tables = {row[0] for row in cursor.fetchall()}

        if "apps" not in existing_tables:
            conn.close()
            return False, 0

        apps_cols = _get_table_columns(cursor, "apps")
        bundle_col = "bundleid" if "bundleid" in apps_cols else ("bundle_id" if "bundle_id" in apps_cols else None)
        item_id_col = "item_id" if "item_id" in apps_cols else "rowid"

        if not bundle_col:
            conn.close()
            return False, 0

        cursor.execute("BEGIN IMMEDIATE")

        # Find item_ids for this bundle_id
        cursor.execute(f"SELECT {item_id_col} FROM apps WHERE {bundle_col} = ?", (bundle_id,))
        item_ids = [row[0] for row in cursor.fetchall() if row[0] is not None]

        # Delete from apps
        cursor.execute(f"DELETE FROM apps WHERE {bundle_col} = ?", (bundle_id,))
        deleted_count = cursor.rowcount

        # Delete from items if table exists and item_ids found
        if item_ids and "items" in existing_tables:
            items_cols = _get_table_columns(cursor, "items")
            id_col = "item_id" if "item_id" in items_cols else "rowid"
            placeholders = ",".join("?" for _ in item_ids)
            cursor.execute(f"DELETE FROM items WHERE {id_col} IN ({placeholders})", item_ids)

        # Delete from view_items if table exists and item_ids found
        if item_ids and "view_items" in existing_tables:
            view_cols = _get_table_columns(cursor, "view_items")
            id_col = "item_id" if "item_id" in view_cols else "rowid"
            placeholders = ",".join("?" for _ in item_ids)
            cursor.execute(f"DELETE FROM view_items WHERE {id_col} IN ({placeholders})", item_ids)

        # Clean empty folder groups
        if "items" in existing_tables:
            cursor.execute(
                "DELETE FROM items WHERE type = 2 AND rowid NOT IN "
                "(SELECT DISTINCT parent_id FROM items WHERE parent_id IS NOT NULL)"
            )

        conn.commit()
        conn.close()
        return True, deleted_count
    except Exception as e:
        print(f"Error cleaning Launchpad DB: {e}")
        if conn:
            try:
                conn.rollback()
                conn.close()
            except Exception:
                pass
        return False, 0


def clean_orphaned_launchpad_records() -> Tuple[bool, int]:
    """
    Queries apps table in Launchpad DB, checks filesystem existence of app bundles,
    and deletes orphaned entries across apps, items, view_items, and empty folder groups.
    """
    db_path = get_launchpad_db_path()
    if not db_path or not os.path.exists(db_path):
        return False, 0

    conn = None
    try:
        conn = _get_launchpad_db_connection(db_path)
        cursor = conn.cursor()

        cursor.execute("SELECT name FROM sqlite_master WHERE type='table'")
        existing_tables = {row[0] for row in cursor.fetchall()}

        if "apps" not in existing_tables:
            conn.close()
            return False, 0

        apps_cols = _get_table_columns(cursor, "apps")
        item_id_col = "item_id" if "item_id" in apps_cols else "rowid"

        orphaned_item_ids = []

        if "path" in apps_cols:
            cursor.execute(f"SELECT {item_id_col}, path FROM apps")
            for item_id, path in cursor.fetchall():
                if path and not os.path.exists(path):
                    orphaned_item_ids.append(item_id)
        elif "title" in apps_cols:
            cursor.execute(f"SELECT {item_id_col}, title FROM apps")
            for item_id, title in cursor.fetchall():
                if title:
                    possible_paths = [
                        f"/Applications/{title}.app",
                        f"/System/Applications/{title}.app",
                        f"/System/Applications/Utilities/{title}.app",
                        os.path.expanduser(f"~/Applications/{title}.app"),
                    ]
                    if not any(os.path.exists(p) for p in possible_paths):
                        orphaned_item_ids.append(item_id)

        if not orphaned_item_ids:
            conn.close()
            return True, 0

        cursor.execute("BEGIN IMMEDIATE")
        placeholders = ",".join("?" for _ in orphaned_item_ids)

        cursor.execute(f"DELETE FROM apps WHERE {item_id_col} IN ({placeholders})", orphaned_item_ids)
        deleted_count = cursor.rowcount

        if "items" in existing_tables:
            items_cols = _get_table_columns(cursor, "items")
            id_col = "item_id" if "item_id" in items_cols else "rowid"
            cursor.execute(f"DELETE FROM items WHERE {id_col} IN ({placeholders})", orphaned_item_ids)

        if "view_items" in existing_tables:
            view_cols = _get_table_columns(cursor, "view_items")
            id_col = "item_id" if "item_id" in view_cols else "rowid"
            cursor.execute(f"DELETE FROM view_items WHERE {id_col} IN ({placeholders})", orphaned_item_ids)

        if "items" in existing_tables:
            cursor.execute(
                "DELETE FROM items WHERE type = 2 AND rowid NOT IN "
                "(SELECT DISTINCT parent_id FROM items WHERE parent_id IS NOT NULL)"
            )

        conn.commit()
        conn.close()
        return True, deleted_count
    except Exception as e:
        print(f"Error cleaning orphaned Launchpad records: {e}")
        if conn:
            try:
                conn.rollback()
                conn.close()
            except Exception:
                pass
        return False, 0
