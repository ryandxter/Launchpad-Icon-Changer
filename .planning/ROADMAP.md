# Roadmap: Launchpad Icon Studio & Changer (Milestone v3.0)

**Milestone:** v3.0 — Standalone Electron Desktop App & Native macOS Architecture  
**Status:** Ready to Execute (Roadmap Created)  
**Created:** 2026-08-15  
**Target Completion:** Milestone v3.0 Release  

---

## Milestone Overview

Milestone v3.0 transforms Launchpad Icon Studio from a browser-dependent local web server into a **completely self-contained, standalone macOS desktop application**. Adopting the production-hardened desktop stack from `moonvert` (Electron 39+, `electron-vite` 4.x, `electron-builder` 26.x, and PyInstaller-compiled Cocoa sidecar), the application delivers zero-dependency execution for end-users, inside-out ad-hoc codesigning with macOS Hardened Runtime, dynamic ephemeral port negotiation with cryptographic bearer authentication, and deep macOS native integrations (Finder drag-and-drop, clipboard synchronization, dock progress, and frameless liquid glass window styling).

### Phase Summary

| Phase | Name | Focus | Requirements Covered | Plans | Status |
|---|---|---|---|---|---|
| **Phase 8** | **Electron-Vite Scaffolding & Native Liquid Glass Window Architecture** | Unified multi-target toolchain (`src/main`, `src/preload`, `web/`), `hiddenInset` liquid glass window, window state persistence, single-instance lock, and native macOS application menus. | `TOOL-01`, `TOOL-02`, `WIND-01`, `WIND-02`, `WIND-03`, `WIND-04` | 3 | Pending |
| **Phase 9** | **Python Sidecar Process Supervisor, Dynamic Port & Anti-Zombie Lifecycle** | Ephemeral port negotiation, cryptographic bearer token (`X-Studio-Token`), dual-watchdog anti-zombie supervision (`stdin` + PID polling), and multi-tier graceful shutdown coordinator. | `DAEM-01`, `DAEM-02`, `DAEM-03`, `DAEM-04` | 3 | Pending |
| **Phase 10** | **Preload Context Bridge, Universal Client & Native OS Integrations** | Sandboxed `contextBridge` exposing `window.electronAPI`, native file open/save dialogs, Finder drag-and-drop via `webUtils`, clipboard sync (`NSFilenamesPboardType`), universal API client, and Dock badge/progress. | `NIPC-01`, `NIPC-02`, `NIPC-03`, `NIPC-04`, `NIPC-05` | 3 | Pending |
| **Phase 11** | **Standalone PyInstaller Sidecar & Precompiled Swift Mach-O Helper** | Precompiled universal Mach-O Swift helper (`dist/bin/launchpad_helper`), standalone PyInstaller `--onedir` Mach-O build (`dist/python/darwin/`), bundled CA certificates, and dev/prod binary preflight resolver. | `SIDE-01`, `SIDE-02`, `SIDE-03` | 3 | Pending |
| **Phase 12** | **Electron-Builder DMG Packaging, Hardened Runtime Codesigning & Release Pipeline** | `electron-builder.ts` configuration, hardened runtime entitlements, inside-out recursive ad-hoc signing (`sign-adhoc-darwin.sh`), `userData` sandbox persistence, and verified DMG distribution pipeline. | `PACK-01`, `PACK-02`, `PACK-03` | 3 | Pending |

---

## Phase Details

### Phase 8: Electron-Vite Scaffolding & Native Liquid Glass Window Architecture

**Goal:** Establish the unified Electron-Vite multi-target build pipeline and render the native macOS frameless liquid glass BrowserWindow with window state persistence, traffic light safe zones, single-instance lock, and native application menus.

