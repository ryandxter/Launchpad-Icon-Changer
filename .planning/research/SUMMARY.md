# Project Research Summary: Milestone v3.0 Standalone Electron Desktop App & Native macOS Architecture

**Domain:** macOS Native Desktop Architecture, Electron 39+, electron-vite, electron-builder, PyInstaller Cocoa Sidecar  
**Reference Architecture:** `/Users/chiio/VSCode/moonvert`  
**Target Codebase:** `/Users/chiio/VSCode/launchpad-ico`  
**Synthesized:** 2026-08-15  
**Confidence Score:** HIGH (Grounded in Apple HIG, macOS Sequoia/Sonoma kernel constraints, PyObjC Cocoa runtime, and verified production patterns from `moonvert`)

---

## Executive Summary

For **Milestone v3.0**, Launchpad Icon Studio completes its strategic evolution from a browser-bound local web server into a **fully self-contained, agency-grade macOS standalone desktop application**. 

By adopting the production-hardened desktop stack from `moonvert` (Electron 39+, `electron-vite` 4.x, `electron-builder` 26.x, and a PyInstaller-compiled Python sidecar daemon), the application eliminates all browser tab dependencies, provides true zero-dependency execution for end-users (no Python or Xcode Command Line Tools required), and unlocks deep macOS capabilities:
- Native liquid glass frameless window with `hiddenInset` traffic light positioning.
- Native OS drag-and-drop ingestion from Finder directly into the 512x512 Canvas Studio and App Grid.
- Direct system clipboard synchronization via `NSFilenamesPboardType` for 1-click pasting into Finder, Xcode, and Figma.
- Ephemeral port negotiation with cryptographic bearer token security.
- Bulletproof multi-tiered process supervision with zero orphaned zombie daemons.
- Inside-out ad-hoc codesigning with macOS Hardened Runtime entitlements for frictionless Gatekeeper pass-through.

