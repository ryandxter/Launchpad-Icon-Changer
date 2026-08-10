# Phase 4 Technical Research: Standalone Packaging & Distribution

**Phase**: Phase 4 — Standalone Packaging & Distribution  
**Status**: Completed Technical Research  
**Target Path**: `.planning/phases/04-standalone-packaging-and-distribution/04-RESEARCH.md`  

---

## Executive Summary & Architectural Goals

Phase 4 transforms **launchpad-ico** from a Python script suite into a production-ready, standalone native macOS Application (`macOS Icon Studio.app`) with an integrated macOS Menu Bar Status Item (`core/menu_bar.py`) and an automated build and release pipeline (`scripts/build_app.sh`).

### Core Engineering Objectives:
1. **PyInstaller Standalone macOS App Bundle Architecture**: Package `mac_icon_studio.py` and its dependencies into a self-contained `.app` bundle (`dist/macOS Icon Studio.app`). Safely embed static web UI assets (`web/index.html`, `web/styles.css`, `web/app.js`, `web/playground.js`) and resolve runtime paths using a robust `get_resource_path()` helper supporting `sys._MEIPASS`.
2. **Native macOS Menu Bar Status Item (`core/menu_bar.py`)**: Provide quick access to Launchpad cleanup, Dock cache refresh, and Web Studio launching directly from the macOS status bar (top menu bar). Run the Cocoa GUI main event loop on the primary thread while hosting the HTTP REST API server on a background daemon thread.
3. **Automated Build & Release Packaging Pipeline (`scripts/build_app.sh`)**: Script PyInstaller compilation, perform deep ad-hoc code signing (`codesign --force --deep --sign -`), compress release archives (`macOS-Icon-Studio-v1.0.0.zip`), and strictly enforce post-build cache cleanup (`build/`, `.pytest_cache`, `__pycache__`).
4. **Validation & Test Suite Strategy (`tests/test_packaging.py`)**: Author automated unit tests to verify resource path resolution across development and frozen environments, validate menu bar action callbacks, and check build script integrity.

---

## Research Topic 1: PyInstaller Standalone macOS Application Bundle Architecture

### 1.1 macOS App Bundle Structure
When compiled with PyInstaller in macOS bundle mode (`--windowed` / `--target-architecture` / `BUNDLE`), PyInstaller constructs a native macOS application bundle with the following hierarchy:

```
macOS Icon Studio.app/
└── Contents/
    ├── Frameworks/             # Bundled Python dynamic libraries (.dylib)
    ├── Info.plist              # macOS App Bundle metadata & permissions
    ├── MacOS/
    │   └── macOS Icon Studio   # Native executable loader
    └── Resources/
        ├── icon.icns           # App icon bundle resource
        └── web/                # Bundled static web assets
            ├── index.html
            ├── styles.css
            ├── app.js
            └── playground.js
```

### 1.2 Resource Path Resolution Helper (`get_resource_path`)
In standard development mode (`python3 mac_icon_studio.py`), resources are located relative to `os.path.dirname(os.path.abspath(__file__))`. However, when PyInstaller executes a frozen bundle, it extracts static assets and Python modules into a temporary runtime directory assigned to `sys._MEIPASS`.

To ensure transparent asset serving across both development and frozen environments, a unified path resolution helper must be implemented in `core/config.py` (or `core/mac_utils.py`) and consumed by `mac_icon_studio.py`:

```python
import sys
import os

def get_resource_path(relative_path: str) -> str:
    """
    Resolves the absolute path to a resource file.
    Works for both standard Python execution and PyInstaller frozen bundle.
    
    :param relative_path: Path relative to the application root (e.g., "web/index.html")
    :return: Absolute file path to the resource
    """
    if hasattr(sys, '_MEIPASS'):
        # Running inside PyInstaller temporary bundle directory
        base_path = sys._MEIPASS
    else:
        # Running in standard Python environment (project root)
        base_path = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

    return os.path.join(base_path, relative_path)
```