- **Requirements Covered:** `TOOL-01`, `TOOL-02`, `WIND-01`, `WIND-02`, `WIND-03`, `WIND-04`
- **Dependencies:** Milestone v2.0 (Phase 7 completion)
- **Key Deliverables:**
  - `electron.vite.config.ts` configuring unified bundler for Main (`src/main/index.ts`), Preload (`src/preload/index.ts`), and Renderer (`web/index.html`).
  - TypeScript project references (`tsconfig.json`, `tsconfig.node.json`, `tsconfig.web.json`) with strict types and `@shared` / `@main` / `@renderer` path aliases.
  - `src/main/index.ts` with `app.requestSingleInstanceLock()` focusing existing windows on duplicate launch and handling `open-file` events.
  - `src/main/windows/main-window.ts` implementing macOS `titleBarStyle: 'hiddenInset'`, `trafficLightPosition: { x: 18, y: 18 }`, `vibrancy: 'under-window'`, and `electron-window-state` persistence (1240x820 default).
  - `src/main/menu.ts` registering native macOS application menus (`Cmd+Q`, `Cmd+W`, `Cmd+,`, `Cmd+H`, `Cmd+R`, `Cmd+E`) and native About panel.
  - Liquid glass header CSS in `src/renderer/styles/index.css` defining 52px drag region (`-webkit-app-region: drag`), interactive control exclusions (`-webkit-app-region: no-drag`), and 84px traffic light safe clearance.
  - NPM scripts: `dev`, `build`, `preview`, `build:adhoc`, `clean:dev`.

**Observable Success Criteria:**
1. Running `npm run dev` compiles Main, Preload, and Renderer targets with instant HMR and launches a native macOS desktop window.
2. Window renders with frameless `hiddenInset` header, traffic lights positioned at `{ x: 18, y: 18 }` with 84px safe-clearance, and `under-window` liquid glass vibrancy.
3. Resizing or repositioning the window persists dimensions across restarts via `electron-window-state`.
4. Attempting to launch a second instance focuses the primary window without opening duplicate processes.
5. Native macOS application menu handles standard shortcuts (`Cmd+,` Settings, `Cmd+Q` Quit, `Cmd+H` Hide) properly.

---

### Phase 9: Python Sidecar Process Supervisor, Dynamic Port & Anti-Zombie Lifecycle

**Goal:** Implement a bulletproof Python backend daemon supervisor in Electron Main with dynamic ephemeral port discovery, cryptographic bearer token authentication, dual-watchdog anti-zombie supervision in Python, and multi-tier graceful shutdown.

- **Requirements Covered:** `DAEM-01`, `DAEM-02`, `DAEM-03`, `DAEM-04`
- **Dependencies:** Phase 8
- **Key Deliverables:**
  - `src/main/services/sidecar-service.ts` managing Python process lifecycle, ephemeral port discovery via Node `net.createServer()`, and readiness probe polling (`GET /api/apps` or `/api/health`).
  - Cryptographic bearer token generator creating 256-bit entropy (`crypto.randomBytes(32).toString('hex')`) passed via `--auth-token` CLI flag.
  - Python HTTP handler authentication middleware in `mac_icon_studio.py` enforcing `X-Studio-Token` validation using constant-time `secrets.compare_digest`.
  - Dual-watchdog anti-zombie subsystem in Python (`core/watchdog.py`):
    - Dedicated thread listening for EOF on `sys.stdin.read(1)` (kernel closes pipe immediately if parent dies).
    - Periodic parent PID poller verifying `os.kill(parent_pid, 0)` and checking `os.getppid() == 1`.
  - Multi-tier graceful shutdown coordinator in Electron:
    - Step 1: Dispatch `POST /api/shutdown` with bearer token.
    - Step 2: Send POSIX `SIGTERM`.
    - Step 3: Enforce 1.5s fail-safe timeout with `SIGKILL` on process tree.

