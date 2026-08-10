"""
Unit tests for core/bridge.py: Swift Cocoa AppKit bridge and subprocess commands.
"""

import os
import hashlib
import subprocess
from unittest.mock import patch, mock_open

from core.config import CACHE_DIR, SWIFT_HELPER_PATH
from core.bridge import (
    CommandResult,
    run_command,
    ensure_swift_helper,
    ensure_app_writable,
    get_app_icon_png_path,
    set_app_icon,
    restore_app_icon,
)


def test_command_result_dataclass():
    """Verifies CommandResult dataclass fields."""
    res = CommandResult(success=True, stdout="out", stderr="err", returncode=0)
    assert res.success is True
    assert res.stdout == "out"
    assert res.stderr == "err"
    assert res.returncode == 0


def test_run_command_success():
    """Tests successful command execution via run_command."""
    res = run_command(["echo", "hello"])
    assert res.success is True
    assert "hello" in res.stdout
    assert res.returncode == 0


def test_run_command_timeout(monkeypatch):
    """Tests timeout handling in run_command."""
    def fake_run(*args, **kwargs):
        raise subprocess.TimeoutExpired(cmd=["sleep", "5"], timeout=1)

    monkeypatch.setattr(subprocess, "run", fake_run)
    res = run_command(["sleep", "5"], timeout=1)
    assert res.success is False
    assert res.returncode == -1
    assert "timed out" in res.stderr


def test_run_command_exception(monkeypatch):
    """Tests exception handling in run_command."""
    def fake_run(*args, **kwargs):
        raise OSError("Subprocess failed")

    monkeypatch.setattr(subprocess, "run", fake_run)
    res = run_command(["invalid_command"])
    assert res.success is False
    assert res.returncode == -1
    assert "Subprocess failed" in res.stderr


def test_ensure_swift_helper():
    """Tests ensure_swift_helper creates helper file at SWIFT_HELPER_PATH."""
    res = ensure_swift_helper()
    assert res is True
    assert os.path.exists(SWIFT_HELPER_PATH)
    with open(SWIFT_HELPER_PATH, "r", encoding="utf-8") as f:
        content = f.read()
    assert "NSWorkspace.shared.setIcon" in content


def test_ensure_swift_helper_exception(monkeypatch):
    """Tests ensure_swift_helper failure handling."""
    def fake_open(*args, **kwargs):
        raise OSError("Permission denied")

    monkeypatch.setattr("builtins.open", fake_open)
    res = ensure_swift_helper()
    assert res is False


def test_ensure_app_writable(temp_app_bundle):
    """Tests ensure_app_writable verifying and granting write permissions."""
    res = ensure_app_writable(temp_app_bundle)
    assert res is True


def test_get_app_icon_png_path_existing_cache(temp_app_bundle):
    """Tests get_app_icon_png_path returning pre-existing cache file."""
    os.makedirs(CACHE_DIR, exist_ok=True)
    path_hash = hashlib.md5(temp_app_bundle.encode("utf-8")).hexdigest()
    cache_path = os.path.join(CACHE_DIR, f"{path_hash}.png")

    with open(cache_path, "wb") as f:
        f.write(b"PRE_EXISTING_CACHE_DATA")

    try:
        res_path = get_app_icon_png_path(temp_app_bundle)
        assert res_path == cache_path
    finally:
        if os.path.exists(cache_path):
            os.remove(cache_path)


def test_get_app_icon_png_path_swift_generation(temp_app_bundle, mock_swift_bridge):
    """Tests get_app_icon_png_path generating PNG via Swift helper."""
    path_hash = hashlib.md5(temp_app_bundle.encode("utf-8")).hexdigest()
    cache_path = os.path.join(CACHE_DIR, f"{path_hash}.png")

    if os.path.exists(cache_path):
        os.remove(cache_path)

    try:
        res_path = get_app_icon_png_path(temp_app_bundle)
        assert res_path == cache_path
        assert os.path.exists(cache_path)
    finally:
        if os.path.exists(cache_path):
            os.remove(cache_path)


def test_get_app_icon_png_path_failure(temp_app_bundle, monkeypatch):
    """Tests get_app_icon_png_path returning None on failure."""
    path_hash = hashlib.md5(temp_app_bundle.encode("utf-8")).hexdigest()
    cache_path = os.path.join(CACHE_DIR, f"{path_hash}.png")
    if os.path.exists(cache_path):
        os.remove(cache_path)

    monkeypatch.setattr(
        "core.bridge.run_command",
        lambda *args, **kwargs: CommandResult(success=False, stdout="", stderr="error", returncode=1)
    )
    res_path = get_app_icon_png_path(temp_app_bundle)
    assert res_path is None


def test_set_app_icon_success(temp_app_bundle, mock_swift_bridge, tmp_path):
    """Tests set_app_icon applying icon to app bundle."""
    icon_file = tmp_path / "new_icon.png"
    icon_file.write_bytes(b"NEW_ICON_DATA")

    # Create dummy cache file to verify cache invalidation
    path_hash = hashlib.md5(temp_app_bundle.encode("utf-8")).hexdigest()
    cache_path = os.path.join(CACHE_DIR, f"{path_hash}.png")
    os.makedirs(CACHE_DIR, exist_ok=True)
    with open(cache_path, "wb") as f:
        f.write(b"OLD_CACHE")

    res = set_app_icon(temp_app_bundle, str(icon_file))
    assert res is True
    assert not os.path.exists(cache_path)


def test_set_app_icon_failure(temp_app_bundle, tmp_path, monkeypatch):
    """Tests set_app_icon returning False on command failure."""
    icon_file = tmp_path / "new_icon.png"
    icon_file.write_bytes(b"NEW_ICON_DATA")

    monkeypatch.setattr(
        "core.bridge.run_command",
        lambda *args, **kwargs: CommandResult(success=False, stdout="FAILED\n", stderr="error", returncode=1)
    )
    res = set_app_icon(temp_app_bundle, str(icon_file))
    assert res is False


def test_restore_app_icon_success(temp_app_bundle, mock_swift_bridge):
    """Tests restore_app_icon restoring app icon to default."""
    path_hash = hashlib.md5(temp_app_bundle.encode("utf-8")).hexdigest()
    cache_path = os.path.join(CACHE_DIR, f"{path_hash}.png")
    os.makedirs(CACHE_DIR, exist_ok=True)
    with open(cache_path, "wb") as f:
        f.write(b"OLD_CACHE")

    res = restore_app_icon(temp_app_bundle)
    assert res is True
    assert not os.path.exists(cache_path)


def test_restore_app_icon_failure(temp_app_bundle, monkeypatch):
    """Tests restore_app_icon returning False on failure."""
    monkeypatch.setattr(
        "core.bridge.run_command",
        lambda *args, **kwargs: CommandResult(success=False, stdout="FAILED\n", stderr="error", returncode=1)
    )
    res = restore_app_icon(temp_app_bundle)
    assert res is False


def test_backup_app_icon(temp_app_bundle):
    """Tests backup_app_icon creating backup directory and manifest."""
    from core.bridge import backup_app_icon
    success, backup_dir = backup_app_icon(temp_app_bundle, bundle_id="com.test.app")
    assert success is True
    assert "com.test.app" in backup_dir
    assert os.path.exists(os.path.join(backup_dir, "original_icon.icns"))
    assert os.path.exists(os.path.join(backup_dir, "backup_manifest.json"))


def test_bridge_ensure_app_writable_system_path():
    """Tests bridge's ensure_app_writable rejecting system-protected paths."""
    from core.bridge import ensure_app_writable
    assert ensure_app_writable("/System/Applications/Calculator.app") is False

