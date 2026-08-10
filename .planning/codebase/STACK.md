# 🛠️ Technical Stack Specifications

This document details the complete technology stack, runtime environments, core libraries, system tooling, GUI frameworks, and API dependencies for the **macOS Launchpad Icon Studio & Injector** project located at [`/Users/chiio/VSCode/launchpad-ico`](file:///Users/chiio/VSCode/launchpad-ico).

---

## 1. Programming Languages & Runtimes

| Component | Technology | Version / Specification | Role & Usage |
| :--- | :--- | :--- | :--- |
| **Primary Backend** | **Python 3** | Python 3.8+ (Compatible with Python 3.12+) | Core application logic, HTTP server (`http.server`), filesystem scanning, API requests, process management, and CLI tool. |
| **macOS Native Interop** | **Swift** | Swift 5.x+ (macOS native command-line runner `/usr/bin/swift`) | On-the-fly compilation and execution of Cocoa `AppKit` helper scripts to read (`NSWorkspace.icon`), set (`NSWorkspace.setIcon`), and restore macOS app bundle custom icons. |
| **Frontend UI** | **HTML5 / CSS3 / Vanilla JS** | ES6+ / Modern Web Standards | Embedded single-page application (SPA) providing an interactive Web GUI Studio, live macOS Dock preview, and high-DPI canvas icon editor. |
| **Database Querying** | **SQL / SQLite 3** | SQLite 3 | Maintenance and cleanup queries executed against macOS Launchpad system database (`com.apple.dock.launchpad/db/db`). |

---

## 2. Frameworks, SDKs & Native Libraries

### 2.1 AI Engine & SDKs
* **Google Antigravity (AGY) SDK** (`google.antigravity`):
  * **Module**: [`AGYIconEngine`](file:///Users/chiio/VSCode/launchpad-ico/mac_icon_studio.py#L136-L231)
  * **Role**: Powers AI prompt-driven icon synthesis. Converts natural language design prompts into visual specification payloads (color matrices, gradients, glass opacity, shadow parameters, glyph heuristics, and design reasoning).
  * **Fallback Handling**: Implements graceful degraded execution if `google.antigravity` is unavailable (`AGY_AVAILABLE = False`).

### 2.2 Apple Cocoa & AppKit Frameworks
* **AppKit (`import AppKit`)**:
  * `NSWorkspace.shared.icon(forFile:)`: Extracts app bundle icons as 256x256 PNG assets.
  * `NSWorkspace.shared.setIcon(_:forFile:options:)`: Mutates custom icon attributes on macOS `.app` bundles in real-time.
  * `NSBitmapImageRep` & `tiffRepresentation`: Performs in-memory image format conversion from Cocoa `TIFF` to standard `PNG`.

### 2.3 Python Standard Library Architecture
The codebase operates with zero external Python package dependencies beyond `google.antigravity`:
* `http.server` (`HTTPServer`, `BaseHTTPRequestHandler`): Lightweight REST API and web server running locally on `http://127.0.0.1:8999`.
* `urllib.request`, `urllib.parse`, `ssl`: HTTPS client with custom SSL context handling for external API communication.
* `subprocess`: Executes system binaries (`swift`, `defaults`, `killall`, `chmod`, `sudo chown`, `ps`, `rm`).
* `hashlib` & `base64`: MD5 cache key generation and Base64 icon payload encoding/decoding.
* `json`, `os`, `sys`, `glob`, `random`, `webbrowser`.

---

## 3. Web GUI Studio & Frontend Architecture

The Web GUI is embedded directly inside [`mac_icon_studio.py`](file:///Users/chiio/VSCode/launchpad-ico/mac_icon_studio.py#L514-L1076).

### 3.1 Design System & Aesthetic Tokens
* **Typography**:
  * Primary: Google Fonts [`Plus Jakarta Sans`](https://fonts.google.com/specimen/Plus+Jakarta+Sans) (Weights: 400, 500, 600, 700, 800) for UI elements.
  * Monospace: Google Fonts [`JetBrains Mono`](https://fonts.google.com/specimen/JetBrains+Mono) for AI reasoning logs.
* **Color Palette & Glassmorphism**:
  * Dark Mode Base: `#090a10` with multi-radial gradient accent backdrops.
  * Card Surfaces: `rgba(20, 24, 38, 0.75)` with `backdrop-filter: blur(24px)` and `1px solid rgba(255, 255, 255, 0.08)`.
  * Accent Gradients: Linear indigo-purple-pink (`#6366f1` ➔ `#a855f7` ➔ `#ec4899`) and AGY Gradient (`#3b82f6` ➔ `#8b5cf6` ➔ `#d946ef`).

### 3.2 Canvas 2D Engine
* **Resolution**: 512x512 high-DPI squircle canvas element (displayed at 240x240 in the Web UI).
* **Geometry**: Precision macOS squircle path rendering using `quadraticCurveTo` with corner radius `r = 110`.
* **Layering**:
  1. Base Linear Gradient background.
  2. Glossy Glass Shine Overlay (`createLinearGradient` top light highlight).
  3. Ambient Stroke Border (`rgba(255, 255, 255, 0.25)`).
  4. Vector Glyph / Text symbol rendering with high-blur drop shadow (`shadowBlur = 20`).

---

## 4. macOS System CLI & Tooling Dependencies

| Command / Tool | Source / Binary | Purpose in Codebase |
| :--- | :--- | :--- |
| `swift` | `/usr/bin/swift` | Executes `/tmp/launchpad_icon_helper.swift` and `/tmp/launchpad_icon_helper_cli.swift` for Cocoa icon operations. |
| `defaults` | `/usr/bin/defaults` | Writes `ResetLaunchPad -bool true` to `com.apple.dock`. |
| `killall` | `/usr/bin/killall` | Restarts system services (`killall Dock Finder`) to flush icon caches. |
| `chmod` & `chown` | `/bin/chmod`, `/usr/sbin/chown` | Grants write permissions (`u+w`) and resets ownership (`user:admin`) on protected `.app` bundles. |
| `ps` | `/bin/ps` | Lists active process command lines (`ps -eo comm`) to identify running applications. |
| `rm` | `/bin/rm` | Cleans `com.apple.iconservices.store` and `com.apple.dock.iconcache`. |
| `sips` *(CLI ecosystem)* | `/usr/bin/sips` | Native macOS Scriptable Image Processing System (compatible tool for manual raster conversions). |
| `iconutil` *(CLI ecosystem)* | `/usr/bin/iconutil` | Native macOS utility for converting `.iconset` folders to native multi-resolution `.icns` files. |
| `fileicon` *(CLI ecosystem)* | Custom CLI utility | Third-party CLI tool for reading/setting custom file icons on macOS. |
| `dockutil` *(CLI ecosystem)* | Custom CLI utility | Third-party CLI tool for managing Dock entries and item layouts programmatically. |

---

## 5. File & Directory Structure

```
/Users/chiio/VSCode/launchpad-ico/
├── mac_icon_studio.py                     # Web GUI Studio, AGY AI Generator & Live Editor Server
├── mac_icon_injector.py                   # Command Line Interface (CLI) for batch search & injection
├── PANDUAN_CLEANUP_DAN_INJEKSI_IKON_MACOS.md # Comprehensive operational & troubleshooting guide
└── .planning/
    └── codebase/
        ├── STACK.md                       # Technical stack specification (This document)
        └── INTEGRATIONS.md                # External APIs & OS integration contract documentation
```
