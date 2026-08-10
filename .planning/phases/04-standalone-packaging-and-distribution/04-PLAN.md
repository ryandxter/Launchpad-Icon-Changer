# Phase 4: Standalone Packaging & Distribution — Execution Plan

**File Path**: [`.planning/phases/04-standalone-packaging-and-distribution/04-PLAN.md`](file:///Users/chiio/VSCode/launchpad-ico/.planning/phases/04-standalone-packaging-and-distribution/04-PLAN.md)  
**Created At**: 2026-08-10  
**Phase**: Phase 4 — Standalone Packaging & Distribution  
**Author**: `gsd-planner`  

---

## Overview & Plan Objectives

Phase 4 completes the development lifecycle of **launchpad-ico** by building a standalone **macOS App Bundle** (`macOS Icon Studio.app`), adding a native **macOS Menu Bar Status Item** for 1-click icon customization and Launchpad DB cleanup, establishing automated PyInstaller build scripts, updating entry points for background HTTP server + Cocoa main thread tray app execution, and implementing comprehensive verification testing.

Key technical enhancements include:
1. **Dynamic Resource Path Resolution & Containment Guard (`core/config.py`)**: Implement `get_resource_path()` supporting both local workspace execution and frozen PyInstaller bundle runtime (`sys._MEIPASS`) with path containment validation.
2. **macOS Menu Bar Status Item (`core/menu_bar.py`)**: Implement system tray application (`LaunchpadTrayApp`) providing options for launching Web Studio GUI, 1-Click Launchpad cleanup, single-pulse Dock refresh, and clean application exit.
3. **App Studio Entry Point Refactoring (`mac_icon_studio.py`)**: Update `mac_icon_studio.py` to use `get_resource_path("web")` for static asset delivery and update `main()` to launch `HTTPServer` on a background daemon thread while running Cocoa menu bar status item loop on the main thread.
4. **PyInstaller Specification (`launchpad_ico.spec`)**: Configure standalone App Bundle manifest bundling static frontend assets (`web/`), core modules, hidden imports, Cocoa framework dependencies, and macOS App metadata for `macOS Icon Studio.app`.
5. **Automated Build & Release Packaging (`scripts/build_app.sh`)**: Create executable build automation script compiling PyInstaller bundle, applying ad-hoc codesigning (`codesign`), packaging release ZIP archive (`macOS-Icon-Studio-v1.0.0.zip`), and performing post-build cache cleanup.
6. **Comprehensive Packaging Test Suite (`tests/test_packaging.py`)**: Implement pytest suite verifying resource path resolution, tray menu callbacks, spec structure, build script syntax/permissions, and 100% full project test suite pass rate.

---

## Target Package Architecture & Summary of File Changes

```
/Users/chiio/VSCode/launchpad-ico/
├── core/
│   ├── config.py               # [MODIFY] Add get_resource_path() helper with containment guard for sys._MEIPASS resolution
│   └── menu_bar.py             # [CREATE] macOS system tray status item app with Web GUI launcher & 1-click actions
├── mac_icon_studio.py          # [MODIFY] Update BASE_DIR/WEB_DIR with get_resource_path(), launch HTTP server on daemon thread + tray app on main thread
├── launchpad_ico.spec          # [CREATE] PyInstaller specification file for macOS Icon Studio.app bundle
├── scripts/
│   └── build_app.sh            # [CREATE] Executable build script for PyInstaller compilation, codesign & release ZIP creation
└── tests/
    └── test_packaging.py       # [CREATE] Comprehensive test suite for packaging, spec structure, tray callbacks & build script
```

---

## Phase 4 Task Breakdown

### Task 1: Menu Bar Status Item Implementation & Entry Point Hardening (`core/menu_bar.py`, `core/config.py`, `mac_icon_studio.py`)

**Target Files**:
- `core/config.py` (modify)
- `core/menu_bar.py` (create)
- `mac_icon_studio.py` (modify)

**Detailed Instructions**:

1. Update `core/config.py`:
   - Implement `get_resource_path(relative_path: str = "") -> str`:
     - Base directory: Check if `getattr(sys, 'frozen', False)` is true and `hasattr(sys, '_MEIPASS')`:
       - Use `sys._MEIPASS` (PyInstaller temporary extraction folder).
       - Otherwise use `BASE_DIR` (local workspace directory).
     - Resolve target path `os.path.normpath(os.path.join(base, relative_path))`.
     - Perform containment check: Verify `target_path` starts with `os.path.abspath(base)`.
     - Return verified absolute path string.

2. Create `core/menu_bar.py`:
   - Define class `LaunchpadTrayApp`:
     - System Tray Title: Set title to `"🎨 Studio"`.
     - Menu Items & Callback Handlers:
       - `⚡ Launch Web Studio GUI` (`on_launch_web_gui`): Opens `http://127.0.0.1:8999` in default browser (`webbrowser.open`).
       - `🧹 1-Click Launchpad Cleanup` (`on_cleanup_launchpad`): Calls `core.mac_utils.clean_launchpad_ghost_icons()` and `core.mac_utils.clean_orphaned_launchpad_records()`.
       - `🔄 Refresh Dock` (`on_refresh_dock`): Calls `core.mac_utils.refresh_mac_cache()`.
       - `❌ Quit` (`on_quit`): Cleanly terminates background HTTP server and quits tray application.
     - Add helper `run_menu_bar_app(standalone: bool = False)` to initiate system tray loop.

3. Update `mac_icon_studio.py`:
   - Update global static paths: Set `WEB_DIR = get_resource_path("web")`.
   - Update `main()` entry point:
     - Check `--no-tray` CLI flag.
     - If tray enabled (default):
       - Start `HTTPServer` on background daemon thread (`threading.Thread(target=httpd.serve_forever, daemon=True)`).
       - Run `run_menu_bar_app()` on the main thread (satisfying Cocoa GUI main thread requirements).
     - If `--no-tray` passed: Run `httpd.serve_forever()` directly on main thread.

**Verification Command**:
```bash
python3 -m py_compile core/config.py core/menu_bar.py mac_icon_studio.py
```

**Acceptance Criteria**:
- [x] `get_resource_path()` resolves `sys._MEIPASS` in frozen mode and workspace paths in dev mode with containment verification.
- [x] `core/menu_bar.py` status item app supports Launch Web Studio, 1-Click Cleanup, Dock Refresh, and Quit callbacks.
- [x] `mac_icon_studio.py` serves assets from `get_resource_path("web")` and runs HTTP server in background + tray on main thread.

---

### Task 2: PyInstaller Spec & Build Automation Script (`launchpad_ico.spec` & `scripts/build_app.sh`)

**Target Files**:
- `launchpad_ico.spec` (create)
- `scripts/build_app.sh` (create)

**Detailed Instructions**:

1. Create `launchpad_ico.spec`:
   - Define PyInstaller `Analysis`:
     - Entry script: `mac_icon_studio.py`
     - Datas: `[('web', 'web')]` (bundles HTML5/CSS3/JS frontend static assets).
     - Hidden Imports: `core`, `core.bridge`, `core.mac_utils`, `core.agy_engine`, `core.api_client`, `core.config`, `core.menu_bar`, `rumps`, `AppKit`, `Foundation`, `objc`, `sqlite3`, `urllib.request`, `json`, `webbrowser`, `threading`.
   - Define `PYZ`, `EXE`, and `BUNDLE`:
     - Bundle Name: `macOS Icon Studio.app`
     - Target Executable Name: `launchpad-ico`
     - Bundle Info Plist configuration:
       - `CFBundleName`: `"macOS Icon Studio"`
       - `CFBundleDisplayName`: `"macOS Icon Studio"`
       - `CFBundleIdentifier`: `"com.launchpadico.macosiconstudio"`
       - `CFBundleVersion`: `"1.0.0"`
       - `CFBundleShortVersionString`: `"1.0.0"`
       - `LSUIElement`: `"1"` (Agent app mode allowing menu bar status item without Dock icon if desired).

2. Create `scripts/build_app.sh`:
   - Add bash preamble (`set -euo pipefail`).
   - Step 1: Pre-flight check running `pytest tests/ -v`.
   - Step 2: Run PyInstaller build: `pyinstaller --clean launchpad_ico.spec`.
   - Step 3: Perform ad-hoc code signing on generated app bundle:
     `codesign --force --deep --options runtime -s - "dist/macOS Icon Studio.app"`
   - Step 4: Package release archive `macOS-Icon-Studio-v1.0.0.zip`:
     `cd dist && zip -r ../macOS-Icon-Studio-v1.0.0.zip "macOS Icon Studio.app"`
   - Step 5: Execute mandatory post-build cache cleanup purging `build/`, `.pytest_cache`, `__pycache__`, and `*.pyc`.
   - Make script executable (`chmod +x scripts/build_app.sh`).

**Verification Command**:
```bash
bash -n scripts/build_app.sh
```

**Acceptance Criteria**:
- [x] `launchpad_ico.spec` configures static asset bundling (`web:web`), hidden imports, and App Bundle metadata (`macOS Icon Studio.app`).
- [x] `scripts/build_app.sh` is executable (`chmod +x`), passes `bash -n` syntax check, performs codesign, creates release ZIP, and executes post-build cache cleanup.

---

### Task 3: Pytest Verification & Release Test Suite (`tests/test_packaging.py`)

**Target Files**:
- `tests/test_packaging.py` (create)

**Detailed Instructions**:

1. Implement Pytest Suite in `tests/test_packaging.py`:
   - `test_get_resource_path_dev_mode()`: Validates `get_resource_path("web")` returns existing `web/` directory path in development mode.
   - `test_get_resource_path_frozen_mode(monkeypatch, tmp_path)`: Monkeypatches `sys.frozen = True` and `sys._MEIPASS = tmp_path`, asserting path is resolved under `_MEIPASS`.
   - `test_get_resource_path_traversal_containment()`: Asserts path traversal attempts outside base path raise `ValueError` or return safe base path.
   - `test_menu_bar_callbacks()`: Mocks `webbrowser.open`, `clean_launchpad_ghost_icons`, `clean_orphaned_launchpad_records`, and `refresh_mac_cache`, verifying tray menu action callbacks.
   - `test_pyinstaller_spec_structure()`: Reads `launchpad_ico.spec` and verifies presence of `web` datas, `macOS Icon Studio.app` bundle name, and hidden imports.
   - `test_build_script_integrity()`: Verifies `scripts/build_app.sh` exists, is executable (`os.access(X_OK)`), and passes `bash -n` syntax check.

2. Full Regression Test Run:
   - Execute complete test suite verifying 100% pass rate across all project tests (`tests/test_config.py`, `tests/test_bridge.py`, `tests/test_mac_utils.py`, `tests/test_api_client.py`, `tests/test_cli.py`, `tests/test_studio_server.py`, `tests/test_agy_engine.py`, `tests/test_gui_playwright.py`, `tests/test_launchpad_db.py`, `tests/test_packaging.py`).

**Verification Command**:
```bash
pytest tests/test_packaging.py -v && pytest tests/ -v
```

**Acceptance Criteria**:
- [x] All packaging and resource path tests in `tests/test_packaging.py` pass.
- [x] 100% of project unit and integration tests pass (125+ passing tests).

---

## Execution Command Summary

| Phase Step | Command Line | Expected Outcome |
|------------|--------------|------------------|
| Task 1 Syntax | `python3 -m py_compile core/config.py core/menu_bar.py mac_icon_studio.py` | Compilation succeeds (exit code 0) |
| Task 2 Syntax | `bash -n scripts/build_app.sh` | Shell syntax check passes |
| Task 3 Tests | `pytest tests/test_packaging.py -v` | All packaging unit tests pass |
| Full Regression | `pytest tests/ -v` | All 125+ tests pass cleanly (100% pass rate) |
| Build Execution | `./scripts/build_app.sh` | Creates `dist/macOS Icon Studio.app` & `macOS-Icon-Studio-v1.0.0.zip` |
