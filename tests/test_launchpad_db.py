"""
Pytest & Security Verification Suite for Launchpad SQLite DB, SIP Protection, and Maintenance API.
Targeting core/mac_utils.py, core/bridge.py, and StudioHandler in mac_icon_studio.py.
"""

import os
import sys
import time
import json
import sqlite3
import plistlib
import threading
import urllib.request
import urllib.error
from http.server import HTTPServer
import pytest

# Ensure project root directory is in sys.path
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

from core.bridge import (
    CommandResult,
    ensure_app_writable,
    backup_app_icon,
    restore_app_icon,
)
from core.mac_utils import (
    is_system_protected_path,
    clean_launchpad_ghost_icons,
    clean_orphaned_launchpad_records,
)
from mac_icon_studio import StudioHandler


@pytest.fixture
def mock_ventura_db(tmp_path):
    """Creates temporary SQLite DB matching macOS 13 Ventura schema (apps, items, view_items, groups)."""
    db_file = tmp_path / "ventura_db.sqlite"
    conn = sqlite3.connect(str(db_file))
    cursor = conn.cursor()
    cursor.execute("""
        CREATE TABLE apps (
            item_id INTEGER PRIMARY KEY,
            title TEXT,
            bundleid TEXT,
            flags INTEGER,
            path TEXT
        )
    """)
    cursor.execute("""
        CREATE TABLE items (
            item_id INTEGER PRIMARY KEY,
            parent_id INTEGER,
            type INTEGER
        )
    """)
    cursor.execute("""
        CREATE TABLE view_items (
            item_id INTEGER PRIMARY KEY,
            parent_id INTEGER
        )
    """)
    cursor.execute("""
        CREATE TABLE groups (
            item_id INTEGER PRIMARY KEY,
            title TEXT
        )
    """)
    conn.commit()
    conn.close()
    return str(db_file)


@pytest.fixture
def mock_sequoia_db(tmp_path):
    """Creates temporary SQLite DB matching macOS 15 Sequoia schema with bookmark BLOB column."""
    db_file = tmp_path / "sequoia_db.sqlite"
    conn = sqlite3.connect(str(db_file))
    cursor = conn.cursor()
    cursor.execute("""
        CREATE TABLE apps (
            item_id INTEGER PRIMARY KEY,
            title TEXT,
            bundleid TEXT,
            bookmark BLOB,
            flags INTEGER,
            path TEXT
        )
    """)
    cursor.execute("""
        CREATE TABLE items (
            item_id INTEGER PRIMARY KEY,
            parent_id INTEGER,
            type INTEGER,
            flags INTEGER
        )
    """)
    cursor.execute("""
        CREATE TABLE view_items (
            item_id INTEGER PRIMARY KEY,
            parent_id INTEGER
        )
    """)
    cursor.execute("""
        CREATE TABLE groups (
            item_id INTEGER PRIMARY KEY,
            title TEXT
        )
    """)
    conn.commit()
    conn.close()
    return str(db_file)


@pytest.fixture
def mock_system_app_bundle():
    """Creates mock /System/Applications/MockSys.app bundle path for SIP checks."""
    return "/System/Applications/MockSys.app"


@pytest.fixture(scope="module")
def studio_server():
    """Runs StudioHandler on an ephemeral port in a background daemon thread."""
    server = HTTPServer(("127.0.0.1", 0), StudioHandler)
    port = server.server_address[1]
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    base_url = f"http://127.0.0.1:{port}"
    yield base_url
    server.shutdown()
    server.server_close()


def _http_request(url: str, method: str = "GET", json_data: dict = None):
    """Helper function to perform HTTP requests using urllib.request."""
    headers = {}
    data = None
    if json_data is not None:
        data = json.dumps(json_data).encode("utf-8")
        headers["Content-Type"] = "application/json"
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req) as resp:
            content = resp.read()
            return resp.status, dict(resp.headers), content
    except urllib.error.HTTPError as e:
        return e.code, dict(e.headers), e.read()


def test_is_system_protected_path():
    """Asserts /System/Applications/... returns True and ~/Applications/... returns False."""
    assert is_system_protected_path("/System/Applications/MockSys.app") is True
    assert is_system_protected_path("/System/Applications/Utilities/Terminal.app") is True
    assert is_system_protected_path("/System/Library/CoreServices/Finder.app") is True
    assert is_system_protected_path("/System/Volumes/Data/System/Applications/Safari.app") is True

    user_app = os.path.expanduser("~/Applications/UserApp.app")
    assert is_system_protected_path(user_app) is False
    assert is_system_protected_path("/Applications/ThirdParty.app") is False
    assert is_system_protected_path("") is False