```
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                       Launchpad Icon Studio (macOS Desktop App)                         │
│                                                                                         │
│  ┌───────────────────────────────────────────────────────────────────────────────────┐  │
│  │                              Electron Main Process (Node.js)                      │  │
│  │  - Window Management (hiddenInset titlebar, under-window liquid glass vibrancy)   │  │
│  │  - Python Sidecar Supervisor (spawn, ephemeral port discovery, anti-zombie reap)  │  │
│  │  - Native Dialogs & System Handlers (Finder pickers, clipboard, dock bounce)      │  │
│  └─────────────────────────────────────┬─────────────────────────────────────────────┘  │
│                                        │ Secure ContextBridge                           │
│                 ┌──────────────────────┴──────────────────────┐                         │
│                 ▼                                             ▼                         │
│  ┌───────────────────────────────┐           ┌───────────────────────────────┐          │
│  │    Renderer (Chromium / UI)   │           │    Python Sidecar Daemon      │          │
│  │  - Vite + TS + Tailwind v4    │           │  - Standalone Mach-O binary   │          │
│  │  - Canvas Studio (512x512)    │  HTTP/WS  │  - Cocoa NSWorkspace bridge   │          │
│  │  - Nanostores + Lenis         │◄─────────►│  - SQLite Launchpad doctor    │          │
│  │  - Preload Context Bridge     │ [Token]   │  - Google AGY AI Synthesis    │          │
│  └───────────────────────────────┘           └───────────────────────────────┘          │
└─────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## Key Findings by Dimension

### 1. Stack & Tooling Additions

The desktop toolchain seamlessly overlays the existing high-speed vanilla TypeScript / Tailwind CSS v4 frontend and Python Cocoa backend:

| Package / Tool | Version | Category | Role in v3.0 Architecture |
|---|---|---|---|
| **`electron`** | `^39.2.6` | Desktop Runtime | Chromium/Node.js shell supporting macOS Sequoia `hiddenInset`, `under-window` vibrancy, and hardened sandbox. |
| **`electron-vite`** | `^4.0.1` | Build Pipeline | Unified bundler managing Main, Preload, and Renderer targets with instant HMR and path aliasing. |
| **`electron-builder`** | `^26.0.12` | Packager & Installer | macOS DMG and `.app` bundle generator with `extraResources` asset mapping and hardened runtime signing. |
| **`electron-window-state`** | `^5.0.3` | Window Persistence | Remembers and atomically restores window size, screen coordinates, and maximized state. |
| **`PyInstaller`** | `^6.11.0+` | Binary Compiler | Compiles `mac_icon_studio.py` and `core/` into a single standalone Mach-O directory (`--onedir`) in `dist/python/darwin`. |
| **`tsx` & `cross-env`** | `^4.21.0` / `^10.1.0` | Scripts & Build Utils | Executes TypeScript prebuild scripts (`prebuild.ts`) and normalizes build-time environment flags. |

#### Anti-Bloat Architectural Decisions:
- **No Heavy UI Frameworks (React/Vue/Svelte):** Retains the existing vanilla TypeScript + Nanostores engine (<85 KB bundle), avoiding runtime overhead and preserving 149 passing unit/integration tests.
- **No Node Native SQLite Modules (`better-sqlite3`):** Eliminates `node-gyp` rebuild complexities by routing all SQLite Launchpad database repairs through the Python sidecar.
- **No UPX Compression:** Disabled in PyInstaller (`upx=False`) to prevent Mach-O header corruptions and Gatekeeper code signing invalidations on macOS 14/15.
- **PyInstaller `--onedir` over `--onefile`:** Avoids the 2–4 second `/tmp` extraction cold start on every app launch, ensuring sub-100ms startup times.

---

### 2. Features & Desktop Capabilities

Desktop integration delivers a first-class macOS utility experience according to Apple Human Interface Guidelines (HIG):

#### Table Stakes:
- **Frameless / `hiddenInset` Window:** Custom 52px drag header (`-webkit-app-region: drag`), inset traffic lights at `{ x: 18, y: 18 }` with an 84px left safe-clearance margin, and `-webkit-app-region: no-drag` on interactive controls.
- **Window State Keeper:** Default 1240x820 bounds with centered placement on first launch, persisting position across monitor reconfigurations.
- **Single Instance Lock:** `app.requestSingleInstanceLock()` focuses the existing window when duplicate launches occur.
- **Native macOS Menu & Accelerators:** Full application menu hierarchy with standard shortcuts (`Cmd+,` Settings, `Cmd+Q` Quit, `Cmd+H` Hide, `Cmd+R` Refresh, `Cmd+E` Export ICNS).
- **Native Dialogs:** System file pickers (`dialog.showOpenDialog`, `dialog.showSaveDialog`) with extension filters (`.icns`, `.png`, `.svg`, `.app`).

#### Differentiators:
- **Native OS Drag & Drop Ingestion:** Drag `.icns`, `.png`, or `.app` bundles directly from Finder into the Canvas Studio or App Cards. Preload leverages `webUtils.getPathForFile(file)` to resolve absolute paths without web upload limits.
- **System Clipboard Sync (`NSFilenamesPboardType`):** 1-Click "Copy as ICNS" writes macOS file references directly to the system pasteboard for direct pasting into Finder, Figma, and Xcode.
- **Real-Time System Theme Sync:** `nativeTheme.on('updated')` dynamically pushes appearance changes to the renderer, synchronizing liquid glass tokens.
- **Dock Progress & Completion Bounce:** Long batch operations (multi-app icon downloads, deep cache purges) update the macOS Dock progress bar and trigger an informational bounce on finish.
- **Launchpad Doctor:** Standalone repair for orphaned records (`com.apple.dock.launchpad/db/db`), ghost icon removal, and automated database vacuuming.

#### Anti-Features Avoided:
- No browser popups (`shell.openExternal` for documentation links).
- No `nodeIntegration: true` in renderer.
- No fixed/hardcoded network ports.
- Zero cloud tracking or invasive telemetry (100% offline, privacy-first).
- Zero SIP violations on `/System/Applications` (clearly tagged with protected badges).

---

### 3. Architecture & Process Model

The architecture decouples responsibilities across four strictly isolated execution layers:

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ 1. ELECTRON MAIN PROCESS (Node.js)                                                     │
│    • Lifecycle coordinator, single instance lock, window state keeper                  │
│    • Native BrowserWindow with `hiddenInset` and `under-window` liquid glass vibrancy   │
│    • Python Sidecar Supervisor (ephemeral port discovery, readiness probe, lifecycle) │
│    • Native dialog & system IPC handlers                                               │
└───────────────────────────────────────────┬────────────────────────────────────────────┘
                                            │ contextBridge (Secure IPC)
┌───────────────────────────────────────────▼────────────────────────────────────────────┐
│ 2. PRELOAD ISOLATION LAYER (sandboxed)                                                 │
│    • contextIsolation: true, sandbox: true, nodeIntegration: false                     │
│    • Exposes typed `window.electronAPI`                                                │
│    • Bridges `webUtils.getPathForFile` for drag-and-drop file resolution               │
└───────────────────────────────────────────┬────────────────────────────────────────────┘
                                            │
┌───────────────────────────────────────────▼────────────────────────────────────────────┐
│ 3. ELECTRON RENDERER PROCESS (Vite UI Engine)                                          │
│    • High-performance Presentation: Canvas Studio (512x512), App Grid, AGY Drawer      │
│    • Universal Client Adapter (`src/renderer/api/client.ts`):                          │
│      - If Electron: routes to dynamic `http://127.0.0.1:<PORT>` + `X-Studio-Token`     │
│      - If Browser: falls back to `http://127.0.0.1:8999` + HTML5 file pickers          │
└───────────────────────────────────────────┬────────────────────────────────────────────┘
                                            │ Local REST (127.0.0.1:<PORT> + Bearer Auth)
