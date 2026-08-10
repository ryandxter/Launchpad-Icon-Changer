# Codebase Conventions & Standards

This document establishes the code conventions, architectural patterns, styling standards, and error handling guidelines for **macOS Launchpad Icon Studio & Injector (`launchpad-ico`)**.

---

## 1. Architectural Overview & File Structure

The project is a lightweight, specialized macOS utility suite for scanning Applications, querying icon assets, generating custom squircle icons via AI, and injecting icons into macOS `.app` bundles using native Cocoa APIs.

```
/Users/chiio/VSCode/launchpad-ico/
├── mac_icon_studio.py                    # Web GUI Studio, HTTP Server, AGY AI Generator & Canvas Editor
├── mac_icon_injector.py                  # Standalone CLI Script for macOSIcons API & injection
└── PANDUAN_CLEANUP_DAN_INJEKSI_IKON_MACOS.md # Maintenance, cleanup, and injection guide
```

### Key Architectural Characteristics:
* **Native macOS Cocoa Integration**: Uses dynamically generated Swift helper scripts (`SWIFT_HELPER_CODE`) written to `/tmp/` and invoked via `subprocess.run(["swift", ...])` to call `AppKit`'s `NSWorkspace.shared.setIcon(_:forFile:options:)` and `NSWorkspace.shared.icon(forFile:)`.
* **Zero Heavy External Dependencies**: Built using standard Python standard libraries (`http.server`, `urllib.request`, `subprocess`, `hashlib`, `json`, `ssl`, `base64`) with optional runtime integration for **Google Antigravity (`google.antigravity`) SDK**.
* **Embedded Single-File Web Application**: `mac_icon_studio.py` embeds a complete single-page Web GUI (`HTML_UI`) rendered via Python's built-in `HTTPServer` on port `8999`.

---

## 2. Naming Conventions

### Python Code
* **Functions & Methods**: Use `snake_case` describing action and intent.
  * Examples: `ensure_swift_helper()`, `get_app_icon_png_path()`, `set_app_icon()`, `restore_app_icon()`, `search_macosicons()`, `fetch_best_icon_url()`, `download_and_inject_from_api()`, `scan_all_apps()`, `refresh_mac_cache()`.
* **Classes**: Use `PascalCase`.
  * Examples: `AGYIconEngine`, `StudioHandler`.
* **Global Constants**: Use `UPPER_SNAKE_CASE`.
  * Examples: `PORT`, `CACHE_DIR`, `API_KEY`, `SWIFT_HELPER_CODE`, `SWIFT_HELPER_PATH`, `AGY_AVAILABLE`.
* **Variables**: Use `snake_case`.
  * Examples: `app_path`, `icon_path`, `clean_name`, `temp_download_path`, `seen_paths`.

### JavaScript (Embedded Web GUI)
* **Functions & Variables**: Use `camelCase`.
  * Examples: `switchTab`, `fetchApps`, `populateEditorSelect`, `updateEditorTarget`, `runAGYEngine`, `drawCanvas`, `injectCanvasToApp`, `downloadCanvasPNG`, `autoFetchSingleApp`, `autoFetchAllApps`, `restoreIcon`, `refreshCache`, `showToast`.

### Swift Helper Code
* **Variables & Arguments**: Use `camelCase`.
  * Examples: `appPath`, `iconPath`, `outputPath`, `img`, `tiff`, `bitmap`.

---

## 3. Styling & Visual Design System

*Note: The project uses an embedded HTML5/CSS3 Web GUI and Canvas API instead of PySide6/QSS.*

### Web GUI Design System Tokens:
* **Color Palette & Glassmorphism**:
  * `--bg`: `#090a10` (Dark Space background)
  * `--card-bg`: `rgba(20, 24, 38, 0.75)` with `backdrop-filter: blur(15px)`
  * `--card-border`: `rgba(255, 255, 255, 0.08)`
  * `--card-hover`: `rgba(32, 38, 58, 0.85)`
  * `--accent`: `#6366f1` (Indigo)
  * `--accent-gradient`: `linear-gradient(135deg, #6366f1 0%, #a855f7 50%, #ec4899 100%)`
  * `--agy-gradient`: `linear-gradient(135deg, #3b82f6 0%, #8b5cf6 50%, #d946ef 100%)`
* **Typography**:
  * Sans-serif UI: `'Plus Jakarta Sans'`, system-ui, `-apple-system`, sans-serif.
  * Monospace / Code: `'JetBrains Mono'`, monospace.