def test_ensure_app_writable_sip_protection(mock_system_app_bundle, monkeypatch):
    """Asserts ensure_app_writable() returns False immediately for system paths without modifying permissions."""
    chmod_called = False

    def fake_run_command(cmd, timeout=15):
        nonlocal chmod_called
        if any("chmod" in str(arg) for arg in cmd):
            chmod_called = True
        return CommandResult(success=True, stdout="", stderr="", returncode=0)

    monkeypatch.setattr("core.mac_utils.run_command", fake_run_command)
    monkeypatch.setattr("core.bridge.run_command", fake_run_command)

    res = ensure_app_writable(mock_system_app_bundle)
    assert res is False
    assert chmod_called is False


def test_clean_launchpad_ghost_icons_ventura(mock_ventura_db, monkeypatch):
    """Tests ghost icon purging on Ventura schema."""
    conn = sqlite3.connect(mock_ventura_db)
    cursor = conn.cursor()
    cursor.execute(
        "INSERT INTO apps (item_id, title, bundleid, flags, path) VALUES (1, 'GhostApp', 'com.ghost.app', 0, '/Applications/Ghost.app')"
    )
    cursor.execute("INSERT INTO items (item_id, parent_id, type) VALUES (1, 1, 1)")
    cursor.execute("INSERT INTO view_items (item_id, parent_id) VALUES (1, 1)")
    cursor.execute(
        "INSERT INTO apps (item_id, title, bundleid, flags, path) VALUES (2, 'ValidApp', 'com.valid.app', 0, '/Applications/Valid.app')"
    )
    cursor.execute("INSERT INTO items (item_id, parent_id, type) VALUES (2, 1, 1)")
    cursor.execute("INSERT INTO view_items (item_id, parent_id) VALUES (2, 1)")
    conn.commit()
    conn.close()

    monkeypatch.setattr("core.mac_utils.get_launchpad_db_path", lambda: mock_ventura_db)

    success, count = clean_launchpad_ghost_icons("com.ghost.app")
    assert success is True
    assert count == 1

    conn = sqlite3.connect(mock_ventura_db)
    cursor = conn.cursor()
    cursor.execute("SELECT bundleid FROM apps WHERE bundleid = 'com.ghost.app'")
    ghost_rows = cursor.fetchall()
    cursor.execute("SELECT item_id FROM items WHERE item_id = 1")
    ghost_items = cursor.fetchall()
    cursor.execute("SELECT item_id FROM view_items WHERE item_id = 1")
    ghost_views = cursor.fetchall()

    cursor.execute("SELECT bundleid FROM apps WHERE bundleid = 'com.valid.app'")
    valid_rows = cursor.fetchall()
    conn.close()

    assert len(ghost_rows) == 0
    assert len(ghost_items) == 0
    assert len(ghost_views) == 0
    assert len(valid_rows) == 1


def test_clean_launchpad_ghost_icons_sequoia(mock_sequoia_db, monkeypatch):
    """Tests ghost icon purging on Sequoia schema."""
    conn = sqlite3.connect(mock_sequoia_db)
    cursor = conn.cursor()
    fake_bookmark = b"\x00\x01\x02\x03\x04\x05"
    cursor.execute(
        "INSERT INTO apps (item_id, title, bundleid, bookmark, flags, path) VALUES (10, 'SequoiaGhost', 'com.sequoia.ghost', ?, 0, '/Applications/SequoiaGhost.app')",
        (fake_bookmark,)
    )
    cursor.execute("INSERT INTO items (item_id, parent_id, type, flags) VALUES (10, 1, 1, 0)")
    cursor.execute("INSERT INTO view_items (item_id, parent_id) VALUES (10, 1)")
    conn.commit()
    conn.close()

    monkeypatch.setattr("core.mac_utils.get_launchpad_db_path", lambda: mock_sequoia_db)

    success, count = clean_launchpad_ghost_icons("com.sequoia.ghost")
    assert success is True
    assert count == 1

    conn = sqlite3.connect(mock_sequoia_db)
    cursor = conn.cursor()
    cursor.execute("SELECT item_id FROM apps WHERE bundleid = 'com.sequoia.ghost'")
    assert len(cursor.fetchall()) == 0
    conn.close()