**Observable Success Criteria:**
1. Electron Main discovers an unused ephemeral port, spawns the Python backend, and awaits HTTP 200 readiness before presenting the UI.
2. REST API endpoints strictly return `HTTP 403 Forbidden` for requests lacking the valid `X-Studio-Token` header.
3. Terminating the Electron application via `killall -9 "Launchpad Icon Studio"` causes the Python sidecar daemon to self-terminate in **< 1.5 seconds** with zero orphaned zombie processes.
4. Normal app quit (`Cmd+Q`) triggers the graceful shutdown coordinator without hanging the process lifecycle.

---

### Phase 10: Preload Context Bridge, Universal Client & Native OS Integrations

**Goal:** Bridge Electron Main and Renderer via a secure, sandboxed Preload context bridge (`window.electronAPI`), build native macOS file pickers, Finder drag-and-drop ingestion, direct system clipboard synchronization (`NSFilenamesPboardType`), universal API client adapter, and Dock progress indicators.

- **Requirements Covered:** `NIPC-01`, `NIPC-02`, `NIPC-03`, `NIPC-04`, `NIPC-05`
- **Dependencies:** Phase 9
- **Key Deliverables:**
  - `src/shared/ipc/ipc-config.ts` defining type-safe IPC channel names, request payloads, and response interfaces (`dialog`, `system`, `window`, `theme`, `clipboard`).
  - `src/preload/index.ts` implementing secure `contextBridge.exposeInMainWorld('electronAPI', ...)` with `contextIsolation: true`, `sandbox: true`, and `nodeIntegration: false`.
  - `src/main/ipc/dialog-handlers.ts` exposing native macOS `dialog.showOpenDialog` and `dialog.showSaveDialog` with `.icns`, `.png`, `.svg`, and `.app` filters.
  - `src/main/ipc/system-handlers.ts` providing native clipboard sync writing `NSFilenamesPboardType` and PNG image buffers directly to `clipboard`.
  - Native Finder drag-and-drop resolver in Canvas Studio and App Grid using Preload `webUtils.getPathForFile(file)`.
  - `src/renderer/api/client.ts` universal adapter dynamically resolving `http://127.0.0.1:<PORT>` and `X-Studio-Token` in Electron while preserving transparent fallback for standalone browser dev.
  - macOS Dock integration in Main: dock bouncing on task completion (`app.dock.bounce()`), progress bar updates (`mainWindow.setProgressBar()`), and dock badge counts.

**Observable Success Criteria:**
1. Clicking "Open File" or "Save ICNS" opens native macOS Cocoa dialog sheets instead of browser file input prompts.
2. Dragging `.png`, `.icns`, or `.app` bundles from Finder directly onto Canvas Studio or App Cards stages the asset immediately via `webUtils.getPathForFile`.
3. Clicking "Copy ICNS" writes file references directly to macOS pasteboard, allowing immediate `Cmd+V` file pasting into Finder, Xcode, and Figma.
4. Universal API client automatically routes requests through the authenticated sidecar port in Electron while falling back gracefully in standalone browser mode.
5. Long operations (batch icon downloads, cache purges) update the macOS Dock progress bar and trigger an informational dock bounce on completion.

---

### Phase 11: Standalone PyInstaller Sidecar & Precompiled Swift Mach-O Helper

**Goal:** Package the Python backend and native Cocoa bridge into a completely self-contained, zero-dependency Mach-O binary distribution (`--onedir`) using PyInstaller, bundle precompiled universal Swift helper binaries, and establish dynamic runtime environment preflights.

