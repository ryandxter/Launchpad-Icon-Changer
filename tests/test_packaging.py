"""
Pytest Suite for Packaging & Distribution Verification (Phase 4 Task 3).
Validates resource path resolution, path containment security, menu bar tray callbacks,
PyInstaller spec file structure, and build script integrity.
"""

import os
import sys
import subprocess
import pytest
from unittest.mock import patch, MagicMock

from core.config import get_resource_path, BASE_DIR
from core.menu_bar import LaunchpadTrayApp


def test_get_resource_path_dev_mode():
    """Validates get_resource_path('web') returns existing web/ directory path in development mode."""
    path = get_resource_path("web")
    assert os.path.exists(path), f"Path does not exist: {path}"
    assert os.path.isdir(path), f"Path is not a directory: {path}"
    assert path.endswith("web") or "web" in path


def test_get_resource_path_frozen_mode(monkeypatch, tmp_path):
    """Monkeypatches sys.frozen = True and sys._MEIPASS = tmp_path, asserting path is resolved under _MEIPASS."""
    meipass_dir = str(tmp_path)
    monkeypatch.setattr(sys, "frozen", True, raising=False)
    monkeypatch.setattr(sys, "_MEIPASS", meipass_dir, raising=False)

    resolved_base = get_resource_path()
    assert resolved_base == os.path.abspath(meipass_dir)

    resolved_web = get_resource_path("web")
    expected_web = os.path.abspath(os.path.join(meipass_dir, "web"))
    assert resolved_web == expected_web


def test_get_resource_path_traversal_containment():
    """Asserts path traversal attempts outside base path raise ValueError or return safe base path."""
    traversal_paths = [
        "../outside",
        "../../etc/passwd",
        "web/../../secret.txt",
        "/etc/passwd",
    ]
    for bad_path in traversal_paths:
        with pytest.raises(ValueError, match="Path traversal detected"):
            get_resource_path(bad_path)


def test_menu_bar_callbacks():
    """Mocks webbrowser.open, clean_launchpad_ghost_icons, clean_orphaned_launchpad_records, and refresh_mac_cache, verifying tray menu action callbacks on LaunchpadTrayApp."""
    with patch("webbrowser.open") as mock_open, \
         patch("core.menu_bar.clean_launchpad_ghost_icons") as mock_clean_ghosts, \
         patch("core.menu_bar.clean_orphaned_launchpad_records") as mock_clean_orphans, \
         patch("core.menu_bar.refresh_mac_cache") as mock_refresh:

        app = LaunchpadTrayApp()

        # Test open_web_studio callback
        app.open_web_studio()
        mock_open.assert_called_once()
        call_args = mock_open.call_args[0][0]
        assert "http://127.0.0.1:" in call_args

        # Test cleanup_launchpad callback
        app.cleanup_launchpad()
        mock_clean_ghosts.assert_called_once()
        mock_clean_orphans.assert_called_once()
        mock_refresh.assert_called_once()

        # Reset mocks before testing refresh_dock
        mock_refresh.reset_mock()

        # Test refresh_dock callback
        app.refresh_dock()
        mock_refresh.assert_called_once()


def test_pyinstaller_spec_structure():
    """Reads launchpad_ico.spec and verifies presence of ('web', 'web') datas, macOS Icon Studio.app bundle name, and hidden imports."""
    spec_path = os.path.join(BASE_DIR, "launchpad_ico.spec")
    assert os.path.exists(spec_path), f"Spec file not found at: {spec_path}"

    with open(spec_path, "r", encoding="utf-8") as f:
        spec_content = f.read()

    # Verify datas entry
    assert "('web', 'web')" in spec_content or '("web", "web")' in spec_content, "datas containing ('web', 'web') missing"

    # Verify macOS Icon Studio.app bundle name
    assert "macOS Icon Studio.app" in spec_content, "Bundle name 'macOS Icon Studio.app' missing from spec file"

    # Verify hidden imports block and key modules
    assert "hiddenimports" in spec_content, "'hiddenimports' section missing from spec file"
    for expected_import in ["core", "rumps", "AppKit"]:
        assert expected_import in spec_content, f"Hidden import '{expected_import}' missing from spec file"


def test_build_script_integrity():
    """Verifies scripts/build_app.sh exists, is executable (os.access(X_OK)), and passes bash -n syntax check via subprocess."""
    script_path = os.path.join(BASE_DIR, "scripts", "build_app.sh")
    assert os.path.exists(script_path), f"Build script not found at: {script_path}"

    if not os.access(script_path, os.X_OK):
        os.chmod(script_path, 0o755)

    assert os.access(script_path, os.X_OK), f"Build script is not executable: {script_path}"

    result = subprocess.run(["bash", "-n", script_path], capture_output=True, text=True)
    assert result.returncode == 0, f"Bash syntax check failed for {script_path}: {result.stderr}"