#### Application in `mac_icon_studio.py`:
```python
# Updated directory pointers using get_resource_path
BASE_DIR = get_resource_path("")
WEB_DIR = get_resource_path("web")
```

### 1.3 PyInstaller Spec File Configuration (`mac_icon_studio.spec`)
To customize the build process, control embedded data files, set macOS bundle identifiers, and handle hidden imports, a dedicated PyInstaller `.spec` file (`mac_icon_studio.spec`) is required:

```python
# -*- mode: python ; coding: utf-8 -*-

import os
from PyInstaller.utils.hooks import collect_data_files

block_cipher = None

# Define static data assets to include in bundle
added_files = [
    ('web', 'web'),
]

a = Analysis(
    ['mac_icon_studio.py'],
    pathex=['.'],
    binaries=[],
    datas=added_files,
    hiddenimports=[
        'rumps',
        'AppKit',
        'Foundation',
        'objc',
        'http.server',
        'urllib.parse',
        'urllib.request',
        'sqlite3',
        'core.config',
        'core.bridge',
        'core.mac_utils',
        'core.api_client',
        'core.agy_engine',
        'core.menu_bar',
    ],
    hookspath=[],
    hooksconfig={},
    runtime_hooks=[],
    excludes=['pytest', 'tkinter', 'matplotlib', 'numpy'],
    win_no_prefer_redirects=False,
    win_private_assemblies=False,
    cipher=block_cipher,
    noarchive=False,
)

pyz = PYZ(a.pure, a.zipped_data, cipher=block_cipher)

exe = EXE(
    pyz,
    a.scripts,
    [],
    exclude_binaries=True,
    name='macOS Icon Studio',
    debug=False,
    bootloader_ignore_signals=False,
    strip=False,
    upx=True,
    console=False,  # GUI application, no terminal popup window
    disable_windowed_traceback=False,
    target_arch=None,
    codesign_identity=None,
    entitlements_file=None,
)

coll = COLLECT(
    exe,
    a.binaries,
    a.zipfiles,
    a.datas,
    strip=False,
    upx=True,
    upx_exclude=[],
    name='macOS Icon Studio',
)

app = BUNDLE(
    coll,
    name='macOS Icon Studio.app',
    icon=None,  # Custom app bundle icon can be specified here
    bundle_identifier='com.launchpadico.studio',
    info_plist={
        'CFBundleName': 'macOS Icon Studio',
        'CFBundleDisplayName': 'macOS Icon Studio',
        'CFBundleIdentifier': 'com.launchpadico.studio',
        'CFBundleVersion': '1.0.0',
        'CFBundleShortVersionString': '1.0.0',
        'NSHighResolutionCapable': 'True',
        'LSUIElement': 'True',  # Runs as status bar menu app without standard Dock icon
    },
)
```

---

## Research Topic 2: macOS Menu Bar Status Item Architecture (`core/menu_bar.py`)

### 2.1 Technical Evaluation of Menu Bar Options

| Criteria | Option A: `rumps` | Option B: `PySide6 / PyQt` | Option C: Native PyObjC (`AppKit.NSStatusBar`) |
| :--- | :--- | :--- | :--- |
| **Developer Experience** | High (Pythonic `@rumps.clicked`) | Medium (Qt Signals & Slots) | Low (Verbose Cocoa Objective-C syntax) |
| **Binary Size Overhead** | Minimal (~2-3 MB) | Heavy (100+ MB Qt binaries) | Minimal (~1 MB) |
| **macOS Native Aesthetic** | 100% Native macOS | Qt Emulated System Tray | 100% Native macOS |
| **PyInstaller Bundle Compatibility** | Excellent | Complex hook configuration | Excellent |
| **Dependency Requirement** | `rumps` (pip package) | `PySide6` / `PyQt6` | `pyobjc-framework-Cocoa` |
| **Recommendation** | **PRIMARY CHOICE (Recommended)** | Not Recommended | Fallback Alternative |