* **macOS Squircle Canvas Guidelines**:
  * Resolution: `512x512` pixels high-DPI canvas.
  * Corner Radius: Quadratic curve with corner radius `r = 110`.
  * Linear Gradient: 135-degree or vertical angle with dual-color palette (`bgColor1` ➔ `bgColor2`).
  * Glass Shine Overlay: Radial top-to-bottom white specular linear gradient (`rgba(255,255,255,0.3)` to `transparent`).
  * Glyph Symbol Rendering: Font `bold 220px "Plus Jakarta Sans"`, centered alignment (`textAlign = 'center'`, `textBaseline = 'middle'`) with ambient shadow (`shadowBlur = 20`, `shadowColor = rgba(0,0,0,0.5)`).

---

## 4. Docstrings, Typing & Code Documentation

### Docstrings
* Top-level module docstrings use triple-quote blocks with title, emoji, file directory, and feature summary.
  ```python
  """
  💎 macOS Launchpad Icon Studio & Editor with AGY Engine
  Directory: /Users/chiio/VSCode/launchpad-ico/mac_icon_studio.py
  """
  ```
* Class method docstrings explain purpose and parameter expectations.

### Type Annotations
* Functions in the codebase currently use implicit dynamic typing without explicit PEP 484 type hints (e.g. `def set_app_icon(app_path, icon_path):`).
* Return values follow consistent types: `bool` for success status, `(bool, str)` tuples for (success, message), or lists/dictionaries for query results.

---

## 5. Logging & Terminal Output Conventions

Terminal logging uses explicit emoji prefixes for rapid visual feedback during execution:

| Emoji | Category / Meaning | Example Log Message |
| :--- | :--- | :--- |
| `✅` | Success / Completion | `print("✅ Google Antigravity (AGY) SDK successfully loaded!")` |
| `⚠️` | Warning / Non-fatal issue | `print(f"⚠️ Google Antigravity SDK load notice: {e}")` |
| `❌` | Error / Failure | `print(f"❌ Tidak ada ikon ditemukan untuk '{app_name}'.")` |
| `⚡` | Action / Cache Reset | `print("⚡ Mereset cache Dock & Launchpad...")` |
| `🤖` | AI AGY Engine Operation | `print(f"🤖 AGY Engine processing prompt: '{prompt}'...")` |
| `🔎` | Scan Discovery | `print(f"🔎 Ditemukan {len(apps)} aplikasi:")` |

### HTTP Access Log Suppression
In `mac_icon_studio.py`, standard `BaseHTTPRequestHandler` access logs are suppressed to maintain clean console output:
```python
class StudioHandler(BaseHTTPRequestHandler):
    def log_message(self, format, *args):
        pass  # Suppress verbose HTTP server log lines
```

---

## 6. Error Handling & Exception Management Patterns

1. **Broad Exception Guards for Subprocess & Network Operations**:
   Network requests (`urllib.request.urlopen`) and external subprocess calls (`subprocess.run`) are wrapped in `try...except Exception` blocks to prevent script crashes on network failure or platform incompatibility.
   ```python
   try:
       res = subprocess.run(["swift", SWIFT_HELPER_PATH, "set_icon", app_path, icon_path], capture_output=True, text=True, timeout=5)
       return res.stdout.strip() == "SUCCESS"
   except Exception:
       return False
   ```

2. **Automated Permission Remediation**:
   Before modifying a macOS `.app` bundle icon, `ensure_app_writable(app_path)` checks `os.access(app_path, os.W_OK)`. If read-only, it attempts permission remediation using `chmod -R u+w` and `sudo chown -R user:admin`.

3. **Subprocess Timeout Enforcement**:
   All Swift subprocess execution calls enforce strict timeouts (`timeout=5` or `timeout=12`) to prevent hangs during Cocoa API execution.

4. **SSL Bypass for External API Fetch**:
   `search_macosicons` creates an unverified SSL context (`ssl.CERT_NONE`) to ensure uninterrupted fetching when connecting to external APIs across varied local network configurations.

---

## 7. CLI Argument Parsing & Command Structure

`mac_icon_injector.py` implements a straightforward CLI interface using `sys.argv` positional argument indexing:

```python
if len(sys.argv) < 2:
    # Print usage help and exit(1)
```

### Supported Commands:
* `scan`: Lists all discovered `.app` bundles in `/Applications` and `~/Applications`.
* `autofetch <target|all>`: Queries macOSIcons API, downloads the best `.icns`/`.png`, injects the icon, and refreshes the cache.
* `inject <app_path> <icon_path>`: Injects a specific local icon file into an application.
* `restore <target|all>`: Reverts the application icon to its original default bundle state.
* `refresh`: Clears macOS Dock & Launchpad icon caches and restarts Dock/Finder services.
