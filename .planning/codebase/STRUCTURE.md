# 📁 macOS Launchpad Icon Studio & Injector — Codebase Structure

This document describes the directory organization, file roles, module responsibilities, runtime temporary locations, and system dependencies for the `launchpad-ico` repository.

---

## 🌳 Directory Layout

```
/Users/chiio/VSCode/launchpad-ico/
├── .planning/                              # Project planning & codebase maps
│   └── codebase/
│       ├── ARCHITECTURE.md                 # System architecture, data flow & components
│       └── STRUCTURE.md                    # File layout, script roles & dependencies
├── mac_icon_studio.py                      # Web GUI Studio, AGY Engine & Canvas Editor
├── mac_icon_injector.py                    # CLI Script for macOSIcons API & injection
└── PANDUAN_CLEANUP_DAN_INJEKSI_IKON_MACOS.md # Technical documentation & maintenance guide
```

---

## 📄 File & Module Responsibilities

### 1. `mac_icon_studio.py`
* **Type**: Python 3 Script (Executable Web GUI & Server)
* **Lines of Code**: ~1,090 lines
* **Primary Role**: Full-featured browser-based Studio GUI for managing Launchpad app icons, generating custom AI squircle icons, fetching `.icns` files from `macosicons.com`, and applying updates natively.
* **Key Functions & Sub-components**:
  * `ensure_swift_helper()`: Generates `/tmp/launchpad_icon_helper.swift` Cocoa bridge script.
  * `ensure_app_writable(app_path)`: Elevates write permissions (`chmod u+w` / `sudo chown`) for target `.app` bundles.
  * `get_app_icon_png_path(app_path)`: Extracts current application icon as a 256x256 PNG image to `/tmp/mac_icon_cache/` using the Swift helper bridge.
  * `set_app_icon(app_path, icon_path)`: Calls Swift helper to replace application icon via `NSWorkspace.shared.setIcon`.
  * `restore_app_icon(app_path)`: Reverts custom icon back to factory default (`NSWorkspace.shared.setIcon(nil)`).
  * `AGYIconEngine.generate(prompt, app_name, style)`: Generates complete aesthetic design matrix (colors, gradient angles, glass opacity, glyph symbols, border/shadow properties) using Google Antigravity (AGY) SDK integration and smart heuristic rules.
  * `search_macosicons(query_str)`: Queries `https://macosicons.com/api/search` with API key headers.
  * `fetch_best_icon_url(app_name)`: Cleans application names and retrieves best matching `.icns` / `.png` URL.
  * `download_and_inject_from_api(app_path, app_name, do_refresh)`: Downloads icon payload from API and applies it to app bundle.
  * `scan_all_apps()`: Walks `/Applications`, `/System/Applications`, `/System/Applications/Utilities`, and `~/Applications`, detecting running state via `ps -eo comm` and background process traits.
  * `refresh_mac_cache()`: Clears `com.apple.iconservices.store`, `com.apple.dock.iconcache`, resets Launchpad defaults, and restarts `Dock` / `Finder`.
  * `StudioHandler(BaseHTTPRequestHandler)`: Custom HTTP Handler providing REST endpoints:
    * `GET /` or `GET /index.html` ── Serves Web GUI interface (`HTML_UI`).
    * `GET /api/apps` ── Returns JSON array of all scanned applications.
    * `GET /api/icon?path=...` ── Serves cached PNG icon for specific app.
    * `POST /api/agy/generate` ── Triggers AGY AI Engine icon design synthesis.
    * `POST /api/autofetch` ── Fetches & injects `.icns` icon from `macosicons.com`.
    * `POST /api/inject` ── Decodes uploaded Base64 PNG canvas & injects into app bundle.
    * `POST /api/restore` ── Restores original app icon.
    * `POST /api/refresh` ── Triggers Dock & Launchpad cache clear.
  * `HTML_UI`: Embedded HTML5 single-page application featuring responsive glassmorphism CSS, 512x512 High-DPI Canvas editor, Dock preview bar, app search/filter grid, and toast notifications.
  * `main()`: Binds HTTP server to `127.0.0.1:8999` and auto-opens default browser via `webbrowser.open()`.

