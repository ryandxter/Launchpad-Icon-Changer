"""
Unit tests for core/mac_utils.py: app scanner, Launchpad SQLite DB maintenance, and cache management.
"""

import os
import sqlite3
import pytest
from core.bridge import CommandResult
from core.mac_utils import (
    get_running_process_paths,
    scan_all_apps,
    ensure_app_writable,
    refresh_mac_cache,
    get_launchpad_db_path,
    clean_launchpad_ghost_icons,
)


def test_get_running_process_paths(monkeypatch):
    """Tests get_running_process_paths extracting process binary paths."""
    monkeypatch.setattr(
        "core.mac_utils.run_command",
        lambda cmd: CommandResult(
            success=True,
            stdout="/Applications/Safari.app/Contents/MacOS/Safari\n/usr/bin/login\n",
            stderr="",
            returncode=0,
        ),
    )
    paths = get_running_process_paths()
    assert len(paths) == 2
    assert "/Applications/Safari.app/Contents/MacOS/Safari" in paths


def test_get_running_process_paths_failure(monkeypatch):
    """Tests get_running_process_paths returning empty list on command failure."""
    monkeypatch.setattr(
        "core.mac_utils.run_command",
        lambda cmd: CommandResult(success=False, stdout="", stderr="error", returncode=1),
    )
    paths = get_running_process_paths()
    assert paths == []


def test_scan_all_apps(monkeypatch):
    """Tests scan_all_apps discovering .app bundles, filtering daemons/helpers, and checking running state."""
    def fake_exists(path):
        if path == "/Applications":
            return True
        if path.startswith("/Applications/"):
            return True
        return False

    def fake_listdir(path):
        if path == "/Applications":
            return ["ValidApp.app", "TestHelper.app", "DaemonService.app", "NormalApp.app"]
        return []

    monkeypatch.setattr(os.path, "exists", fake_exists)
    monkeypatch.setattr(os, "listdir", fake_listdir)
    monkeypatch.setattr(
        "core.mac_utils.get_running_process_paths",
        lambda: ["/Applications/ValidApp.app/Contents/MacOS/ValidApp"],
    )

    apps = scan_all_apps()
    names = [a["name"] for a in apps]

    assert "ValidApp" in names
    assert "NormalApp" in names
    assert "TestHelper" not in names
    assert "DaemonService" not in names

    valid_app = next(a for a in apps if a["name"] == "ValidApp")
    normal_app = next(a for a in apps if a["name"] == "NormalApp")

    assert valid_app["isRunning"] is True
    assert normal_app["isRunning"] is False


def test_ensure_app_writable(temp_app_bundle):
    """Tests ensure_app_writable checking and returning write status."""
    res = ensure_app_writable(temp_app_bundle)
    assert res is True


def test_refresh_mac_cache(mock_swift_bridge):
    """Tests refresh_mac_cache purging icon caches and restarting Dock/Finder."""
    res = refresh_mac_cache()
    assert res is True


def test_get_launchpad_db_path_success(monkeypatch, tmp_path):
    """Tests get_launchpad_db_path resolving valid Launchpad SQLite DB path."""
    db_file = tmp_path / "com.apple.dock.launchpad" / "db" / "db"
    db_file.parent.mkdir(parents=True)
    db_file.write_text("fake_db")

    monkeypatch.setattr(
        "core.mac_utils.run_command",
        lambda cmd: CommandResult(
            success=True, stdout=str(tmp_path) + "\n", stderr="", returncode=0
        ),
    )
    db_path = get_launchpad_db_path()
    assert db_path == str(db_file)


def test_get_launchpad_db_path_not_found(monkeypatch):
    """Tests get_launchpad_db_path returning empty string when DB does not exist."""
    monkeypatch.setattr(
        "core.mac_utils.run_command",
        lambda cmd: CommandResult(success=False, stdout="", stderr="error", returncode=1),
    )
    db_path = get_launchpad_db_path()
    assert db_path == ""


def test_clean_launchpad_ghost_icons(mock_launchpad_db):
    """Tests clean_launchpad_ghost_icons deleting specified bundle ID entries from Launchpad DB."""
    success, deleted_count = clean_launchpad_ghost_icons("com.shuffle.app")
    assert success is True
    assert deleted_count == 1

    # Verify database state after deletion
    conn = sqlite3.connect(mock_launchpad_db)
    cursor = conn.cursor()
    cursor.execute("SELECT bundleid FROM apps WHERE bundleid = 'com.shuffle.app'")
    rows = cursor.fetchall()
    cursor.execute("SELECT bundleid FROM apps")
    all_rows = cursor.fetchall()
    conn.close()

    assert len(rows) == 0
    assert len(all_rows) == 1
    assert all_rows[0][0] == "com.other.app"


def test_clean_launchpad_ghost_icons_no_db(monkeypatch):
    """Tests clean_launchpad_ghost_icons returning (False, 0) when Launchpad DB path is missing."""
    monkeypatch.setattr("core.mac_utils.get_launchpad_db_path", lambda: "")
    success, count = clean_launchpad_ghost_icons("com.shuffle.app")
    assert success is False
    assert count == 0


def test_is_system_protected_path():
    """Tests is_system_protected_path correctly identifying protected system paths."""
    from core.mac_utils import is_system_protected_path
    assert is_system_protected_path("/System/Applications/Calculator.app") is True
    assert is_system_protected_path("/System/Library/CoreServices/Finder.app") is True
    assert is_system_protected_path("/System/Volumes/Data/System/Applications/Safari.app") is True
    assert is_system_protected_path("/Applications/CustomApp.app") is False
    assert is_system_protected_path("/Users/test/Applications/UserApp.app") is False
    assert is_system_protected_path("") is False


def test_ensure_app_writable_system_path():
    """Tests ensure_app_writable returning False immediately for system-protected paths."""
    from core.mac_utils import ensure_app_writable
    assert ensure_app_writable("/System/Applications/Calculator.app") is False


def test_clean_orphaned_launchpad_records(mock_launchpad_db):
    """Tests clean_orphaned_launchpad_records removing non-existent apps."""
    from core.mac_utils import clean_orphaned_launchpad_records
    conn = sqlite3.connect(mock_launchpad_db)
    cursor = conn.cursor()
    cursor.execute("INSERT INTO apps (item_id, title, bundleid) VALUES (99, 'NonExistentApp9999', 'com.ghost.app')")
    conn.commit()
    conn.close()

    success, deleted_count = clean_orphaned_launchpad_records()
    assert success is True
    assert deleted_count >= 1

    conn = sqlite3.connect(mock_launchpad_db)
    cursor = conn.cursor()
    cursor.execute("SELECT bundleid FROM apps WHERE bundleid = 'com.ghost.app'")
    rows = cursor.fetchall()
    conn.close()
    assert len(rows) == 0