┌───────────────────────────────────────────▼────────────────────────────────────────────┐
│ 4. PYTHON SIDECAR DAEMON (Standalone Subprocess)                                       │
│    • Dev: `python3 mac_icon_studio.py --no-tray --port <PORT>`                         │
│    • Prod: `Contents/Resources/python/mac_icon_studio --no-tray --port <PORT>`         │
│    • Precompiled Swift helper binary (`dist/bin/launchpad_helper`)                     │
│    • Cocoa NSWorkspace icon extraction/injection, SQLite Launchpad doctor, AGY AI      │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

#### Secure Dynamic Handshake Protocol:
1. Electron Main discovers a free ephemeral port via Node `net.createServer()` and generates a 256-bit cryptographic token (`crypto.randomBytes(32).toString('hex')`).
2. Main spawns the Python sidecar passing `--port <PORT>` and `--auth-token <TOKEN>`.
3. Sidecar starts its HTTP server and monitors parent liveness.
4. Main polls `GET /api/apps` or `GET /api/health` with `X-Studio-Token` until HTTP 200 is confirmed (timeout: 10s).
5. Main exposes the backend URL and token securely to the renderer via IPC.

---

### 4. Critical Pitfalls & Mitigation Strategies

| ID | Pitfall Domain | Risk / Failure Mode | Root Cause | Concrete Mitigation Strategy |
|---|---|---|---|---|
| **PIT-01** | **Process Supervision** | Orphaned Python processes (zombies) lock listening ports on Electron crash or force-quit (`kill -9`). | POSIX child processes are re-parented to `launchd` (PID 1) if parent dies abruptly without clean hooks. | **Dual-Watchdog in Python:**<br>1. Background thread monitors `sys.stdin.read(1)` (kernel closes pipe immediately on parent death -> `os._exit(0)`).<br>2. Thread polls `os.kill(parent_pid, 0)` & checks `os.getppid() == 1`.<br>3. Node process tree-kill with 1.5s SIGKILL watchdog on quit. |
| **PIT-02** | **Network & Local Security** | Port collisions on fixed `8999` and unauthorized CSRF from external browser tabs. | `127.0.0.1` binds locally; browsers can execute cross-origin POST requests to local ports. | **Ephemeral Port + Bearer Token:**<br>1. Dynamic port allocation (`--port 0` or port finder).<br>2. Required `X-Studio-Token` header validated with `secrets.compare_digest`.<br>3. Strict Host header verification (`127.0.0.1` only). |
| **PIT-03** | **macOS Security & Gatekeeper** | Apple Silicon crashes (`SIGKILL 137`), App Translocation read-only errors, or blocked execution. | macOS Sequoia/Sonoma strict code signing, unsigned nested Mach-O binaries, and quarantine attributes. | **Inside-Out Ad-Hoc Signing:**<br>1. Strip quarantine: `xattr -cr "$APP_PATH"`.<br>2. Sign nested Python binary, Swift helper, and frameworks before outer `.app`.<br>3. Hardened Runtime entitlements (`allow-jit`, `disable-library-validation`).<br>4. Store caches in `app.getPath('userData')`. |
| **PIT-04** | **Cocoa / AppKit & Swift Threading** | AppKit main thread collision (rumps menu bar), and missing `swift` CLI runtime on clean Macs. | Python cannot run AppKit UI loops when Electron owns OS thread 0. Interpreted Swift requires Xcode CLT. | **Headless Sidecar + Precompiled Mach-O:**<br>1. Python runs with `--no-tray` / `--headless` (no `rumps`).<br>2. Precompile Swift helper (`swiftc -O`) to universal Mach-O binary (`dist/bin/launchpad_helper`).<br>3. SQLite WAL mode + `PRAGMA busy_timeout = 10000`. |
| **PIT-05** | **Packaging & Asset Paths** | `_MEIPASS` / ASAR path resolution errors, and slow 3s cold starts with `--onefile`. | ASAR packages cannot execute binaries directly; PyInstaller `--onefile` decompresses 60MB on every launch. | **PyInstaller `--onedir` + `extraResources`:**<br>1. Compile Python with `--onedir` to `dist/python/darwin/`.<br>2. Place in `electron-builder.ts` `extraResources`.<br>3. Dual-mode path resolver (`app.isPackaged ? process.resourcesPath : rootDir`). |
| **PIT-06** | **SIP & File Permissions** | Silent write failures when attempting to modify `/System/Applications` (Safari) or admin-owned apps. | APFS Sealed System Volume (SSV) strictly blocks modifications under SIP. | **Pre-flight Guardrails:**<br>1. Inspect `SYSTEM_PROTECTED_PREFIXES` and badge system apps as *Protected* in UI.<br>2. Check `os.access(path, os.W_OK)` and return structured `{ error: 'PERMISSION_DENIED' }` with helpful actionable UI instructions. |