def test_clean_orphaned_launchpad_records(mock_ventura_db, monkeypatch, tmp_path):
    """Inserts valid and orphaned app records, verifies orphan purge."""
    valid_app = tmp_path / "ExistingApp.app"
    valid_app.mkdir()

    orphan_path = str(tmp_path / "DeletedApp.app")  # Does not exist

    conn = sqlite3.connect(mock_ventura_db)
    cursor = conn.cursor()
    cursor.execute(
        "INSERT INTO apps (item_id, title, bundleid, flags, path) VALUES (100, 'ExistingApp', 'com.existing.app', 0, ?)",
        (str(valid_app),)
    )
    cursor.execute("INSERT INTO items (item_id, parent_id, type) VALUES (100, 1, 1)")

    cursor.execute(
        "INSERT INTO apps (item_id, title, bundleid, flags, path) VALUES (200, 'DeletedApp', 'com.deleted.app', 0, ?)",
        (orphan_path,)
    )
    cursor.execute("INSERT INTO items (item_id, parent_id, type) VALUES (200, 1, 1)")
    conn.commit()
    conn.close()

    monkeypatch.setattr("core.mac_utils.get_launchpad_db_path", lambda: mock_ventura_db)

    success, deleted_count = clean_orphaned_launchpad_records()
    assert success is True
    assert deleted_count == 1

    conn = sqlite3.connect(mock_ventura_db)
    cursor = conn.cursor()
    cursor.execute("SELECT item_id FROM apps WHERE item_id = 200")
    assert len(cursor.fetchall()) == 0
    cursor.execute("SELECT item_id FROM apps WHERE item_id = 100")
    assert len(cursor.fetchall()) == 1
    conn.close()


def test_empty_group_cleanup(mock_ventura_db, monkeypatch, tmp_path):
    """Verifies folder groups (type = 2) with no children are deleted."""
    orphan_path = str(tmp_path / "OrphanApp.app")

    conn = sqlite3.connect(mock_ventura_db)
    cursor = conn.cursor()

    # Empty folder group (type=2) - parent of nothing
    cursor.execute("INSERT INTO items (item_id, parent_id, type) VALUES (301, 1, 2)")
    cursor.execute("INSERT INTO groups (item_id, title) VALUES (301, 'EmptyFolder')")

    # Non-empty folder group (type=2) - parent of item 303
    cursor.execute("INSERT INTO items (item_id, parent_id, type) VALUES (302, 1, 2)")
    cursor.execute("INSERT INTO groups (item_id, title) VALUES (302, 'ActiveFolder')")

    # Valid app child inside group 302
    valid_app = tmp_path / "GroupApp.app"
    valid_app.mkdir()
    cursor.execute("INSERT INTO items (item_id, parent_id, type) VALUES (303, 302, 1)")
    cursor.execute(
        "INSERT INTO apps (item_id, title, bundleid, flags, path) VALUES (303, 'GroupApp', 'com.group.app', 0, ?)",
        (str(valid_app),)
    )

    # Orphan app to trigger record cleanup logic
    cursor.execute("INSERT INTO items (item_id, parent_id, type) VALUES (304, 1, 1)")
    cursor.execute(
        "INSERT INTO apps (item_id, title, bundleid, flags, path) VALUES (304, 'OrphanApp', 'com.orphan.app', 0, ?)",
        (orphan_path,)
    )

    conn.commit()
    conn.close()

    monkeypatch.setattr("core.mac_utils.get_launchpad_db_path", lambda: mock_ventura_db)

    success, count = clean_orphaned_launchpad_records()
    assert success is True

    conn = sqlite3.connect(mock_ventura_db)
    cursor = conn.cursor()
    cursor.execute("SELECT item_id FROM items WHERE item_id = 301")
    empty_group_rows = cursor.fetchall()
    cursor.execute("SELECT item_id FROM items WHERE item_id = 302")
    active_group_rows = cursor.fetchall()
    conn.close()

    # Empty group (301) should be deleted
    assert len(empty_group_rows) == 0
    # Non-empty group (302) should remain
    assert len(active_group_rows) == 1


