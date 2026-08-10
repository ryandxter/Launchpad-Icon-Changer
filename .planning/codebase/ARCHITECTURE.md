# 📐 macOS Launchpad Icon Studio & Injector — System Architecture

This document details the system architecture, core components, data flows, design patterns, and entry points for the `launchpad-ico` codebase.

---

## 🔍 System Overview

The **macOS Launchpad Icon Studio & Injector** suite is a native macOS application icon management, AI synthesis, and injection toolkit. It allows users to scan installed macOS applications (`.app`), fetch high-quality `.icns` / `.png` replacement icons from the `macosicons.com` REST API, programmatically inject or restore icons using Apple's Cocoa `NSWorkspace` API via an embedded Swift helper bridge, design custom squircle icons using Google Antigravity (AGY) AI Engine, and clean up system/Launchpad caches and orphaned files.

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                          User Interfaces                                    │
│  ┌─────────────────────────────────────┐   ┌─────────────────────────────┐  │
│  │   mac_icon_studio.py (Web GUI)      │   │  mac_icon_injector.py (CLI) │  │
│  │   http://localhost:8999             │   │  Terminal Subcommands       │  │
│  └──────────────────┬──────────────────┘   └──────────────┬──────────────┘  │
└─────────────────────┼─────────────────────────────────────┼─────────────────┘
                      │                                     │
┌─────────────────────▼─────────────────────────────────────▼─────────────────┐
│                      Python Core Services & Engines                         │
│  ┌───────────────────────┐  ┌─────────────────────┐  ┌───────────────────┐  │
│  │  AGY AI Icon Engine   │  │ macOSIcons REST API │  │  App Scanner &    │  │
│  │  (Design Synthesis)   │  │ Integration         │  │  Cache Management │  │
│  └───────────────────────┘  └─────────────────────┘  └───────────────────┘  │
└─────────────────────────────────────┬───────────────────────────────────────┘
                                      │
┌─────────────────────────────────────▼───────────────────────────────────────┐
│                      macOS Native Integration Bridge                        │
│  ┌───────────────────────────────────────────────────────────────────────┐  │
│  │  Swift Helper Bridge (/tmp/launchpad_icon_helper.swift)               │  │
│  │  AppKit NSWorkspace.shared (setIcon / icon(forFile:))                  │  │
│  └───────────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────┬───────────────────────────────────────┘
                                      │
┌─────────────────────────────────────▼───────────────────────────────────────┐
│                       macOS Operating System Layer                          │
│  ┌─────────────────────┐   ┌────────────────────┐   ┌────────────────────┐  │
│  │ /Applications &     │   │ Launchpad SQLite   │   │ Dock / Finder      │  │
│  │ ~/Applications      │   │ Database & Caches   │   │ Processes          │  │
│  └─────────────────────┘   └────────────────────┘   └────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 🧩 Key System Components

### 1. `mac_icon_studio.py` (Web GUI Studio & AGY AI Engine)
* **Role**: Primary graphical user interface and interactive icon design studio.
* **Architecture**: Standalone HTTP server (`http.server.HTTPServer` + `BaseHTTPRequestHandler`) running locally on `http://localhost:8999`.
* **Sub-Modules**:
  * **`AGYIconEngine`**: Synthesizes design tokens (colors, gradients, glassmorphism opacity, glyph symbols, border, and ambient drop shadows) based on natural language prompts, target app name, and aesthetic preset matrix (e.g., *3D Glassmorphism*, *Cyberpunk Neon*, *Neumorphism*, *Golden Luxury*, *Synthwave Sunset*, *Minimalist Flat*).
  * **`StudioHandler`**: REST API router handling application scanning, icon extraction, AGY AI synthesis, remote icon auto-fetching, direct Base64 canvas icon injection, icon restoration, and Dock cache resets.
  * **`HTML_UI`**: Single-page web dashboard with dark glassmorphism styling (`Plus Jakarta Sans` font), live macOS 512x512 High-DPI squircle canvas editor, live Dock bar preview, application search/filter grid, and batch operations.

### 2. `mac_icon_injector.py` (CLI Icon Injector & Cache Manager)
* **Role**: Lightweight command-line interface for headless execution and quick Terminal management.
* **CLI Commands**:
  * `scan`: Lists all `.app` bundles found across `/Applications` and `~/Applications`.
  * `autofetch <app_name|all>`: Automatically searches `macosicons.com` API for matching icons and injects them.
  * `inject <app_path> <icon_path>`: Manually injects a local `.icns` or `.png` file into a target `.app`.
  * `restore <app_path|all>`: Reverts app icon(s) back to factory default.
  * `refresh`: Flushes Dock icon caches and resets Launchpad layout.

### 3. Native macOS Swift Helper Bridge
* **Role**: Intermediary bridge between Python standard library and macOS AppKit framework.
* **Mechanism**: Python dynamically generates a Swift script at `/tmp/launchpad_icon_helper.swift` or `/tmp/launchpad_icon_helper_cli.swift` and calls it via `subprocess.run(["swift", ...])`.
* **Capabilities**:
  * `get_icon`: Extracts current 256x256 PNG representation of an application's icon via `NSWorkspace.shared.icon(forFile:)` and `NSBitmapImageRep`.
  * `set_icon`: Replaces app icon using `NSWorkspace.shared.setIcon(img, forFile: appPath, options: [])`.
  * `restore_icon`: Resets custom icon by calling `NSWorkspace.shared.setIcon(nil, forFile: appPath, options: [])`.

