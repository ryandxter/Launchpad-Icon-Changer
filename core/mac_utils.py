"""
App scanner, Launchpad SQLite maintenance, and cache management for macOS Launchpad Icon Injector & Studio.
"""

import os
import sqlite3
import subprocess
from typing import List, Dict, Any, Tuple
from core.bridge import run_command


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
    and returns a sorted list of discovered app dictionaries.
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
                        apps.append({
                            "name": app_name,
                            "path": app_path,
                            "isRunning": is_running,
                        })
            except Exception:
                pass

    apps.sort(key=lambda x: x["name"].lower())
    return apps


def ensure_app_writable(app_path: str) -> bool:
    """
    Verifies read/write permissions on application bundle.
    Attempts chmod u+w if not writable.
    """
    if not os.access(app_path, os.W_OK):
        try:
            run_command(["chmod", "-R", "u+w", app_path])
        except Exception:
            pass
    return os.access(app_path, os.W_OK)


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


def clean_launchpad_ghost_icons(bundle_id: str = "com.shuffle.app") -> Tuple[bool, int]:
    """
    Removes ghost icon entries from Launchpad SQLite database using parameterized queries.
    """
    db_path = get_launchpad_db_path()
    if not db_path or not os.path.exists(db_path):
        return False, 0

    try:
        conn = sqlite3.connect(db_path)
        cursor = conn.cursor()
        cursor.execute("DELETE FROM apps WHERE bundleid = ?", (bundle_id,))
        deleted_count = cursor.rowcount
        conn.commit()
        conn.close()
        return True, deleted_count
    except Exception as e:
        print(f"Error cleaning Launchpad DB: {e}")
        return False, 0
