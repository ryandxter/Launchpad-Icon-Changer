# 🔌 External & OS System Integrations

This document provides a comprehensive technical mapping of all external web services, macOS operating system subsystems, Cocoa framework APIs, Swift interop layers, system CLI dependencies, and Google Antigravity SDK integrations utilized by the **macOS Launchpad Icon Studio & Injector**.

---

## 1. External Web Service Integrations

### 1.1 macOSIcons REST API (`macosicons.com`)

The codebase integrates directly with the official `macosicons.com` API for searching and downloading high-resolution community-crafted icons.

* **API Search Endpoint**: `https://macosicons.com/api/search`
* **Authentication Method**:
  * Request Headers:
    * `X-API-Key: 9e44dd8ab2204e7ca2d6ba6f25595301562e1e1b682dedf33afdbb21bb9c7fb0`
    * `Authorization: Bearer 9e44dd8ab2204e7ca2d6ba6f25595301562e1e1b682dedf33afdbb21bb9c7fb0`
    * `Content-Type: application/json`
    * `User-Agent: Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)`
* **Payload Structure**:
  ```json
  {
    "query": "Visual Studio Code"
  }
  ```
* **Query Normalization & Search Strategy**:
  1. **Clean Name Processing**: Strips version/year indicators (`2026`, `2025`, `2024`) and tier tags (`Pro`, `Lite`).
  2. **Primary Search**: Queries cleaned application name.
  3. **First-Word Fallback**: If zero hits return and the app name contains spaces, retries with the first keyword.
  4. **Random Category Fallback**: If still zero hits, queries random generic terms (`app`, `mac`, `tool`, `cleaner`, `code`, `dark`, `minimal`).
* **Format Resolution Priority**:
  * Prefers native multi-resolution `.ICNS` vectors (`icnsUrl`).
  * Falls back to `iOSUrl` or `lowResPngUrl`.
* **Download & Storage**:
  * Assets are fetched via HTTPS using Python `urllib.request.urlopen` with custom unverified SSL contexts (`ssl.CERT_NONE`).
  * Saved to temporary cache files: `/tmp/dl_icon_<hash>.<ext>`.

---

## 2. macOS Operating System Integrations

### 2.1 Cocoa AppKit Interop via Dynamic Swift Helpers

Python invokes macOS native `AppKit` APIs by dynamically writing and executing lightweight Swift scripts using `subprocess.run(["swift", ...])`.

* **Swift Helper Script Paths**:
  * Studio Web Server: `/tmp/launchpad_icon_helper.swift` (Functions: `get_icon`, `set_icon`, `restore_icon`)
  * CLI Injector: `/tmp/launchpad_icon_helper_cli.swift` (Functions: `set_icon`, `restore_icon`)
* **Swift Cocoa APIs & Methods**:

| Mode / Action | Cocoa / AppKit Method | Description |
| :--- | :--- | :--- |
| `get_icon` | `NSWorkspace.shared.icon(forFile: appPath)` | Retrieves the native icon representation for `.app` bundle at `appPath`, resizes to 256x256, converts `tiffRepresentation` to `NSBitmapImageRep`, and writes PNG to destination cache path. |
| `set_icon` | `NSWorkspace.shared.setIcon(img, forFile: appPath, options: [])` | Loads `NSImage` from supplied file path and applies custom icon attribute directly to the `.app` bundle metadata. |
| `restore_icon` | `NSWorkspace.shared.setIcon(nil, forFile: appPath, options: [])` | Passes `nil` to remove custom icon attributes and restore default factory icons. |

### 2.2 macOS Launchpad Database & Ghost Icon Removal

* **Database Path**: Derived dynamically via system user directory:
  ```bash
  $(getconf DARWIN_USER_DIR)com.apple.dock.launchpad/db/db
  ```
* **Database Engine**: SQLite 3
* **Ghost Icon Remediation**: Ghost application entries (such as uninstalled or broken app shortcuts like `"Shuffle"`) are removed via SQLite statement:
  ```sql
  DELETE FROM apps WHERE bundleid = 'com.shuffle.app';
  ```

### 2.3 System Icon Cache & Dock Service Refresh Subsystem

To force macOS Finder, Dock, and Launchpad to immediately reflect custom or restored icons without requiring a system reboot, the application executes a 4-step cache purge:

```bash
# 1. Purge icon services store cache
rm -rf ~/Library/Caches/com.apple.iconservices.store 2>/dev/null

# 2. Purge Dock icon cache
rm -rf ~/Library/Caches/com.apple.dock.iconcache 2>/dev/null

# 3. Trigger Launchpad database reset flag
defaults write com.apple.dock ResetLaunchPad -bool true 2>/dev/null

# 4. Restart Dock and Finder daemons
killall Dock Finder 2>/dev/null
```

### 2.4 Application Scanning & App Bundle Permissions

* **Target Scan Locations**:
  * `/Applications`
  * `/System/Applications`
  * `/System/Applications/Utilities`
  * `~/Applications`