---

### 2. `mac_icon_injector.py`
* **Type**: Python 3 CLI Utility
* **Lines of Code**: ~239 lines
* **Primary Role**: Lightweight CLI utility for quick Terminal icon management, batch auto-fetching, and cache clearing without launching the Web GUI.
* **Command Syntax & Subcommands**:
  * `python3 mac_icon_injector.py scan`
    Scans `/Applications` and `~/Applications` and prints list of detected applications.
  * `python3 mac_icon_injector.py autofetch <app_name|all>`
    Auto-fetches and injects `.icns` icons from `macosicons.com` API for a single app or all apps.
  * `python3 mac_icon_injector.py inject <app_path> <icon_path>`
    Injects a specific local `.icns` or `.png` icon into the target `.app` bundle.
  * `python3 mac_icon_injector.py restore <app_path_or_all>`
    Restores default icon for specified app bundle or all apps.
  * `python3 mac_icon_injector.py refresh`
    Flushes macOS icon caches and restarts Dock & Finder.

---

### 3. `PANDUAN_CLEANUP_DAN_INJEKSI_IKON_MACOS.md`
* **Type**: Markdown Technical Documentation
* **Primary Role**: User manual and technical reference for macOS maintenance, ghost icon troubleshooting, and tool usage.
* **Sections**:
  1. **File Cleanup**: Safe removal paths for orphaned `Application Support` and `Containers` directories (e.g. FluidAudio, Adobe Dunamis, Topaz Labs, Capture One, reels-maker-one).
  2. **Launchpad Ghost Icon Diagnosis**: SQLite database deletion queries for ghost apps (e.g., "Shuffle" app ghost records in `com.apple.dock.launchpad/db/db`).
  3. **Claude Code URL Handler**: Technical rationale for background protocol handlers (`LSBackgroundOnly = true`).
  4. **macOSIcons Studio & AGY Editor Usage**: Browser GUI startup guide and feature summary.
  5. **CLI macOSIcons Injector Usage**: Terminal command cheat sheet.

---

## ⚡ System & Temporary Runtime Artifacts

During execution, the tools interact with the following temporary system locations:

| Path / Pattern | Created By | Purpose |
| :--- | :--- | :--- |
| `/tmp/launchpad_icon_helper.swift` | `mac_icon_studio.py` | Transient Swift source code compiled on-the-fly by `swift` to interact with AppKit `NSWorkspace`. |
| `/tmp/launchpad_icon_helper_cli.swift` | `mac_icon_injector.py` | Transient Swift helper script for CLI operations. |
| `/tmp/mac_icon_cache/` | `mac_icon_studio.py` | Cache directory holding extracted application icon PNG previews (`{md5_hash}.png`). |
| `/tmp/dl_icon_<hash>.<ext>` | `mac_icon_studio.py` / `mac_icon_injector.py` | Temporary download location for icons fetched from `macosicons.com`. |
| `/tmp/uploaded_icon.png` | `mac_icon_studio.py` | Temporary file for Base64 canvas icons prior to injection. |
| `~/Library/Caches/com.apple.iconservices.store` | System Cache | System icon service cache (purged during `refresh`). |
| `~/Library/Caches/com.apple.dock.iconcache` | System Cache | Dock icon cache (purged during `refresh`). |

---

## 🛠️ Environment Dependencies

* **Runtime Environment**: macOS (Darwin 20.0+) with Python 3.8+.
* **Compilers & Tools**: `swift` CLI interpreter (provided out-of-the-box by macOS Xcode Command Line Tools).
* **Native Frameworks**: Apple AppKit (`NSWorkspace`, `NSImage`, `NSBitmapImageRep`).
* **Python Standard Libraries**: `os`, `sys`, `json`, `glob`, `random`, `base64`, `hashlib`, `urllib`, `ssl`, `subprocess`, `webbrowser`, `http.server`.
* **Optional SDK**: `google.antigravity` (Google Antigravity SDK for enhanced AI agent prompt processing; falls back gracefully to smart heuristic rules if not present).
* **External APIs**: `https://macosicons.com/api/search` (macOSIcons REST API with developer API key).
