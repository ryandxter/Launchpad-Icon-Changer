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
    elevate_app_permissions,
    is_system_protected_path,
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


def test_find_apps_in_directory_depth(tmp_path):
    """Tests recursive find_apps_in_directory up to max depth without entering .app internals."""
    from core.mac_utils import find_apps_in_directory
    
    # Structure:
    # root/
    #   Level1.app/ (Depth 1)
    #     Contents/SubApp.app (inside .app, should NOT be traversed)
    #   FolderA/ (Depth 1)
    #     Level2.app/ (Depth 2)
    #     FolderB/ (Depth 2)
    #       Level3.app/ (Depth 3)
    #       FolderC/ (Depth 3)
    #         Level4.app/ (Depth 4 - exceeds max_depth=3)

    (tmp_path / "Level1.app").mkdir()
    (tmp_path / "Level1.app" / "Contents").mkdir()
    (tmp_path / "Level1.app" / "Contents" / "SubApp.app").mkdir()

    (tmp_path / "FolderA").mkdir()
    (tmp_path / "FolderA" / "Level2.app").mkdir()

    (tmp_path / "FolderA" / "FolderB").mkdir()
    (tmp_path / "FolderA" / "FolderB" / "Level3.app").mkdir()

    (tmp_path / "FolderA" / "FolderB" / "FolderC").mkdir()
    (tmp_path / "FolderA" / "FolderB" / "FolderC" / "Level4.app").mkdir()

    apps = find_apps_in_directory(str(tmp_path), max_depth=3)
    app_names = [os.path.basename(p) for p in apps]

    assert "Level1.app" in app_names
    assert "Level2.app" in app_names
    assert "Level3.app" in app_names
    assert "SubApp.app" not in app_names  # Inside Level1.app
    assert "Level4.app" not in app_names  # Depth 4 exceeds max_depth 3


def test_check_has_custom_icon(tmp_path, monkeypatch):
    """Tests check_has_custom_icon detection requiring valid non-zero-byte Icon\\r."""
    from core.mac_utils import check_has_custom_icon
    
    # 1. Non-existent app
    assert check_has_custom_icon(str(tmp_path / "NonExistent.app")) is False

    # 2. App with valid Icon\r file (> 0 bytes) -> True
    icon_app = tmp_path / "IconApp.app"
    icon_app.mkdir()
    (icon_app / "Icon\r").write_bytes(b"VALID_ICON_DATA")
    assert check_has_custom_icon(str(icon_app)) is True

    # 3. App with 0-byte Icon\r file (corrupted/stub) -> False
    corrupt_app = tmp_path / "CorruptApp.app"
    corrupt_app.mkdir()
    (corrupt_app / "Icon\r").write_bytes(b"")
    assert check_has_custom_icon(str(corrupt_app)) is False

    # 4. App with 0-byte data fork but valid com.apple.ResourceFork -> MUST return True
    rf_app = tmp_path / "ResourceForkApp.app"
    rf_app.mkdir()
    icon_rf = rf_app / "Icon\r"
    icon_rf.write_bytes(b"")  # 0 byte data fork
    assert os.path.getsize(str(icon_rf)) == 0

    monkeypatch.setattr(
        "core.mac_utils._get_darwin_xattr_size",
        lambda p, name: 524288 if "ResourceForkApp" in p and name == "com.apple.ResourceFork" else 0
    )
    assert check_has_custom_icon(str(rf_app)) is True

    # 5. App with backup directory only -> MUST return False (backup alone is not a custom icon on app)
    backup_app = tmp_path / "BackupApp.app"
    backup_app.mkdir()
    
    fake_home = tmp_path / "fakehome"
    fake_home.mkdir()
    monkeypatch.setenv("HOME", str(fake_home))
    monkeypatch.setattr("os.path.expanduser", lambda p: p.replace("~", str(fake_home)) if p.startswith("~") else p)

    backup_dir = fake_home / ".mac_icon_backups" / "com.test.backupapp"
    backup_dir.mkdir(parents=True)
    (backup_dir / "original_icon.icns").write_bytes(b"ICNS")

    assert check_has_custom_icon(str(backup_app), bundle_id="com.test.backupapp") is False
    assert check_has_custom_icon(str(backup_app), bundle_id="com.test.other") is False