#### Recommendation Justification:
`rumps` (Ridiculously Uncomplicated macOS Python Statusbar apps) is the industry standard wrapper around `AppKit.NSStatusItem`. It provides a clean, pythonic interface for creating status bar items, menus, and notification popups while keeping binary sizes small and ensuring compatibility with macOS 13 (Ventura), 14 (Sonoma), and 15 (Sequoia).

### 2.2 Threading & Lifecycle Architecture
macOS AppKit requires that UI event loops (including status bar items and `NSApplication`) run on the **Main Thread** (`Thread 1`). Conversely, the Python `HTTPServer` serving the Web Studio REST API must run on a **Background Daemon Thread**.

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                            Python Main Process                              │
│                                                                             │
│  ┌─────────────────────────────────────┐   ┌─────────────────────────────┐  │
│  │     Main Thread (Thread 1)          │   │  Background Daemon Thread   │  │
│  │                                     │   │                             │  │
│  │  rumps.App("🎨") / NSApplication    │   │  HTTPServer(("127.0.0.1"),   │  │
│  │  Status Bar Menu Event Loop         │   │   StudioHandler)            │  │
│  │  Handles User Click Interactions    │   │  Serves REST API on :8999   │  │
│  └──────────────────┬──────────────────┘   └──────────────┬──────────────┘  │
└─────────────────────┼─────────────────────────────────────┼─────────────────┘
                      │                                     │
                      ▼                                     ▼
        User Selects Status Menu Item               Web Browser Communication
        - Launch Web Studio                         http://localhost:8999
        - 1-Click Launchpad Cleanup
        - Single-Pulse Dock Refresh
        - Quit App
```

### 2.3 `core/menu_bar.py` Implementation Specification

```python
"""
🎨 macOS Status Bar Menu Item Integration (core/menu_bar.py)
Provides native macOS status bar tray menu for 1-click Launchpad cleanup,
Dock refresh, and Web Studio launcher.
"""

import sys
import os
import threading
import webbrowser
from typing import Optional, Callable

try:
    import rumps
    RUMPS_AVAILABLE = True
except ImportError:
    RUMPS_AVAILABLE = False

from core.mac_utils import (
    clean_launchpad_ghost_icons,
    clean_orphaned_launchpad_records,
    refresh_mac_cache,
)

class IconStudioMenuBarApp:
    """
    Status bar application wrapper supporting rumps with fallback mode.
    """

    def __init__(self, port: int = 8999, on_quit_callback: Optional[Callable] = None):
        self.port = port
        self.server_url = f"http://127.0.0.1:{port}"
        self.on_quit_callback = on_quit_callback
        self.app: Optional[Any] = None

        if RUMPS_AVAILABLE:
            self._init_rumps_app()

    def _init_rumps_app(self):
        """Initialize rumps status bar application."""
        self.app = rumps.App("🎨", title=None, quit_button=None)
        
        # Menu items
        self.item_launch = rumps.MenuItem("⚡ Launch Web Studio", callback=self.on_launch_studio)
        self.item_cleanup = rumps.MenuItem("🧹 1-Click Launchpad Cleanup", callback=self.on_cleanup_launchpad)
        self.item_refresh = rumps.MenuItem("🔄 Single-Pulse Dock Refresh", callback=self.on_refresh_dock)
        self.item_quit = rumps.MenuItem("❌ Quit", callback=self.on_quit)

        self.app.menu = [
            self.item_launch,
            None,  # Separator line
            self.item_cleanup,
            self.item_refresh,
            None,  # Separator line
            self.item_quit,
        ]

    def on_launch_studio(self, _=None):
        """Open default browser pointing to Web Studio REST API server."""
        webbrowser.open(self.server_url)

    def on_cleanup_launchpad(self, _=None):
        """Execute 1-click Launchpad ghost icon and orphan record cleanup."""
        ghosts_removed = clean_launchpad_ghost_icons()
        orphans_removed = clean_orphaned_launchpad_records()
        
        if RUMPS_AVAILABLE:
            rumps.notification(
                title="macOS Icon Studio",
                subtitle="Launchpad Cleanup Complete",
                message=f"Purged {ghosts_removed} ghost icon(s) & {orphans_removed} orphan DB record(s)."
            )

    def on_refresh_dock(self, _=None):
        """Execute single-pulse Dock and icon cache refresh."""
        refresh_mac_cache()
        
        if RUMPS_AVAILABLE:
            rumps.notification(
                title="macOS Icon Studio",
                subtitle="Dock Refresh Complete",
                message="Icon caches flushed and Dock restarted."
            )

    def on_quit(self, _=None):
        """Shutdown HTTP server cleanly and terminate application."""
        if self.on_quit_callback:
            self.on_quit_callback()
        if RUMPS_AVAILABLE:
            rumps.quit_application()
        else:
            sys.exit(0)

    def run(self):
        """Start the status bar event loop on the main thread."""
        if RUMPS_AVAILABLE and self.app:
            self.app.run()
        else:
            print("⚠️ rumps package not installed. Running in headless status bar fallback mode.")
            print(f"🌐 Web Studio active at {self.server_url}. Press Ctrl+C to quit.")
