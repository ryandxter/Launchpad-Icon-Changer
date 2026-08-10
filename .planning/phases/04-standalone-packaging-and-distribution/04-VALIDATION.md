# Phase 4: Standalone Packaging & Distribution — Validation Strategy

**File Path**: [`.planning/phases/04-standalone-packaging-and-distribution/04-VALIDATION.md`](file:///Users/chiio/VSCode/launchpad-ico/.planning/phases/04-standalone-packaging-and-distribution/04-VALIDATION.md)  
**Created At**: 2026-08-10  
**Phase**: Phase 4 — Standalone Packaging & Distribution  

---

## 1. Validation Architecture & Test Suite Map

### Automated Test Coverage Target
- **Target Framework**: `pytest`
- **Target Location**: `tests/test_packaging.py`
- **Pass Rate Gate**: 100% test pass rate across the full project test suite
- **Coverage Target**: 100% coverage on resource path resolution, menu bar callbacks, PyInstaller spec structure, and build script validation

| Test Module | Coverage Domain | Key Assertion / Verification |
| :--- | :--- | :--- |
| `tests/test_packaging.py` | `core/config.py` | Validates `get_resource_path()` resolves correctly both in development mode and frozen PyInstaller bundle mode (`sys._MEIPASS`). |
| `tests/test_packaging.py` | `core/menu_bar.py` | Verifies `LaunchpadTrayApp` menu item callback dispatches (`on_launch_web_gui`, `on_cleanup_launchpad`, `on_refresh_dock`, `on_quit`). |
| `tests/test_packaging.py` | `launchpad_ico.spec` | Validates PyInstaller spec file existence, entrypoint (`mac_icon_studio.py`), static `web/` data bundling, and App Bundle configuration (`macOS Icon Studio.app`). |
| `tests/test_packaging.py` | `scripts/build_app.sh` | Asserts build script exists, has executable permissions (`+x`), passes `bash -n` syntax check, and contains codesign + ZIP release steps. |
| `tests/test_packaging.py` | `mac_icon_studio.py` / `core/menu_bar.py` | Asserts tray app can trigger Web GUI HTTP server startup on localhost port 8999 cleanly without port conflicts. |

---

## 2. Security & Compliance Gates (`/gsd-secure-phase`)

- [ ] **Localhost Interface Binding**: Menu Bar Web GUI launcher strictly targets `http://127.0.0.1:8999`, keeping internal studio interfaces private.
- [ ] **Ad-hoc Codesign Verification**: `scripts/build_app.sh` applies ad-hoc codesigning (`codesign --deep --force --options runtime -s - "dist/macOS Icon Studio.app"`) to avoid macOS Gatekeeper blocking execution.
- [ ] **Resource Path Traversal Protection**: `get_resource_path()` safely sanitizes relative paths against base directories (`sys._MEIPASS` or project root), preventing path traversal outside bundle boundaries.
- [ ] **Clean Thread & Server Shutdown**: Menu bar tray `Quit` action cleanly stops background HTTP server threads and tray event loop without leaving zombie processes.
- [ ] **Mandatory Build Cache Cleanup**: Build script and milestone completion procedures purge temporary build caches (`build/`, `*.egg-info`, `__pycache__`, `.pytest_cache`), preserving only clean release binaries and zip archives.

---

## 3. Packaging & Functional Gates

- [ ] **Native macOS Menu Bar Tray**: `core/menu_bar.py` instantiates macOS system tray menu bar item with options for Web Studio launch, 1-Click Launchpad cleanup, Dock refresh, and Quit.
- [ ] **Bundled Static Web Assets**: `launchpad_ico.spec` bundles `web/index.html`, `web/styles.css`, `web/app.js`, and `web/playground.js` via `--add-data "web:web"`.
- [ ] **Standalone App Bundle Creation**: `scripts/build_app.sh` compiles standalone `dist/macOS Icon Studio.app` and release archive `dist/macOS-Icon-Studio-v1.0.0.zip`.
- [ ] **100% Pytest Suite Pass**: Full pytest test suite across `tests/` passes with zero failures or errors.

---

## 4. Verification Execution Commands

```bash
# 1. Run packaging test suite
pytest tests/test_packaging.py -v

# 2. Verify 100% pass rate across all project tests
pytest tests/ -v

# 3. Validate bash build script syntax
bash -n scripts/build_app.sh

# 4. Verify Python syntax compilation for core modules and test files
python3 -m py_compile core/menu_bar.py core/config.py tests/test_packaging.py

# 5. Dry run PyInstaller spec file compilation (if pyinstaller available)
pyinstaller --nobuild launchpad_ico.spec
```