- **Requirements Covered:** `SIDE-01`, `SIDE-02`, `SIDE-03`
- **Dependencies:** Phase 10
- **Key Deliverables:**
  - Universal precompiled Swift Mach-O binary `dist/bin/launchpad_helper` compiled via `swiftc -O -target arm64-apple-macos12.0` and `swiftc -O -target x86_64-apple-macos12.0` with `lipo -create`, removing runtime `swift` CLI interpreter dependency.
  - Headless Python execution mode in `mac_icon_studio.py` (`--no-tray` / `--headless`) bypassing `rumps` and AppKit main loop collisions when Electron owns thread 0.
  - PyInstaller spec `launchpad_ico.spec` configured with `--onedir` architecture, `upx=False`, and complete `hiddenimports` (`core.*`, `AppKit`, `Foundation`, `sqlite3`, `certifi`, `secrets`).
  - Bundled CA certificates configured via `certifi.where()` ensuring SSL requests succeed in frozen runtime environments.
  - Automated build script `scripts/build-python-darwin.sh` producing standalone Mach-O binary directory in `dist/python/darwin/`.
  - Runtime sidecar preflight resolver in Electron Main:
    - Production: Spawns `path.join(process.resourcesPath, 'python', 'mac_icon_studio')`.
    - Local Dev: Spawns `.venv/bin/python` or `python3` with `mac_icon_studio.py`.

**Observable Success Criteria:**
1. Running `scripts/build-python-darwin.sh` compiles a self-contained Mach-O Python binary directory in `dist/python/darwin/` without requiring external virtualenvs.
2. Native Swift helper executes as precompiled universal Mach-O binary on macOS 12+ without requiring Xcode Command Line Tools.
3. Compiled Python sidecar boots in **< 100ms** and successfully serves REST endpoints and Cocoa NSWorkspace icon operations.
4. Sidecar preflight service automatically selects the appropriate executable path in both packaged production and local development modes.

---

### Phase 12: Electron-Builder DMG Packaging, Hardened Runtime Codesigning & Release Pipeline

**Goal:** Configure production `electron-builder` packaging for Apple Silicon (`arm64`) and Intel (`x64`), implement recursive inside-out ad-hoc codesigning with Hardened Runtime entitlements, enforce `userData` sandbox persistence, and validate end-to-end DMG installation.

- **Requirements Covered:** `PACK-01`, `PACK-02`, `PACK-03`
- **Dependencies:** Phase 11
- **Key Deliverables:**
  - `electron-builder.ts` configured for macOS `dmg`, `zip`, and `dir` targets with icon mapping, file associations (`.icns`), and `extraResources` copying `dist/python/darwin/` and `dist/bin/launchpad_helper`.
  - Hardened runtime entitlements `entitlements.mac.plist` and `entitlements.mac.inherit.plist` enabling `com.apple.security.cs.allow-jit` and `com.apple.security.cs.allow-unsigned-executable-memory`.
  - Inside-out recursive ad-hoc codesigning script `scripts/sign-adhoc-darwin.sh`:
    - Strips quarantine attributes (`xattr -cr`).
    - Signs all nested `.so`, `.dylib`, Mach-O binaries (`launchpad_helper`, `mac_icon_studio`), and frameworks from innermost to outermost `.app`.
  - Sandbox persistence configuration routing all SQLite databases and icon cache writes to `app.getPath('userData')` (`~/Library/Application Support/Launchpad Icon Studio/`), eliminating App Translocation `EROFS` errors.
  - Production packaging pipeline executing `npm run build:app` and generating clean, distributable `.dmg` and `.app` installers.

**Observable Success Criteria:**
1. Running `npm run build:app` generates clean `.app` and `.dmg` installers in `dist/` for target architectures.
2. `codesign --verify --deep --strict --verbose=2` on the packaged `.app` bundle returns `valid on disk` with zero signature corruptions.
3. Packaged `.app` launches smoothly when run from `~/Downloads` (App Translocation) with SQLite databases and caches writing correctly to `~/Library/Application Support/`.
4. Packaged application functions 100% offline with zero external dependencies (no Python, no Node.js, no Xcode CLT).

---

## Complete Requirements Traceability Matrix