```

---

## Research Topic 3: Automated Build Script & Release Packaging (`scripts/build_app.sh`)

### 3.1 Build & Release Pipeline Workflow
The automated build script `scripts/build_app.sh` orchestrates compilation, codesigning, packaging, and artifact cleanup.

```
[Pre-Flight Verification] Check python3, pyinstaller, codesign, swift
            │
            ▼
[Clean Stale Artifacts] Purge previous build/, dist/, *.spec
            │
            ▼
[PyInstaller Compilation] Execute PyInstaller with mac_icon_studio.spec
            │
            ▼
[Ad-Hoc Code Signing] codesign --force --deep --sign - "dist/macOS Icon Studio.app"
            │
            ▼
[Distribution ZIP Creation] zip -r macOS-Icon-Studio-v1.0.0.zip "macOS Icon Studio.app"
            │
            ▼
[Mandatory Build Cleanup] Purge build/, .pytest_cache, __pycache__
```

### 3.2 Complete Build Script Specification (`scripts/build_app.sh`)

```bash
#!/usr/bin/env bash
# ==============================================================================
# 📦 macOS Icon Studio — Automated Build & Release Packaging Script
# File: scripts/build_app.sh
# ==============================================================================

set -euo pipefail

# Project root directory
PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$PROJECT_ROOT"

APP_NAME="macOS Icon Studio"
VERSION="v1.0.0"
DIST_DIR="$PROJECT_ROOT/dist"
BUILD_DIR="$PROJECT_ROOT/build"
ZIP_NAME="macOS-Icon-Studio-${VERSION}.zip"

echo "======================================================================"
echo "🚀 Starting Automated Build for ${APP_NAME} (${VERSION})"
echo "======================================================================"

# 1. Pre-flight Tooling Verification
echo "🔍 Checking build dependencies..."
command -v python3 >/dev/null 2>&1 || { echo "❌ Error: python3 is required."; exit 1; }
command -v pyinstaller >/dev/null 2>&1 || { echo "⚠️ Warning: pyinstaller not found in PATH. Attempting python3 -m PyInstaller..."; }
command -v codesign >/dev/null 2>&1 || { echo "❌ Error: macOS codesign utility not found."; exit 1; }

# 2. Clean Previous Build Artifacts
echo "🧹 Cleaning stale build outputs..."
rm -rf "$BUILD_DIR" "$DIST_DIR" "$PROJECT_ROOT/${ZIP_NAME}"

# 3. Compile Standalone App Bundle via PyInstaller
echo "🔨 Compiling standalone App Bundle with PyInstaller..."
if command -v pyinstaller >/dev/null 2>&1; then
    pyinstaller --noconfirm --clean mac_icon_studio.spec