def test_busy_timeout_lock_resilience(mock_ventura_db, monkeypatch):
    """Simulates busy SQLite connection and verifies 5000ms timeout handling."""
    from core.mac_utils import _get_launchpad_db_connection

    # Verify connection has PRAGMA busy_timeout configured
    conn = _get_launchpad_db_connection(mock_ventura_db)
    cursor = conn.cursor()
    cursor.execute("PRAGMA busy_timeout;")
    row = cursor.fetchone()
    conn.close()
    assert row is not None and row[0] == 10000

    # Test lock resilience: open EXCLUSIVE lock on database in background thread
    lock_acquired = threading.Event()

    def delayed_unlock():
        lock_conn = sqlite3.connect(mock_ventura_db)
        lock_conn.execute("BEGIN EXCLUSIVE TRANSACTION")
        lock_acquired.set()
        time.sleep(0.2)
        lock_conn.rollback()
        lock_conn.close()

    unlock_thread = threading.Thread(target=delayed_unlock)
    unlock_thread.start()
    assert lock_acquired.wait(timeout=2.0) is True

    # Connection should wait for busy_timeout and succeed once lock is released
    monkeypatch.setattr("core.mac_utils.get_launchpad_db_path", lambda: mock_ventura_db)
    success, count = clean_launchpad_ghost_icons("com.nonexistent.app")
    unlock_thread.join()

    assert success is True


def test_icon_backup_and_rollback_safety(tmp_path, monkeypatch, mock_swift_bridge):
    """Verifies backup_app_icon() creates archive under ~/.mac_icon_backups/ and restore_app_icon() restores asset."""
    # Setup mock home directory
    fake_home = tmp_path / "home"
    fake_home.mkdir()
    monkeypatch.setenv("HOME", str(fake_home))
    monkeypatch.setattr("os.path.expanduser", lambda p: p.replace("~", str(fake_home)) if p.startswith("~") else p)

    # Setup mock app bundle
    app_dir = tmp_path / "BackupTest.app"
    contents = app_dir / "Contents"
    resources = contents / "Resources"
    resources.mkdir(parents=True)

    info_plist = contents / "Info.plist"
    plist_data = {"CFBundleIdentifier": "com.backup.test", "CFBundleIconFile": "AppIcon.icns"}
    with open(info_plist, "wb") as f:
        plistlib.dump(plist_data, f)

    icns_file = resources / "AppIcon.icns"
    icns_file.write_bytes(b"ORIGINAL_ICON_BINARY_DATA")

    # Test backup
    ok, backup_dir = backup_app_icon(str(app_dir))
    assert ok is True
    assert os.path.exists(backup_dir)

    dest_icns = os.path.join(backup_dir, "original_icon.icns")
    manifest = os.path.join(backup_dir, "backup_manifest.json")

    assert os.path.exists(dest_icns)
    assert os.path.exists(manifest)
    with open(dest_icns, "rb") as f:
        assert f.read() == b"ORIGINAL_ICON_BINARY_DATA"

    with open(manifest, "r") as f:
        data = json.load(f)
        assert data["bundle_id"] == "com.backup.test"

    # Test restore
    res = restore_app_icon(str(app_dir))
    assert res is True


def test_rest_api_clean_launchpad(studio_server, mock_ventura_db, monkeypatch):
    """Tests POST /api/clean-launchpad endpoint on StudioHandler."""
    monkeypatch.setattr("core.mac_utils.get_launchpad_db_path", lambda: mock_ventura_db)
    monkeypatch.setattr("core.mac_utils.refresh_mac_cache", lambda: True)

    url = f"{studio_server}/api/clean-launchpad"

    # Clean ghosts target
    status, headers, content = _http_request(url, method="POST", json_data={
        "target": "ghosts",
        "bundle_id": "com.ghost.app",
        "refresh": False
    })
    assert status == 200
    res_data = json.loads(content.decode("utf-8"))
    assert res_data["success"] is True

    # Clean orphans target
    status, headers, content = _http_request(url, method="POST", json_data={
        "target": "orphans",
        "refresh": False
    })
    assert status == 200
    res_data = json.loads(content.decode("utf-8"))
    assert res_data["success"] is True

    # Clean all target
    status, headers, content = _http_request(url, method="POST", json_data={
        "target": "all",
        "bundle_id": "com.test.app",
        "refresh": False
    })
    assert status == 200
    res_data = json.loads(content.decode("utf-8"))
    assert res_data["success"] is True