def test_find_apps_via_mdfind(monkeypatch, tmp_path):
    """Tests find_apps_via_mdfind parsing mdfind stdout."""
    from core.mac_utils import find_apps_via_mdfind
    
    real_app = tmp_path / "SpotlightApp.app"
    real_app.mkdir()
    
    monkeypatch.setattr(
        "core.mac_utils.run_command",
        lambda cmd, timeout=5: CommandResult(
            success=True,
            stdout=f"{str(real_app)}\n/nonexistent/Fake.app\n",
            stderr="",
            returncode=0,
        )
    )
    
    apps = find_apps_via_mdfind()
    assert str(real_app) in apps
    assert "/nonexistent/Fake.app" not in apps


def test_resolve_app_exists_on_disk(tmp_path, monkeypatch):
    """Tests resolve_app_exists_on_disk multi-tier resolution logic."""
    from core.mac_utils import resolve_app_exists_on_disk
    
    # Direct path exists
    app_path = tmp_path / "Direct.app"
    app_path.mkdir()
    assert resolve_app_exists_on_disk(str(app_path), None, None) is True
    
    # Scanned cache match
    cache = {
        "bundle_ids": {"com.cached.app"},
        "names": {"cached app"},
    }
    assert resolve_app_exists_on_disk(None, "com.cached.app", None, scanned_apps_cache=cache) is True
    assert resolve_app_exists_on_disk(None, None, "Cached App", scanned_apps_cache=cache) is True

    # Non-existent app fails safely
    assert resolve_app_exists_on_disk("/tmp/fake/NonExistent.app", "com.fake.id", "FakeTitle", scanned_apps_cache=cache) is False


def test_elevate_app_permissions_success(tmp_path, monkeypatch):
    """Tests elevate_app_permissions running osascript with administrator privileges."""
    app_dir = tmp_path / "RootApp.app"
    app_dir.mkdir()

    cmd_history = []
    def fake_run_command(cmd, timeout=60):
        cmd_history.append(cmd)
        return CommandResult(success=True, stdout="", stderr="", returncode=0)

    monkeypatch.setattr("core.mac_utils.run_command", fake_run_command)
    monkeypatch.setattr(os, "access", lambda p, mode: True)

    ok = elevate_app_permissions(str(app_dir))
    assert ok is True
    assert len(cmd_history) == 1
    assert cmd_history[0][0] == "osascript"
    assert "with administrator privileges" in cmd_history[0][2]
    assert "Launchpad Icon Studio requires administrator privileges" in cmd_history[0][2]
    assert "RootApp" in cmd_history[0][2]


def test_elevate_app_permissions_system_path():
    """Tests elevate_app_permissions rejecting SIP-protected paths without calling osascript."""
    ok = elevate_app_permissions("/System/Applications/Calculator.app")
    assert ok is False


def test_elevate_app_permissions_nonexistent():
    """Tests elevate_app_permissions returning False for non-existent path."""
    ok = elevate_app_permissions("/nonexistent/Path.app")
    assert ok is False


def test_elevate_app_permissions_failure(tmp_path, monkeypatch):
    """Tests elevate_app_permissions returning False when user cancels or osascript fails."""
    app_dir = tmp_path / "LockedApp.app"
    app_dir.mkdir()

    monkeypatch.setattr(
        "core.mac_utils.run_command",
        lambda cmd, timeout=60: CommandResult(success=False, stdout="", stderr="User cancelled", returncode=1)
    )
    monkeypatch.setattr(os, "access", lambda p, mode: False)

    ok = elevate_app_permissions(str(app_dir))
    assert ok is False


def test_elevate_app_permissions_symlink_safe_command(tmp_path, monkeypatch):
    """Tests elevate_app_permissions using -h -R flags to prevent symlink traversal outside bundle."""
    app_dir = tmp_path / "BlueStacks Air MIM.app"
    app_dir.mkdir()

    executed_cmds = []
    def fake_run(cmd, timeout=60):
        executed_cmds.append((cmd, timeout))
        return CommandResult(success=True, stdout="", stderr="", returncode=0)

    monkeypatch.setattr("core.mac_utils.run_command", fake_run)
    monkeypatch.setattr(os, "access", lambda p, mode: True)

    ok = elevate_app_permissions(str(app_dir))
    assert ok is True
    assert len(executed_cmds) == 1
    script = executed_cmds[0][0][2]
    assert "chmod -h -R a+rwX" in script
    assert "chown -h -R" in script