### 4. System Maintenance & Cleanup Documentation (`PANDUAN_CLEANUP_DAN_INJEKSI_IKON_MACOS.md`)
* **Role**: Technical operations guide detailing manual and automated macOS maintenance procedures.
* **Key Topics**:
  * Orphaned application support file cleanup (`~/Library/Application Support/*`, `~/Library/Containers/*`).
  * SQLite database recovery for ghost Launchpad icons (e.g., deleting orphaned records from `com.apple.dock.launchpad/db/db` via SQL queries).
  * Explanation of background protocol handlers (e.g., `Claude Code URL Handler.app` with `LSBackgroundOnly = true`).

---

## 🔄 System Data Flows

### A. Application Scanning Flow
```
[User / Web UI] ──> GET /api/apps
                         │
                         ▼
                 scan_all_apps()
                         │
      ┌──────────────────┴──────────────────┐
      ▼                                     ▼
Search Directories                 Process Check
- /Applications                    - ps -eo comm
- /System/Applications             - Identify running apps
- /System/Applications/Utilities   - Set isRunning flag
- ~/Applications
      │                                     │
      └──────────────────┬──────────────────┘
                         ▼
                 Deduplicate & Sort
                         │
                         ▼
                JSON Response Array
```

### B. macOSIcons API Search & Injection Flow
```
[App Name] ──> Clean Name (strip '2026', 'Pro', 'Lite')
                     │
                     ▼
           search_macosicons(query) ──> SSLContext (verify=False)
                     │                 POST https://macosicons.com/api/search
                     │                 Headers: X-API-Key, Authorization
                     ▼
             Select Best Hit (.ICNS priority)
                     │
                     ▼
           Download to /tmp/dl_icon_<hash>.<ext>
                     │
                     ▼
           ensure_app_writable(app_path) ──> chmod / sudo chown (if needed)
                     │
                     ▼
           set_app_icon() ──> Execute Swift Helper: NSWorkspace.shared.setIcon
                     │
                     ▼
           refresh_mac_cache() (Batch deferred: killall Dock Finder)
```

### C. AGY AI Design Synthesis & Live Canvas Flow
```
[User Prompt] + [App Name] + [Style Matrix]
                     │
                     ▼
           AGYIconEngine.generate()
                     │ (Optional: google.antigravity SDK)
                     ▼
      Design Payload (Colors, Glyph, Glass opacity, Drop shadow)
                     │
                     ▼
          Frontend HTML5 Canvas 2D
                     │
    ┌────────────────┴────────────────┐
    ▼                                 ▼
Draw Squircle & Gradient     Render Glyph & Glass Overlay
    │                                 │
    └────────────────┬────────────────┘
                     ▼
             Base64 Image Export
                     │
                     ▼
        POST /api/inject ──> Swift Helper ──> Target .app
```

### D. Launchpad & Dock Cache Refresh Flow
```
refresh_mac_cache()
    ├── rm -rf ~/Library/Caches/com.apple.iconservices.store
    ├── rm -rf ~/Library/Caches/com.apple.dock.iconcache
    ├── defaults write com.apple.dock ResetLaunchPad -bool true
    └── killall Dock Finder
```

---

## 🎨 Design Patterns & Architectural Decisions

1. **Native Cocoa Bridge without PyObjC Dependency**:
   Rather than requiring complex C/Python bindings or external PyObjC packages, the system utilizes an on-demand Swift script executed via `swift` CLI interpreter. This guarantees 100% compatibility with native Apple Cocoa `NSWorkspace` APIs while keeping Python dependencies minimal.

2. **Single-File Zero-Dependency Web Server Architecture**:
   `mac_icon_studio.py` embeds its complete web UI (`HTML_UI`), stylesheet, and JavaScript app inline inside a Python standard library `http.server.HTTPServer`. This allows standard Python 3 installations to immediately launch the full GUI studio without requiring `pip install` or Node.js server pipelines.

3. **"No Blinking" Batch Operation Optimization**:
   Restructuring system cache resets (`killall Dock Finder`) to run once at the end of batch operations rather than per-application injection. This avoids rapid screen flickering and Dock crashes during mass updates.

4. **Resilient API Query Heuristics**:
   App names are sanitized by stripping common version tags (e.g., "2026", "Pro", "Lite"). If exact searches fail, fallback searches split multi-word app titles or query generic terms ("app", "mac", "code"), ensuring high match rates.

5. **Permission Elevation Recovery**:
   System applications or user apps with read-only flags trigger `ensure_app_writable()`, which programmatically relaxes permissions (`chmod -R u+w`) and updates ownership (`sudo chown -R $USER:admin`) before attempting icon updates.

---

## 🏁 Entry Points

| Entry Point | Command / Executable | Description |
| :--- | :--- | :--- |
| **Web GUI Studio** | `python3 mac_icon_studio.py` | Launches local HTTP server on port `8999` and automatically opens system default web browser. |
| **CLI Injector** | `python3 mac_icon_injector.py [command]` | Terminal CLI supporting `scan`, `autofetch`, `inject`, `restore`, and `refresh`. |
| **System Documentation** | `PANDUAN_CLEANUP_DAN_INJEKSI_IKON_MACOS.md` | Reference guide for system cleanup, ghost icon SQLite database repairs, and background process information. |