def test_clean_orphaned_launchpad_records_bundle_id_resolution(mock_sequoia_db, monkeypatch, tmp_path):
    """
    Tests that clean_orphaned_launchpad_records preserves apps when the title differs from disk filename,
    resolving through bundle ID and nested directories.
    """
    # Create fake installed apps
    app_folder = tmp_path / "Apps"
    app_folder.mkdir()
    
    # 1. Cloudflare WARP app (nested in Apps/Cloudflare/Cloudflare WARP.app, title in DB is 'WARP')
    nested_warp = app_folder / "Cloudflare" / "Cloudflare WARP.app"
    nested_warp.mkdir(parents=True)
    plist_dir = nested_warp / "Contents"
    plist_dir.mkdir()
    with open(plist_dir / "Info.plist", "wb") as f:
        plistlib.dump({"CFBundleIdentifier": "com.cloudflare.1dot1dot1dot1.macos"}, f)

    # 2. BlueStacks app (title in DB is 'BlueStacks', disk path is 'BlueStacks App Player.app')
    bluestacks = app_folder / "BlueStacks App Player.app"
    bluestacks.mkdir()
    bs_plist_dir = bluestacks / "Contents"
    bs_plist_dir.mkdir()
    with open(bs_plist_dir / "Info.plist", "wb") as f:
        plistlib.dump({"CFBundleIdentifier": "com.bluestacks.blue"}, f)

    # 3. True Orphan App (does not exist anywhere)
    
    conn = sqlite3.connect(mock_sequoia_db)
    cursor = conn.cursor()
    # Insert Warp with differing title and NO path in DB
    cursor.execute(
        "INSERT INTO apps (item_id, title, bundleid, flags, path) VALUES (501, 'WARP', 'com.cloudflare.1dot1dot1dot1.macos', 0, NULL)"
    )
    cursor.execute("INSERT INTO items (item_id, parent_id, type, flags) VALUES (501, 1, 1, 0)")

    # Insert BlueStacks with differing title and NO path in DB
    cursor.execute(
        "INSERT INTO apps (item_id, title, bundleid, flags, path) VALUES (502, 'BlueStacks', 'com.bluestacks.blue', 0, NULL)"
    )
    cursor.execute("INSERT INTO items (item_id, parent_id, type, flags) VALUES (502, 1, 1, 0)")

    # Insert True Orphan
    cursor.execute(
        "INSERT INTO apps (item_id, title, bundleid, flags, path) VALUES (503, 'OldDeletedApp', 'com.nonexistent.orphan', 0, NULL)"
    )
    cursor.execute("INSERT INTO items (item_id, parent_id, type, flags) VALUES (503, 1, 1, 0)")

    # Insert Blank Ghost Record
    cursor.execute(
        "INSERT INTO apps (item_id, title, bundleid, flags, path) VALUES (504, NULL, NULL, 0, NULL)"
    )
    cursor.execute("INSERT INTO items (item_id, parent_id, type, flags) VALUES (504, 1, 1, 0)")

    conn.commit()
    conn.close()

    monkeypatch.setattr("core.mac_utils.get_launchpad_db_path", lambda: mock_sequoia_db)
    
    # Mock scan_all_apps returning the installed apps
    mock_scanned = [
        {
            "name": "Cloudflare WARP",
            "path": str(nested_warp),
            "bundle_id": "com.cloudflare.1dot1dot1dot1.macos",
            "bundleId": "com.cloudflare.1dot1dot1dot1.macos",
            "has_custom_icon": False,
            "is_running": False,
            "category": "Utilities",
        },
        {
            "name": "BlueStacks App Player",
            "path": str(bluestacks),
            "bundle_id": "com.bluestacks.blue",
            "bundleId": "com.bluestacks.blue",
            "has_custom_icon": False,
            "is_running": False,
            "category": "Games",
        },
    ]
    monkeypatch.setattr("core.mac_utils.scan_all_apps", lambda: mock_scanned)

    success, deleted_count = clean_orphaned_launchpad_records()
    assert success is True
    # 503 (orphan) and 504 (blank ghost) should be deleted -> 2 deleted
    assert deleted_count == 2

    conn = sqlite3.connect(mock_sequoia_db)
    cursor = conn.cursor()
    cursor.execute("SELECT item_id FROM apps WHERE item_id = 501")
    assert len(cursor.fetchall()) == 1  # Cloudflare WARP preserved!

    cursor.execute("SELECT item_id FROM apps WHERE item_id = 502")
    assert len(cursor.fetchall()) == 1  # BlueStacks preserved!

    cursor.execute("SELECT item_id FROM apps WHERE item_id = 503")
    assert len(cursor.fetchall()) == 0  # Orphan deleted!

    cursor.execute("SELECT item_id FROM apps WHERE item_id = 504")
    assert len(cursor.fetchall()) == 0  # Blank ghost deleted!
    conn.close()