---

## Implications for Roadmap & Phasing

To ensure incremental validation, zero regressions, and reliable architecture assembly, the desktop migration is organized into **5 logical phases**:

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                                MILESTONE v3.0 ROADMAP                                  │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ Phase 22: Electron-Vite Architecture & Native Glass Window Scaffold                    │
│ Phase 23: Python Sidecar Process Supervisor, Dynamic Port & Secure IPC Bridge         │
│ Phase 24: Native Swift Mach-O Helper, Headless Cocoa Engine & OS Integrations          │
│ Phase 25: Standalone PyInstaller Compilation Pipeline & Resource Bundling             │
│ Phase 26: Electron-Builder Packaging, Hardened Runtime Codesigning & Distribution     │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### Phase 22: Electron-Vite Architecture & Native Glass Window Scaffold
- **Goal:** Establish the unified build toolchain and render the native macOS frameless window shell.
- **Dependencies:** None.
- **Deliverables:**
  - `electron.vite.config.ts` configured for Main, Preload, and Renderer targets.
  - `src/main/index.ts` with `app.requestSingleInstanceLock()` and window management.
  - `src/main/windows/main-window.ts` implementing `titleBarStyle: 'hiddenInset'`, `trafficLightPosition: { x: 18, y: 18 }`, `under-window` vibrancy, and `electron-window-state` persistence.
  - `src/main/menu.ts` defining standard macOS application menu shortcuts (`Cmd+,`, `Cmd+Q`, `Cmd+H`, `Cmd+R`).
  - CSS custom drag zones (`-webkit-app-region: drag` and `no-drag`) and 84px traffic light clearance in `src/renderer/styles/index.css`.
  - Updated `package.json` with scripts (`dev`, `prebuild`, `compile:app`, `clean:dev`).

### Phase 23: Python Sidecar Process Supervisor, Dynamic Port & Secure IPC Bridge
- **Goal:** Implement robust, leak-proof backend daemon management with dynamic port discovery and typed IPC contracts.
- **Dependencies:** Phase 22.
- **Deliverables:**
  - `src/main/services/sidecar-service.ts` implementing dynamic port discovery (`getAvailablePort`), token generation, and `waitForBackendReadiness` healthcheck probe.
  - Dual-watchdog anti-zombie implementation in Python (`stdin` EOF monitor + parent PID poller).
  - Multi-tier shutdown coordinator in Main (`POST /api/shutdown` -> SIGTERM -> 1.5s SIGKILL watchdog).
  - `src/shared/ipc/ipc-config.ts` containing typed channels (`dialog`, `system`, `window`, `theme`).
  - `src/preload/index.ts` exposing sandboxed `window.electronAPI` via `contextBridge`.
  - `src/renderer/api/client.ts` universal adapter routing requests dynamically to the active sidecar port with `X-Studio-Token`.

### Phase 24: Native Swift Mach-O Helper, Headless Cocoa Engine & OS Integrations
- **Goal:** Modernize native backend execution and integrate deep macOS desktop interactions into the renderer.
- **Dependencies:** Phase 23.
- **Deliverables:**
  - Precompiled universal Mach-O binary `dist/bin/launchpad_helper` compiled from `launchpad_icon_helper.swift`, eliminating runtime `swift` CLI interpreter dependency.
  - Headless Python daemon mode (`--no-tray` / `--headless`) in `mac_icon_studio.py`, disabling `rumps` and AppKit loop collisions.
  - SQLite WAL mode and `PRAGMA busy_timeout = 10000` in `core/mac_utils.py`.
  - Native drag-and-drop file ingestion in Canvas Studio and App Grid using `webUtils.getPathForFile`.
  - System clipboard sync (`file:copy-to-clipboard`) writing `NSFilenamesPboardType` for direct ICNS pasting into Finder.
  - Real-time system theme synchronizer (`nativeTheme.on('updated')`).
  - Dock progress bar and completion bounce notifications for batch operations.