* **Process Detection**: Executes `/bin/ps -eo comm` to match running binary paths inside `.app/Contents/MacOS/` and flag active applications (`isRunning`).
* **Background & Helper Detection**: Filters background services, agents, and URL handlers by inspecting bundle naming patterns (`Helper`, `Daemon`, `Agent`, `URL Handler`) or checking `Info.plist` invariants (e.g. `LSBackgroundOnly = true` on `Claude Code URL Handler.app`).
* **Permission Elevation & Fix**:
  Before icon modification, checks `os.access(app_path, os.W_OK)`. If non-writable, automatically adjusts permissions:
  ```bash
  chmod -R u+w "<app_path>"
  sudo chown -R <user>:admin "<app_path>"
  ```

### 2.5 macOS CLI Ecosystem Integration

The project interfaces with and leverages native and third-party macOS CLI utilities:

* **`swift`**: Compiles and executes AppKit Swift code inline.
* **`defaults`**: Modifies `com.apple.dock` preferences.
* **`killall`**: Kills `Dock` and `Finder` processes.
* **`chmod` & `chown`**: Manages POSIX filesystem access controls on bundle directories.
* **`ps`**: Audits active macOS process table.
* **`rm`**: Purges cached system icon stores.
* **`sips`**: macOS Scriptable Image Processing System for raster format manipulation.
* **`iconutil`**: Native Apple utility for compiling `.iconset` folders into `.icns` files.
* **`fileicon`**: Third-party CLI tool for custom Mac file icon management.
* **`dockutil`**: Third-party CLI tool for managing Dock entries and ordering.

---

## 3. Google Antigravity (AGY) SDK Integration

The project integrates with the Google Antigravity SDK (`import google.antigravity`) via [`AGYIconEngine`](file:///Users/chiio/VSCode/launchpad-ico/mac_icon_studio.py#L136-L231).

### 3.1 Synthesis Engine Workflow
1. **Prompt & Context Ingestion**: Receives user natural language prompt (e.g. `"Sleek dark mode glass icon with glowing purple code bracket"`), target app name, and aesthetic preset.
2. **Preset Matrix Mapping**: Maps aesthetic style to design parameters:
   * **3D Glassmorphism**: `#1e1b4b` ➔ `#4338ca` (135°), glass opacity `0.35`.
   * **Cyberpunk Neon**: `#09090b` ➔ `#18181b` (90°), cyan glyph `#06b6d4`, pink border `rgba(236,72,153,0.8)`.
   * **Neumorphism**: `#2d3748` ➔ `#1a202c` (145°), glass opacity `0.15`.
   * **Golden Luxury**: `#1c1917` ➔ `#292524` (135°), gold glyph `#fbbf24`.
   * **Minimalist Flat**: `#0f172a` ➔ `#1e293b` (180°), sky blue glyph `#38bdf8`.
   * **Synthwave Sunset**: `#581c87` ➔ `#be185d` (180°), yellow glyph `#fde047`.
3. **Glyph Heuristic Inference**: Automatically selects appropriate visual icons based on prompt semantics:
   * Code/Dev/VSCode: `💻`
   * Music/Audio/Spotify: `🎵`
   * Chat/Messages/Telegram: `💬`
   * Cleaner/System: `🧹`
   * Design/Photo/Adobe: `🎨`
   * Games: `🎮`
   * Web/Browser: `🌐`
   * Terminal/Shell: `❯_`
4. **AI Reasoning Telemetry**: Generates design rationale bullet points and streams specification payload to the Web GUI editor.

---

## 4. Internal HTTP REST API Contracts

[`mac_icon_studio.py`](file:///Users/chiio/VSCode/launchpad-ico/mac_icon_studio.py) exposes a local HTTP server at `http://127.0.0.1:8999`:

| Route | Method | Payload / Query | Description |
| :--- | :--- | :--- | :--- |
| `/` | `GET` | None | Serves embedded single-page HTML UI (`HTML_UI`). |
| `/api/apps` | `GET` | None | Returns JSON array of all scanned macOS applications. |
| `/api/icon` | `GET` | `?path=<app_path>` | Extracts and streams PNG icon byte array for the specified application. |
| `/api/agy/generate` | `POST` | `{ "prompt": "...", "appName": "...", "style": "..." }` | Calls AGY Engine and returns synthesized icon specification object. |
| `/api/autofetch` | `POST` | `{ "appPath": "...", "appName": "...", "refresh": bool }` | Fetches best `.ICNS` icon from `macosicons.com` and injects it. |
| `/api/inject` | `POST` | `{ "appPath": "...", "iconB64": "...", "refresh": bool }` | Decodes Base64 PNG canvas image and injects custom icon. |
| `/api/restore` | `POST` | `{ "appPath": "...", "refresh": bool }` | Removes custom icon and restores default bundle icon. |
| `/api/refresh` | `POST` | None | Flushes system icon caches and restarts Dock & Finder. |
