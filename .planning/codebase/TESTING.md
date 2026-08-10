# Testing State & Strategy

This document outlines the testing state, manual verification procedures, mock requirements for macOS-specific tools, and recommended testing architecture for **macOS Launchpad Icon Studio & Injector (`launchpad-ico`)**.

---

## 1. Current Testing State & Coverage

* **Automated Unit Tests**: None (0 unit tests present in codebase).
* **Automated Test Coverage**: 0%.
* **Test Runner / Framework**: None configured (no `pytest`, `unittest`, or `XCTest` suite).
* **Primary Verification Model**: Manual execution via CLI and interactive manual browser testing against a live macOS environment.

---

## 2. Manual Testing Procedures

Because the suite interfaces directly with macOS AppKit APIs and the local macOS Dock/Launchpad process, manual testing is currently performed directly on macOS.

### A. CLI Manual Verification (`mac_icon_injector.py`)

1. **Application Scanning Test**:
   ```bash
   python3 mac_icon_injector.py scan
   ```
   * **Expected Outcome**: Outputs total count and formatted list of all `.app` bundles discovered under `/Applications` and `~/Applications`.

2. **Auto-Fetch & Inject Test (Single App)**:
   ```bash
   python3 mac_icon_injector.py autofetch "Visual Studio Code"
   ```
   * **Expected Outcome**: Queries macOSIcons API, selects best `.icns` URL, downloads to `/tmp`, executes Swift helper `set_icon`, updates icon, and purges Dock cache.

3. **Batch Auto-Fetch Test (All Apps)**:
   ```bash
   python3 mac_icon_injector.py autofetch all
   ```
   * **Expected Outcome**: Iterates through all non-system apps, downloads matching `.icns` icons sequentially without intermediate Dock restarts, and executes single `killall Dock Finder` at completion.

4. **Manual Injection Test**:
   ```bash
   python3 mac_icon_injector.py inject "/Applications/TextEdit.app" "/path/to/custom.icns"
   ```
   * **Expected Outcome**: Sets specified icon for target app bundle and refreshes Launchpad.

5. **Icon Restoration Test**:
   ```bash
   python3 mac_icon_injector.py restore "TextEdit"
   # Or restore all:
   python3 mac_icon_injector.py restore all
   ```
   * **Expected Outcome**: Passes `nil` to `NSWorkspace.shared.setIcon`, reverting bundle icon to default system icon.

6. **Cache Refresh Test**:
   ```bash
   python3 mac_icon_injector.py refresh
   ```
   * **Expected Outcome**: Removes cache files in `~/Library/Caches/` and restarts Dock and Finder.

---

### B. Web GUI Manual Verification (`mac_icon_studio.py`)

1. **Server Startup & Browser Launch**:
   ```bash
   python3 mac_icon_studio.py
   ```
   * **Expected Outcome**: HTTP Server starts on `http://localhost:8999` and automatically opens system browser.

2. **API Endpoint Functionality**:
   * `GET /api/apps`: Returns JSON array of all scanned apps with `name`, `path`, `isSystem`, `isRunning`, `isBackground`.
   * `GET /api/icon?path=<app_path>`: Converts app icon to 256x256 PNG via Swift helper `get_icon` and returns `image/png` stream.
   * `POST /api/agy/generate`: Receives prompt & style, returns AGY engine visual specification JSON.
   * `POST /api/inject`: Receives base64 PNG data and target app path, decodes image to `/tmp/uploaded_icon.png`, and injects via Swift helper.
   * `POST /api/restore`: Reverts icon to original bundle state.
   * `POST /api/refresh`: Purges Dock & icon caches.

3. **Canvas Editor Live Preview**:
   * Changing gradient pickers (`editorBg1`, `editorBg2`), glyph symbol, or font color triggers immediate 512x512 squircle redraw on HTML5 Canvas and updates live Dock preview image.

---

## 3. Mock Requirements for macOS-Specific Dependencies

To enable automated testing (e.g. running pytest on Linux or headless CI environments), the following platform dependencies must be mocked:

### 1. Swift Cocoa / AppKit Subprocess Calls
* **Target Calls**: `subprocess.run(["swift", SWIFT_HELPER_PATH, "set_icon", ...])`, `get_icon`, `restore_icon`.
* **Mock Requirement**: Mock `subprocess.run` to return a `CompletedProcess` object with stdout set to `"SUCCESS"`, `"FAILED"`, or `"FAILED_CONVERT"`.
* **Example Mock (pytest / unittest.mock)**:
  ```python
  from unittest.mock import patch, MagicMock

  @patch("subprocess.run")
  def test_set_app_icon_success(mock_run):
      mock_run.return_value = MagicMock(stdout="SUCCESS", returncode=0)
      assert set_app_icon("/Applications/Test.app", "/tmp/icon.png") is True
  ```

### 2. External Network API (`macOSIcons API`)
* **Target Calls**: `urllib.request.urlopen` requests to `https://macosicons.com/api/search`.
* **Mock Requirement**: Mock `urlopen` response context manager to return synthetic JSON responses containing `hits` arrays with sample `icnsUrl` values.

### 3. macOS System Filesystem & Commands
* **Target Directories**: `/Applications`, `/System/Applications`, `~/Applications`, `~/Library/Caches/...`.
* **Target Commands**: `chmod`, `sudo chown`, `defaults write com.apple.dock ResetLaunchPad`, `killall Dock Finder`, `ps -eo comm`.
* **Mock Requirement**: Use `pyfakefs` or standard `unittest.mock.patch` for `os.path.exists`, `os.walk`, `os.access`, and `subprocess.getoutput`.

### 4. Google Antigravity SDK (`google.antigravity`)
* **Mock Requirement**: Mock `import google.antigravity` to test both `AGY_AVAILABLE = True` and fallback `AGY_AVAILABLE = False` execution paths.

---

## 4. Recommended Automated Testing Roadmap

To establish automated test coverage, the following structure is recommended for addition to the project:

```
/Users/chiio/VSCode/launchpad-ico/
├── tests/
│   ├── conftest.py                   # Pytest fixtures for mock subprocess & API responses
│   ├── test_mac_icon_injector.py     # Unit tests for CLI functions, search, and injection
│   └── test_mac_icon_studio.py       # Unit tests for AGYIconEngine, scanner, and HTTP endpoints
```

### Proposed Key Test Cases:
1. `test_search_macosicons_fallback`: Verify search fallback logic (full name ➔ first word ➔ random query keyword).
2. `test_ensure_app_writable`: Verify `chmod` and `chown` subprocess invocation when `os.access(..., W_OK)` is False.
3. `test_agy_icon_engine_style_presets`: Verify `AGYIconEngine.generate` returns valid visual tokens for all style options (`3D Glassmorphism`, `Cyberpunk Neon`, etc.).
4. `test_studio_handler_api_routes`: Test `StudioHandler` HTTP POST and GET routes using `urllib` or `requests` test client.