### Phase 25: Standalone PyInstaller Compilation Pipeline & Resource Bundling
- **Goal:** Package the Python sidecar into a self-contained, zero-dependency native Mach-O binary distribution.
- **Dependencies:** Phase 24.
- **Deliverables:**
  - Optimized `pyinstaller.spec` using `--onedir` architecture with complete `hiddenimports` (`core.*`, `AppKit`, `Foundation`, `sqlite3`, `certifi`, `secrets`).
  - Automated build script `scripts/build-python-darwin.sh` creating `dist/python/darwin/mac_icon_studio`.
  - Bundled CA certificates via `certifi.where()` ensuring SSL verification succeeds in frozen runtime.
  - Dual-mode binary path resolver in Electron Main (`process.resourcesPath/python` in prod vs `.venv/bin/python` in dev).
  - Verification of sub-100ms sidecar boot time and zero runtime Python dependency.

### Phase 26: Electron-Builder Packaging, Hardened Runtime Codesigning & Distribution
- **Goal:** Package production `.app` and `.dmg` installers fully compliant with macOS Gatekeeper and Hardened Runtime.
- **Dependencies:** Phase 25.
- **Deliverables:**
  - `electron-builder.ts` configured for macOS `dmg`, `zip`, and `dir` targets for `arm64` and `x64` architectures with `extraResources` mapping.
  - `entitlements.mac.plist` and `entitlements.mac.inherit.plist` enabling JIT and unsigned executable memory.
  - Inside-out ad-hoc codesigning script `scripts/sign-adhoc-darwin.sh` stripping quarantine flags and signing all nested binaries and frameworks.
  - Relocation of all persistent database and icon cache writes to `app.getPath('userData')` to prevent App Translocation read-only errors.
  - Comprehensive packaging test generating installable `.dmg` and `.app` bundles with verified Gatekeeper clearance.

---

## Confidence Assessment & Validation Strategy

### Confidence Rating: **HIGH**
The proposed architecture is directly modeled on and verified against the production implementation in `/Users/chiio/VSCode/moonvert`. The separation between the sandboxed Electron Chromium shell and the headless Python sidecar guarantees that the existing 149 passing frontend and backend tests remain 100% valid.

### Validation Matrix & Test Strategy

| Test Domain | Execution Command / Procedure | Pass Criteria |
|---|---|---|
| **Zombie Process Prevention** | 1. Launch desktop app.<br>2. Run `killall -9 "Launchpad Icon Studio"` from terminal.<br>3. Inspect `pgrep -fl mac_icon_studio`. | Python daemon terminates automatically within **< 1.5 seconds** of parent death; zero orphaned daemons. |
| **Port Collision Resilience** | 1. Bind port 8999: `nc -l 8999`.<br>2. Launch Electron desktop app. | App detects occupied port, negotiates dynamic ephemeral port, and renders UI without errors. |
| **Bearer Token Security (CSRF)** | Send `curl -X POST http://127.0.0.1:<PORT>/api/clean-ghost-icons` without `X-Studio-Token`. | Server strictly returns **HTTP 403 Forbidden**. |
| **Xcode CLT Independence** | Run packaged `.app` on a clean macOS test user without Xcode Command Line Tools. | Icon extraction, injection, and Launchpad repairs succeed without macOS developer prompts. |
| **Gatekeeper & Ad-Hoc Signature** | Run `codesign --verify --deep --strict --verbose=2 "dist/.../Launchpad Icon Studio.app"`. | Returns **`valid on disk`** with zero signature invalidations or Mach-O format errors. |
| **App Translocation Resilience** | Launch `.app` directly from `~/Downloads` without moving to `/Applications`. | Icon cache and SQLite operations write successfully to `~/Library/Application Support/` with zero `EROFS` errors. |
| **Native Drag & Drop** | Drag a `.png` and a `.app` bundle from Finder onto the 512x512 Canvas Studio. | Preload resolves absolute filepath via `webUtils.getPathForFile` and stages image onto canvas immediately. |
| **Clipboard Sync** | Click "Copy ICNS" in Studio, switch to Finder, and press `Cmd+V`. | Finder creates a valid `.icns` file directly in the active folder. |
| **Window State Persistence** | Resize window to 1380x900, move to second display, quit (`Cmd+Q`), and relaunch. | Window restores exact dimensions and display coordinates seamlessly. |

---
*End of Research Synthesis. Ready for Roadmap Definition and Phase Planning.*