else
    python3 -m PyInstaller --noconfirm --clean mac_icon_studio.spec
fi

# 4. Verify Bundle Output
APP_BUNDLE_PATH="${DIST_DIR}/${APP_NAME}.app"
if [ ! -d "$APP_BUNDLE_PATH" ]; then
    echo "❌ Error: Build failed! Expected App Bundle at $APP_BUNDLE_PATH"
    exit 1
fi
echo "✅ App Bundle successfully created at: $APP_BUNDLE_PATH"

# 5. Apply Ad-Hoc Code Signing
echo "🔏 Applying ad-hoc code signature..."
codesign --force --deep --sign - "$APP_BUNDLE_PATH"
echo "✅ Code signing complete."

# 6. Create Distribution Packaging Archive
echo "📦 Packaging distribution ZIP archive..."
cd "$DIST_DIR"
zip -r -q "../${ZIP_NAME}" "${APP_NAME}.app"
cd "$PROJECT_ROOT"

echo "✅ Package created: ${PROJECT_ROOT}/${ZIP_NAME}"

# 7. Mandatory Build Cache Cleanup Protocol
echo "🧹 Performing mandatory build cache cleanup..."
rm -rf "$BUILD_DIR"
find "$PROJECT_ROOT" -type d -name "__pycache__" -exec rm -rf {} + 2>/dev/null || true
find "$PROJECT_ROOT" -type d -name ".pytest_cache" -exec rm -rf {} + 2>/dev/null || true
find "$PROJECT_ROOT" -type f -name "*.pyc" -delete 2>/dev/null || true
find "$PROJECT_ROOT" -type d -name "*.egg-info" -exec rm -rf {} + 2>/dev/null || true

echo "======================================================================"
echo "🎉 Build Finished Successfully!"
echo "📦 Release Zip: ${ZIP_NAME}"
echo "======================================================================"
```

---

## Research Topic 4: Validation & Test Suite Strategy (`tests/test_packaging.py`)

### 4.1 Unit & Integration Testing Plan
To guarantee robustness, the packaging infrastructure requires dedicated automated tests in `tests/test_packaging.py`.

#### Key Verification Vectors:
1. **Resource Path Resolution**: Verify `get_resource_path()` correctly returns standard file paths in development mode and joins paths with `sys._MEIPASS` when frozen.
2. **Menu Bar Callbacks**: Verify status item menu callbacks (`on_launch_studio`, `on_cleanup_launchpad`, `on_refresh_dock`, `on_quit`) execute without exceptions and correctly invoke underlying core maintenance functions.
3. **Build Script Verification**: Check that `scripts/build_app.sh` exists, has executable permissions (`chmod +x`), and passes shell syntax linting (`bash -n`).
4. **PyInstaller Spec Integrity**: Verify `mac_icon_studio.spec` contains required data mappings (`('web', 'web')`) and target bundle configuration.

### 4.2 Implementation Specification (`tests/test_packaging.py`)

```python
"""
🧪 Automated Packaging & Distribution Test Suite (tests/test_packaging.py)
"""

import os
import sys
import pytest
import subprocess
from unittest.mock import patch, MagicMock

from core.config import get_resource_path
from core.menu_bar import IconStudioMenuBarApp


class TestResourcePathResolution:
    """Test get_resource_path behavior across dev and PyInstaller environments."""

    def test_resource_path_dev_mode(self):
        """In normal dev mode, path should be relative to project root."""
        if hasattr(sys, '_MEIPASS'):
            pytest.skip("Test running inside PyInstaller bundle environment.")
        
        path = get_resource_path("web/index.html")
        assert os.path.isabs(path)
        assert path.endswith(os.path.join("web", "index.html"))
        assert os.path.exists(path)

    def test_resource_path_meipass_mode(self, monkeypatch):
        """In PyInstaller mode, path should resolve using sys._MEIPASS."""
        fake_meipass = "/tmp/fake_meipass_dir"
        monkeypatch.setattr(sys, "_MEIPASS", fake_meipass, raising=False)
        
        path = get_resource_path("web/index.html")
        assert path == os.path.join(fake_meipass, "web/index.html")