def test_elevate_batch_app_permissions_symlink_safe(tmp_path, monkeypatch):
    """Tests elevate_batch_app_permissions combining multiple paths with -h -R."""
    app1 = tmp_path / "AppOne.app"
    app2 = tmp_path / "AppTwo.app"
    app1.mkdir()
    app2.mkdir()

    access_state = {"writable": False}
    def fake_access(p, mode):
        return access_state["writable"]

    executed_cmds = []
    def fake_run(cmd, timeout=90):
        executed_cmds.append((cmd, timeout))
        access_state["writable"] = True
        return CommandResult(success=True, stdout="", stderr="", returncode=0)

    monkeypatch.setattr("core.mac_utils.run_command", fake_run)
    monkeypatch.setattr(os, "access", fake_access)

    from core.mac_utils import elevate_batch_app_permissions
    ok = elevate_batch_app_permissions([str(app1), str(app2)])
    assert ok is True
    assert len(executed_cmds) == 1
    script = executed_cmds[0][0][2]
    assert "chmod -h -R a+rwX" in script
    assert "chown -h -R" in script


def test_ensure_app_writable_with_elevation(tmp_path, monkeypatch):
    """Tests ensure_app_writable invoking elevation when app is not initially writable."""
    app_dir = tmp_path / "ElevatedApp.app"
    app_dir.mkdir()

    access_calls = {"count": 0}
    def fake_access(p, mode):
        access_calls["count"] += 1
        # Initially unwritable (1st & 2nd check after chmod), then writable after elevation
        return access_calls["count"] >= 3

    elevate_called = []
    def fake_elevate(p):
        elevate_called.append(p)
        return True

    monkeypatch.setattr(os, "access", fake_access)
    monkeypatch.setattr("core.mac_utils.elevate_app_permissions", fake_elevate)

    res = ensure_app_writable(str(app_dir), allow_elevation=True)
    assert res is True
    assert len(elevate_called) == 1
    assert elevate_called[0] == str(app_dir)


def test_ensure_app_writable_without_elevation(tmp_path, monkeypatch):
    """Tests ensure_app_writable when allow_elevation=False."""
    app_dir = tmp_path / "NoElevateApp.app"
    app_dir.mkdir()

    monkeypatch.setattr(os, "access", lambda p, mode: False)
    elevate_called = []
    monkeypatch.setattr("core.mac_utils.elevate_app_permissions", lambda p: elevate_called.append(p) or True)

    res = ensure_app_writable(str(app_dir), allow_elevation=False)
    assert res is False
    assert len(elevate_called) == 0


def test_scan_all_apps_permission_fields(monkeypatch):
    """Tests scan_all_apps returning is_writable, isWritable, is_root_owned, isRootOwned."""
    def fake_exists(path):
        return True

    def fake_listdir(path):
        if path == "/Applications":
            return ["RootApp.app", "UserApp.app"]
        return []

    monkeypatch.setattr(os.path, "exists", fake_exists)
    monkeypatch.setattr(os, "listdir", fake_listdir)
    monkeypatch.setattr("core.mac_utils.get_running_process_paths", lambda: [])
    monkeypatch.setattr("core.mac_utils.find_apps_via_mdfind", lambda: [])

    class FakeStat:
        def __init__(self, uid):
            self.st_uid = uid

    def fake_stat(p):
        if "RootApp" in p:
            return FakeStat(uid=0)
        return FakeStat(uid=501)

    monkeypatch.setattr(os, "stat", fake_stat)
    monkeypatch.setattr(os, "access", lambda p, mode: "UserApp" in p)

    apps = scan_all_apps()
    root_app = next(a for a in apps if a["name"] == "RootApp")
    user_app = next(a for a in apps if a["name"] == "UserApp")

    assert root_app["is_root_owned"] is True
    assert root_app["isRootOwned"] is True
    assert root_app["is_writable"] is False
    assert root_app["isWritable"] is False

    assert user_app["is_root_owned"] is False
    assert user_app["isRootOwned"] is False
    assert user_app["is_writable"] is True
    assert user_app["isWritable"] is True


