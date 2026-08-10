"""
Unit tests for mac_icon_injector.py CLI subcommands (scan, autofetch, inject, restore, refresh, clean-ghosts).
"""

import sys
import pytest
import mac_icon_injector


def test_cli_no_args(capsys):
    """Tests CLI output and exit code when invoked with no arguments."""
    with pytest.raises(SystemExit) as exc_info:
        mac_icon_injector.main([])
    assert exc_info.value.code == 1


def test_cli_scan(monkeypatch, capsys):
    """Tests CLI scan subcommand."""
    monkeypatch.setattr(
        mac_icon_injector,
        "scan_all_apps",
        lambda: [{"name": "TestApp", "path": "/Applications/TestApp.app", "isRunning": False}],
    )

    mac_icon_injector.main(["scan"])
    captured = capsys.readouterr()
    assert "TestApp" in captured.out
    assert "/Applications/TestApp.app" in captured.out


def test_cli_autofetch_all(monkeypatch, capsys):
    """Tests CLI autofetch all subcommand."""
    monkeypatch.setattr(
        mac_icon_injector,
        "scan_all_apps",
        lambda: [{"name": "TestApp", "path": "/Applications/TestApp.app", "isRunning": False}],
    )

    injected_apps = []

    def fake_download_and_inject(path, name, refresh=True):
        injected_apps.append((path, name, refresh))
        return True

    monkeypatch.setattr(
        mac_icon_injector, "download_and_inject_from_api", fake_download_and_inject
    )
    monkeypatch.setattr(mac_icon_injector, "refresh_mac_cache", lambda: None)

    mac_icon_injector.main(["autofetch", "all"])
    assert len(injected_apps) == 1
    assert injected_apps[0][1] == "TestApp"
    assert injected_apps[0][2] is False


def test_cli_autofetch_specific(monkeypatch):
    """Tests CLI autofetch subcommand for a specific app name."""
    monkeypatch.setattr(
        mac_icon_injector,
        "scan_all_apps",
        lambda: [
            {"name": "TestApp", "path": "/Applications/TestApp.app", "isRunning": False},
            {"name": "OtherApp", "path": "/Applications/OtherApp.app", "isRunning": False},
        ],
    )

    injected_apps = []

    def fake_download_and_inject(path, name, refresh=True):
        injected_apps.append((path, name, refresh))
        return True

    monkeypatch.setattr(
        mac_icon_injector, "download_and_inject_from_api", fake_download_and_inject
    )
    monkeypatch.setattr(mac_icon_injector, "refresh_mac_cache", lambda: None)

    mac_icon_injector.main(["autofetch", "TestApp"])
    assert len(injected_apps) == 1
    assert injected_apps[0][1] == "TestApp"


def test_cli_inject_success(monkeypatch, capsys):
    """Tests CLI inject subcommand on success."""
    monkeypatch.setattr(mac_icon_injector, "set_app_icon", lambda app_path, icon_path: True)
    monkeypatch.setattr(mac_icon_injector, "refresh_mac_cache", lambda: None)

    mac_icon_injector.main(["inject", "/Applications/TestApp.app", "/tmp/icon.png"])
    captured = capsys.readouterr()
    assert "berhasil di-inject" in captured.out


def test_cli_inject_failure(monkeypatch, capsys):
    """Tests CLI inject subcommand on failure."""
    monkeypatch.setattr(mac_icon_injector, "set_app_icon", lambda app_path, icon_path: False)

    mac_icon_injector.main(["inject", "/Applications/TestApp.app", "/tmp/icon.png"])
    captured = capsys.readouterr()
    assert "Gagal" in captured.out


def test_cli_restore_all(monkeypatch):
    """Tests CLI restore subcommand for all apps."""
    monkeypatch.setattr(
        mac_icon_injector,
        "scan_all_apps",
        lambda: [{"name": "TestApp", "path": "/Applications/TestApp.app", "isRunning": False}],
    )

    restored = []

    def fake_restore(app_path):
        restored.append(app_path)
        return True

    monkeypatch.setattr(mac_icon_injector, "restore_app_icon", fake_restore)
    monkeypatch.setattr(mac_icon_injector, "refresh_mac_cache", lambda: None)

    mac_icon_injector.main(["restore", "all"])
    assert len(restored) == 1
    assert restored[0] == "/Applications/TestApp.app"


def test_cli_restore_specific(monkeypatch):
    """Tests CLI restore subcommand for a specific app."""
    monkeypatch.setattr(
        mac_icon_injector,
        "scan_all_apps",
        lambda: [
            {"name": "TestApp", "path": "/Applications/TestApp.app", "isRunning": False},
            {"name": "OtherApp", "path": "/Applications/OtherApp.app", "isRunning": False},
        ],
    )

    restored = []

    def fake_restore(app_path):
        restored.append(app_path)
        return True

    monkeypatch.setattr(mac_icon_injector, "restore_app_icon", fake_restore)
    monkeypatch.setattr(mac_icon_injector, "refresh_mac_cache", lambda: None)

    mac_icon_injector.main(["restore", "TestApp"])
    assert len(restored) == 1
    assert restored[0] == "/Applications/TestApp.app"


def test_cli_refresh(monkeypatch, capsys):
    """Tests CLI refresh subcommand."""
    refreshed = []

    def fake_refresh():
        refreshed.append(True)

    monkeypatch.setattr(mac_icon_injector, "refresh_mac_cache", fake_refresh)

    mac_icon_injector.main(["refresh"])
    assert len(refreshed) == 1


def test_cli_clean_ghosts(monkeypatch, capsys):
    """Tests CLI clean-ghosts subcommand."""
    monkeypatch.setattr(
        mac_icon_injector, "clean_launchpad_ghost_icons", lambda bundle_id: (True, 2)
    )
    monkeypatch.setattr(mac_icon_injector, "refresh_mac_cache", lambda: None)

    mac_icon_injector.main(["clean-ghosts", "--bundle-id", "com.shuffle.app"])
    captured = capsys.readouterr()
    assert "Cleaned 2 ghost icon entries" in captured.out


def test_cli_clean_orphans(monkeypatch, capsys):
    """Tests CLI clean-orphans subcommand."""
    monkeypatch.setattr(
        mac_icon_injector, "clean_orphaned_launchpad_records", lambda: (True, 5)
    )
    monkeypatch.setattr(mac_icon_injector, "refresh_mac_cache", lambda: None)

    mac_icon_injector.main(["clean-orphans"])
    captured = capsys.readouterr()
    assert "Cleaned 5 orphaned Launchpad records" in captured.out


def test_cli_clean_flags(monkeypatch, capsys):
    """Tests CLI --clean-ghosts and --clean-orphans top-level flags."""
    monkeypatch.setattr(
        mac_icon_injector, "clean_launchpad_ghost_icons", lambda bundle_id: (True, 1)
    )
    monkeypatch.setattr(
        mac_icon_injector, "clean_orphaned_launchpad_records", lambda: (True, 3)
    )
    refreshed = []
    monkeypatch.setattr(mac_icon_injector, "refresh_mac_cache", lambda: refreshed.append(True))

    mac_icon_injector.main(["--clean-ghosts", "--clean-orphans", "--bundle-id", "com.test.app"])
    captured = capsys.readouterr()
    assert "Cleaned 1 ghost icon entries" in captured.out
    assert "Cleaned 3 orphaned Launchpad records" in captured.out
    assert len(refreshed) == 1