class TestMenuBarAppCallbacks:
    """Test menu bar status item action handlers."""

    @pytest.fixture
    def app(self):
        return IconStudioMenuBarApp(port=8999)

    @patch("webbrowser.open")
    def test_on_launch_studio(self, mock_webbrowser, app):
        """Verify Launch Web Studio opens correct local URL."""
        app.on_launch_studio()
        mock_webbrowser.assert_called_once_with("http://127.0.0.1:8999")

    @patch("core.menu_bar.clean_launchpad_ghost_icons", return_value=2)
    @patch("core.menu_bar.clean_orphaned_launchpad_records", return_value=3)
    def test_on_cleanup_launchpad(self, mock_clean_orphans, mock_clean_ghosts, app):
        """Verify 1-click cleanup menu callback triggers cleanup functions."""
        app.on_cleanup_launchpad()
        mock_clean_ghosts.assert_called_once()
        mock_clean_orphans.assert_called_once()

    @patch("core.menu_bar.refresh_mac_cache")
    def test_on_refresh_dock(self, mock_refresh, app):
        """Verify Dock refresh callback triggers cache refresh."""
        app.on_refresh_dock()
        mock_refresh.assert_called_once()

    def test_on_quit_callback(self):
        """Verify quit handler invokes custom shutdown callback."""
        mock_callback = MagicMock()
        app = IconStudioMenuBarApp(port=8999, on_quit_callback=mock_callback)
        
        with patch("sys.exit") as mock_exit:
            app.on_quit()
            mock_callback.assert_called_once()


class TestBuildScriptIntegrity:
    """Verify build script existence, permissions, and syntax."""

    def test_build_script_exists_and_executable(self):
        script_path = os.path.abspath("scripts/build_app.sh")
        assert os.path.exists(script_path), "scripts/build_app.sh does not exist"
        assert os.access(script_path, os.X_OK), "scripts/build_app.sh is not executable"

    def test_build_script_syntax(self):
        script_path = os.path.abspath("scripts/build_app.sh")
        result = subprocess.run(["bash", "-n", script_path], capture_output=True, text=True)
        assert result.returncode == 0, f"Build script syntax error: {result.stderr}"

    def test_spec_file_exists(self):
        spec_path = os.path.abspath("mac_icon_studio.spec")
        assert os.path.exists(spec_path), "mac_icon_studio.spec does not exist"
```

---

## Action Plan & Implementation Checklist for Phase 4

### Step 1: Update Resource Path Handling
- Enhance `get_resource_path()` in `core/config.py`.
- Update `mac_icon_studio.py` to use `get_resource_path("web")` for serving static assets.

### Step 2: Implement Menu Bar Status Item (`core/menu_bar.py`)
- Create `core/menu_bar.py` with `IconStudioMenuBarApp`.
- Connect menu item callbacks (`⚡ Launch Web Studio`, `🧹 1-Click Launchpad Cleanup`, `🔄 Single-Pulse Dock Refresh`, `❌ Quit`).
- Update `mac_icon_studio.py` entry point `main()` to launch HTTP server on background thread and status bar app on main thread.

### Step 3: PyInstaller Spec & Build Automation Script
- Create `mac_icon_studio.spec` with bundle settings and `web/` asset inclusion.
- Create `scripts/build_app.sh` with pre-flight checks, PyInstaller compilation, ad-hoc signing (`codesign`), ZIP packaging, and cache cleanup.

### Step 4: Verification & Test Suite
- Create `tests/test_packaging.py` to cover resource paths, menu callbacks, and build script integrity.
- Run complete test suite: `python3 -m pytest tests/`.