def test_heal_corrupted_custom_icon_with_zero_byte_file(tmp_path):
    """Tests heal_corrupted_custom_icon removes 0-byte Icon\r and touches bundle."""
    from core.mac_utils import heal_corrupted_custom_icon
    app_dir = tmp_path / "Corrupt.app"
    app_dir.mkdir()
    icon_r = app_dir / "Icon\r"
    icon_r.write_bytes(b"")

    assert os.path.exists(icon_r)
    assert os.path.getsize(icon_r) == 0

    healed = heal_corrupted_custom_icon(str(app_dir))
    assert healed is True
    assert not os.path.exists(icon_r)


def test_heal_corrupted_custom_icon_healthy_app(tmp_path):
    """Tests heal_corrupted_custom_icon does not remove valid custom icons."""
    from core.mac_utils import heal_corrupted_custom_icon
    app_dir = tmp_path / "Healthy.app"
    app_dir.mkdir()
    icon_r = app_dir / "Icon\r"
    icon_r.write_bytes(b"VALID_ICNS_RESOURCE_FORK_DATA")

    healed = heal_corrupted_custom_icon(str(app_dir))
    assert healed is False
    assert os.path.exists(icon_r)


def test_heal_corrupted_custom_icon_with_resource_fork_not_corrupt(tmp_path, monkeypatch):
    """Tests heal_corrupted_custom_icon does not delete 0-byte data fork Icon\r if ResourceFork is present."""
    from core.mac_utils import heal_corrupted_custom_icon
    app_dir = tmp_path / "ValidRF.app"
    app_dir.mkdir()
    icon_r = app_dir / "Icon\r"
    icon_r.write_bytes(b"")  # 0 byte data fork
    assert os.path.getsize(str(icon_r)) == 0

    monkeypatch.setattr(
        "core.mac_utils._get_darwin_xattr_size",
        lambda p, name: 524288 if "ValidRF" in p and name == "com.apple.ResourceFork" else 0
    )

    healed = heal_corrupted_custom_icon(str(app_dir))
    assert healed is False
    assert os.path.exists(icon_r)


def test_heal_corrupted_custom_icon_nonexistent():
    """Tests heal_corrupted_custom_icon returns False for nonexistent paths."""
    from core.mac_utils import heal_corrupted_custom_icon
    assert heal_corrupted_custom_icon("/nonexistent/App.app") is False


def test_elevate_batch_app_permissions_success(tmp_path, monkeypatch):
    """Tests elevate_batch_app_permissions prompts administrator privileges EXACTLY ONCE for multiple apps."""
    from core.mac_utils import elevate_batch_app_permissions

    app1 = tmp_path / "App1.app"
    app2 = tmp_path / "App2.app"
    app3 = tmp_path / "App3.app"
    app1.mkdir()
    app2.mkdir()
    app3.mkdir()

    cmd_history = []
    def fake_run_command(cmd, timeout=90):
        cmd_history.append(cmd)
        return CommandResult(success=True, stdout="", stderr="", returncode=0)

    access_state = {"elevated": False}
    def fake_access(p, mode):
        if not access_state["elevated"]:
            return False
        return True

    def fake_run_command_and_elevate(cmd, timeout=90):
        cmd_history.append(cmd)
        access_state["elevated"] = True
        return CommandResult(success=True, stdout="", stderr="", returncode=0)

    monkeypatch.setattr("core.mac_utils.run_command", fake_run_command_and_elevate)
    monkeypatch.setattr(os, "access", fake_access)

    ok = elevate_batch_app_permissions([str(app1), str(app2), str(app3)])
    assert ok is True
    # Single osascript command invocation
    assert len(cmd_history) == 1
    assert cmd_history[0][0] == "osascript"
    script = cmd_history[0][2]
    assert "with administrator privileges" in script
    assert "App1" in script
    assert "App2" in script
    assert "App3" in script


def test_elevate_batch_app_permissions_skips_sip_and_writable(tmp_path, monkeypatch):
    """Tests elevate_batch_app_permissions skips SIP-protected and already writable paths."""
    from core.mac_utils import elevate_batch_app_permissions

    app_writable = tmp_path / "Writable.app"
    app_writable.mkdir()
    sip_app = "/System/Applications/Calculator.app"

    cmd_history = []
    def fake_run_command(cmd, timeout=90):
        cmd_history.append(cmd)
        return CommandResult(success=True, stdout="", stderr="", returncode=0)

    monkeypatch.setattr("core.mac_utils.run_command", fake_run_command)
    # Writable app returns True for W_OK
    monkeypatch.setattr(os, "access", lambda p, mode: p == str(app_writable))

    # Should return True without running osascript since writable is skipped and sip is skipped
    ok = elevate_batch_app_permissions([str(app_writable), sip_app])
    assert ok is True
    assert len(cmd_history) == 0