| Requirement ID | Requirement Description | Target Phase | Status |
|---|---|---|---|
| **TOOL-01** | Unified `electron.vite.config.ts` build toolchain and npm scripts | Phase 8 | Pending |
| **TOOL-02** | Multi-target TypeScript configurations (`tsconfig.json`, node, web) | Phase 8 | Pending |
| **WIND-01** | Native macOS BrowserWindow with `hiddenInset`, traffic lights at `{ x: 18, y: 18 }`, vibrancy, and drag header | Phase 8 | Pending |
| **WIND-02** | Window state persistence (`electron-window-state`) across display configurations | Phase 8 | Pending |
| **WIND-03** | Single-instance application lock (`requestSingleInstanceLock`) and file event routing | Phase 8 | Pending |
| **WIND-04** | Native macOS application menu (`Cmd+Q`, `Cmd+W`, `Cmd+,`, `Cmd+H`) and About panel | Phase 8 | Pending |
| **DAEM-01** | Dynamic ephemeral port discovery and readiness probe polling (`GET /api/apps` / health) | Phase 9 | Pending |
| **DAEM-02** | Cryptographic bearer token (`X-Studio-Token`) generation and constant-time validation | Phase 9 | Pending |
| **DAEM-03** | Dual-watchdog anti-zombie supervision in Python (`stdin` pipe listener + parent PID poller) | Phase 9 | Pending |
| **DAEM-04** | Multi-tier graceful shutdown coordinator (`/api/shutdown` + `SIGTERM` + `SIGKILL` timeout) | Phase 9 | Pending |
| **NIPC-01** | Sandboxed Preload context bridge (`window.electronAPI`) exposing native file dialogs | Phase 10 | Pending |
| **NIPC-02** | Native macOS Drag-and-Drop file ingestion via `webUtils.getPathForFile` | Phase 10 | Pending |
| **NIPC-03** | Direct macOS clipboard sync (`NSFilenamesPboardType` / PNG buffer) for 1-click pasting | Phase 10 | Pending |
| **NIPC-04** | Universal API client adapter with dynamic port resolution and browser fallback | Phase 10 | Pending |
| **NIPC-05** | Native macOS Dock integration (dock bouncing, icon badge, progress bar) | Phase 10 | Pending |
| **SIDE-01** | Precompiled universal Mach-O Swift helper (`launchpad_helper`) | Phase 11 | Pending |
| **SIDE-02** | Standalone PyInstaller build spec (`launchpad_ico.spec`) producing `--onedir` Mach-O binary | Phase 11 | Pending |
| **SIDE-03** | Sidecar binary preflight service detecting prod binary vs dev python virtualenv | Phase 11 | Pending |
| **PACK-01** | `electron-builder.ts` configuration, `extraResources` asset mapping, and entitlements | Phase 12 | Pending |
| **PACK-02** | Inside-out recursive ad-hoc code signing script (`scripts/sign-adhoc-darwin.sh`) | Phase 12 | Pending |
| **PACK-03** | Automated packaging pipeline generating clean macOS DMG and `.app` bundles | Phase 12 | Pending |

**Coverage:** 20 of 20 Milestone v3.0 requirements mapped (100% coverage).

---

## Prior Milestones Archive

### Milestone v2.0: Liquid Glass UI Overhaul & Modern Vite Web Engine
- **Completed:** 2026-08-15
- **Phases:** Phase 1 through Phase 7 (21 requirements validated, 149 passing tests)
- **Highlights:** Liquid Dark Glass UI tokens, OLED `#050505` backdrop, Doppelrand double-bezel card geometry, Lenis kinetic smooth scrolling, 1024x1024 squircle canvas editor, 3D live Dock simulator, Fuse.js fuzzy search, Google AGY AI generator drawer, Launchpad SQLite doctor, and Developer REST API Playground.

### Milestone v1.0: Core Python Cocoa NSWorkspace Engine
- **Completed:** 2026-08-14
- **Highlights:** Python Cocoa NSWorkspace bridge, multi-DPI `.icns` priority downloading, SQLite Launchpad database repair, and initial web/menubar UI.