def test_elevate_batch_app_permissions_failure(tmp_path, monkeypatch):
    """Tests elevate_batch_app_permissions returns False on user cancellation."""
    from core.mac_utils import elevate_batch_app_permissions

    app_locked = tmp_path / "Locked.app"
    app_locked.mkdir()

    monkeypatch.setattr(
        "core.mac_utils.run_command",
        lambda cmd, timeout=90: CommandResult(success=False, stdout="", stderr="User cancelled", returncode=1)
    )
    monkeypatch.setattr(os, "access", lambda p, mode: False)

    ok = elevate_batch_app_permissions([str(app_locked)])
    assert ok is False


def test_scan_all_apps_filters_background_and_daemons_with_launchpad_db(tmp_path, monkeypatch):
    """Tests scan_all_apps filtering background services/LSUIElement while retaining Launchpad registered apps."""
    import plistlib
    from core.mac_utils import scan_all_apps

    # Create mock apps:
    # 1. Normal GUI App (kept)
    gui_app = tmp_path / "GuiApp.app"
    (gui_app / "Contents").mkdir(parents=True)
    with open(gui_app / "Contents" / "Info.plist", "wb") as f:
        plistlib.dump({"CFBundleIdentifier": "com.test.guiapp", "CFBundleName": "GuiApp"}, f)

    # 2. Background Agent with LSUIElement: 1 (excluded because not in Launchpad DB)
    agent_app = tmp_path / "AgentService.app"
    (agent_app / "Contents").mkdir(parents=True)
    with open(agent_app / "Contents" / "Info.plist", "wb") as f:
        plistlib.dump({"CFBundleIdentifier": "com.test.agent", "CFBundleName": "AgentService", "LSUIElement": 1}, f)

    # 3. Background app with LSBackgroundOnly: 1 but REGISTERED in Launchpad DB (kept)
    lp_bg_app = tmp_path / "LaunchpadBgApp.app"
    (lp_bg_app / "Contents").mkdir(parents=True)
    with open(lp_bg_app / "Contents" / "Info.plist", "wb") as f:
        plistlib.dump({"CFBundleIdentifier": "com.test.lpbg", "CFBundleName": "LaunchpadBgApp", "LSBackgroundOnly": True}, f)

    # 4. Helper App (excluded)
    helper_app = tmp_path / "SomethingHelper.app"
    (helper_app / "Contents").mkdir(parents=True)
    with open(helper_app / "Contents" / "Info.plist", "wb") as f:
        plistlib.dump({"CFBundleIdentifier": "com.test.helper", "CFBundleName": "SomethingHelper"}, f)

    # Mock Launchpad DB containing com.test.lpbg
    db_file = tmp_path / "launchpad.db"
    conn = sqlite3.connect(str(db_file))
    conn.execute("CREATE TABLE apps (item_id INTEGER PRIMARY KEY, title TEXT, bundleid TEXT);")
    conn.execute("INSERT INTO apps (item_id, title, bundleid) VALUES (1, 'LaunchpadBgApp', 'com.test.lpbg');")
    conn.commit()
    conn.close()

    monkeypatch.setattr("core.mac_utils.get_launchpad_db_path", lambda: str(db_file))
    monkeypatch.setattr(
        "core.mac_utils.find_apps_in_directory",
        lambda d, max_depth=3: [str(gui_app), str(agent_app), str(lp_bg_app), str(helper_app)] if d == "/Applications" else []
    )
    monkeypatch.setattr("core.mac_utils.find_apps_via_mdfind", lambda: [])
    monkeypatch.setattr("core.mac_utils.get_running_process_paths", lambda: [])

    apps = scan_all_apps()
    names = [a["name"] for a in apps]

    assert "GuiApp" in names
    assert "LaunchpadBgApp" in names
    assert "AgentService" not in names
    assert "SomethingHelper" not in names




