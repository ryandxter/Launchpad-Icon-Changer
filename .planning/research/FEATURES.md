# Feature Research: Standalone Electron Desktop App & Native macOS Architecture

**Domain:** Native macOS Desktop Application, Launchpad Maintenance & Icon Studio (macOS 12+ Monterey to macOS 15+ Sequoia)  
**Milestone:** v3.0 Standalone Electron Desktop App  
**Reference Architecture:** `/Users/chiio/VSCode/moonvert` (Electron 39 + electron-vite + electron-builder) & Apple Human Interface Guidelines (HIG)  
**Researched:** 2026-08-15  
**Confidence:** HIGH  

---

## Executive Overview

Milestone v3.0 transforms **Launchpad Icon Studio** from a browser-dependent local web server into an agency-grade, standalone macOS desktop application. By leveraging the battle-tested desktop architecture from `moonvert` (Electron 39, `electron-vite`, `electron-builder`, and typed IPC bridge) alongside the existing Python Cocoa engine (`mac_icon_studio.py`, `core/bridge.py`), Launchpad Icon Studio achieves true zero-dependency desktop deployment, native OS drag-and-drop ingestion, system theme synchronization, and seamless macOS HIG compliance.

---

## 1. Feature Landscape

### 1.1 Table Stakes (macOS Desktop System Utilities)

Features that macOS users unconditionally expect in a premium desktop utility. Missing any of these creates an immediate impression of an unpolished "web wrapper" rather than a first-class macOS application.

| Feature | User Expectation & Value | HIG & Desktop Requirement | Complexity | Implementation Strategy (Reference: `moonvert`) |
| :--- | :--- | :--- | :--- | :--- |
| **Frameless / HiddenInset Window** | Modern macOS titlebar integrated into the application surface; no chunky OS titlebars. | `titleBarStyle: 'hiddenInset'`, `frame: false`, `transparent: true`, `backgroundMaterial: 'auto'` / 'under-window' vibrancy. | LOW | Configured in `src/main/windows/main-window.ts` using `BrowserWindowConstructorOptions`. |
| **Traffic Light Window Controls** | Native Close, Minimize, and Fullscreen buttons positioned with precise Apple insetting. | Inset traffic lights (`trafficLightPosition: { x: 16, y: 16 }`) with ample padding so controls never collide with the app header or search bar. | LOW | Native macOS window controls managed via Electron `BrowserWindow` properties; CSS header reserved space. |
| **Window Drag Regions & Safe Zones** | Users can drag the window from any empty header/navbar region while maintaining interactive clickability on buttons and inputs. | Clean separation using CSS `-webkit-app-region: drag` for background bars and `-webkit-app-region: no-drag` for all buttons, inputs, pills, and sliders. | LOW | Header container styled with `app-region-drag` class; interactive children styled with `app-region-no-drag`. |
| **Persistent Window State** | App remembers position, size, and monitor display coordinates across launches. | Window dimensions and screen coordinates saved atomically to disk on move/resize; defaults to centered 1120x760 on first launch. | LOW | Integrated using `electron-window-state` (matching `moonvert/src/main/index.ts#L227-L242`). |
| **Native macOS Application Menu & Shortcuts** | Standard App menu with About, Settings (`Cmd+,`), Hide (`Cmd+H`), Quit (`Cmd+Q`), standard Edit menu (Undo, Redo, Cut, Copy, Paste, Select All). | macOS HIG application menu hierarchy configured via `Menu.buildFromTemplate()` and `app.setAboutPanelOptions()`. | LOW | Implemented in `src/main/menu.ts` with typed accelerator routing. |
| **Dock Icon & Lifecycle Integration** | Dock icon with active running indicator; closing the window hides it on macOS (`open-file` and Dock click re-activates). | macOS HIG single-window app behavior: `window.on('close')` hides the window instead of quitting unless `app.isQuitting` is true. | MEDIUM | Handled in `src/main/index.ts` and `src/main/windows/main-window.ts#L51-L62`. |
| **Native File Dialogs** | Native Finder file pickers for selecting `.icns`, `.png`, `.jpg`, `.svg`, and `.app` bundles, and destination folder selectors. | `dialog.showOpenDialog` and `dialog.showSaveDialog` with macOS-native file type filters and sheet attachment. | LOW | Implemented in `src/main/ipc/file-handler.ts` (modeled after `moonvert/src/main/ipc/file-handler.ts#L23-L84`). |
| **Native Context Menus** | Right-clicking an app card, canvas, or search result displays standard macOS context menus. | Context menus matching OS styling: "Apply Icon", "Restore Original", "Show in Finder", "Copy ICNS", "Export PNG". | MEDIUM | Main process `Menu.buildFromTemplate` invoked via `ipcMain.handle('menu:show-context')`. |
| **Single Instance Lock** | Launching the app a second time focuses the existing window rather than spawning duplicate instances or corrupting ports. | Electron `app.requestSingleInstanceLock()`; secondary instances transfer CLI arguments or file drop events to primary window. | LOW | Implemented via `makeAppWithSingleInstanceLock` utility factory (matching `moonvert/src/main/index.ts#L96`). |

---

### 1.2 Differentiators (Competitive Advantage & Native Power)

Capabilities that elevate Launchpad Icon Studio beyond standard icon switchers and web tools, providing deep OS integration and agency-grade workflow efficiency.

| Feature | Value Proposition | Complexity | Implementation Strategy |
| :--- | :--- | :--- | :--- |
| **Native OS Drag & Drop onto Canvas & Cards** | Drag `.icns`, `.png`, `.jpg`, `.svg`, or `.app` files directly from Finder into the 512x512 squircle canvas or directly onto any app card in the grid to immediately stage or apply. | MEDIUM | Preload IPC bridge exposes `file:save-dropped-file` & `file:process-dropped-files`. HTML5 drop handlers extract `e.dataTransfer.files[0].path` and pass to native Cocoa pipeline without web upload limits. |
| **macOS Native Clipboard Sync (NSFilenamesPboardType)** | 1-Click "Copy as ICNS" or "Copy File" puts actual macOS file references on the system pasteboard so users can directly paste into Finder, Keynote, Figma, or Xcode. | MEDIUM | `clipboard.writeBuffer('NSFilenamesPboardType', plistData)` in Electron main process (`src/main/ipc/file-handler.ts#L208-L255`), writing temporary `.icns` and `.png` buffers. |
| **System Theme & Accent Synchronization** | The UI seamlessly adapts to macOS Dark/Light mode and system accent color changes in real time, matching OLED liquid glass tokens. | LOW | `nativeTheme.on('updated')` in main process emits `theme:updated` event to renderer via preload bridge (`src/main/ipc/theme-handler.ts`), updating CSS variables dynamically. |
| **Global & Local Power Shortcuts** | Instant keyboard navigation: `Cmd+F` (Focus Search), `Cmd+E` (Export ICNS), `Cmd+G` (Open AI Studio), `Cmd+K` (Command Palette), `Cmd+R` (Refresh Apps/Cache), `Cmd+Shift+R` (Deep Cache Purge). | LOW | Electron Menu accelerators combined with Renderer keyboard event listeners for frictionless keyboard-first workflow. |
| **Offline PyInstaller Standalone Sidecar** | The Python Cocoa NSWorkspace engine, SQLite repair engine, and AGY AI module run as a compiled native Darwin binary (`macOS Icon Studio Engine`) with zero Python/pip installation required by the user. | HIGH | PyInstaller packaging (`launchpad_ico.spec`), supervised by Electron main process (`src/main/services/sidecar-supervisor.ts`) with dynamic port negotiation and automated healthchecking. |
| **Leak-Proof Lifecycle & Zero Orphaned Processes** | Electron main process manages the Python sidecar via PID tracking, graceful SIGTERM / SIGINT handshake, and guaranteed teardown on `app.on('before-quit')` or crash. | MEDIUM | Supervisor registers exit hooks (`process.on('exit')`, `app.on('before-quit')`), dynamic random port discovery (e.g. 50000–65000), and `/api/v1/health` ping polling. |
| **Dock Badge & Long-Task Progress Indication** | Real-time batch progress (e.g., fetching 20 icons from `macosicons.com` or bulk cache purges) reflected on the macOS Dock progress bar and bounce notifications. | LOW | Main process calls `mainWindow.setProgressBar(progress)` and `app.dock.bounce('informational')` on task completion (matching `moonvert/src/main/index.ts#L168-L192`). |
| **Instant Launchpad Ghost Cleaner & SQLite Doctor** | Standalone one-click doctor to repair orphaned launchpad items (e.g. `com.shuffle.app`), verify DB schema integrity, and vacuum SQLite databases with automatic backup. | MEDIUM | Supervised IPC call to Python `core/mac_utils.py#clean_launchpad_ghost_icons()` with live diagnostic reporting directly in the native UI. |

---

### 1.3 Anti-Features (Features to Strictly Avoid)

Practices and anti-patterns that degrade the user experience, violate Apple HIG, or compromise security and stability.

| Anti-Feature | Why Avoided | Technical & User Experience Rationale | Correct Architectural Approach |
| :--- | :--- | :--- | :--- |
| **Browser Tabs & External Web Popups** | Opening browser tabs or new browser windows breaks the self-contained native app feeling and creates context switching. | In-app actions must never launch `http://localhost:...` in Safari or Chrome. External documentation links should be explicitly handled via `shell.openExternal()`. | Use `window.webContents.setWindowOpenHandler(({ url }) => { shell.openExternal(url); return { action: 'deny' }; })` for web links, and keep all application drawers and modal views inside the main window. |
| **Unsafe Node Integration in Renderer** | Enabling `nodeIntegration: true` or `contextIsolation: false` in the renderer exposes the UI to severe Remote Code Execution (RCE) vulnerabilities if external content is loaded. | `nodeIntegration` compromises Electron security boundaries. All filesystem and system operations must route through strict, typed IPC contracts. | Set `nodeIntegration: false`, `contextIsolation: true`, `webSecurity: true` (in production), and expose only explicit methods through `contextBridge.exposeInMainWorld('App', API)`. |
| **Hardcoded Ports (e.g. Fixed 8765)** | Hardcoding the backend HTTP port causes immediate launch failures if another instance is running, or if another local service occupies the port. | Port collisions lead to startup crashes, failed healthchecks, and poor reliability. | Sidecar supervisor finds an available ephemeral port (e.g., via `get-port` or Python `socket.bind(('', 0))`), passes it as `--port <PORT>` to the sidecar, and passes the resolved endpoint to the renderer. |
| **Cloud Telemetry & Tracking Trackers** | Invasive analytics (Google Analytics, Mixpanel, Sentry cloud pinging) violate user privacy and add bloat. | Launchpad Icon Studio is a personal macOS system utility; user application lists and icon customization choices are strictly private. | 100% offline, privacy-first local architecture. Local debug logging written only to `~/Library/Logs/LaunchpadIconStudio/debug.log` when explicitly enabled. |
| **System Integrity Protection (SIP) Violations** | Attempting to force-modify `/System/Applications` (Safari, Finder, Settings) on macOS Sequoia/Sonoma. | Modifying the Signed System Volume (SSV) requires disabling SIP, breaks cryptographic system sealing, and risks boot failures during macOS updates. | Clearly tag SIP-protected applications with a `Protected (macOS System)` badge, provide helpful tooltips explaining Apple's security model, and offer alias launcher creation. |
| **Heavy Framework Runtimes in Electron** | Spawning Next.js SSR or heavy Node background servers alongside Electron and Python. | Multiple runtimes consume excessive RAM (300MB+ idle), increase binary size to >500MB, and introduce complex IPC multi-hop latency. | Ultra-lean, high-performance static bundle built by `electron-vite` with Vanilla TypeScript / Tailwind CSS v4, communicating with the lightweight Python sidecar. |
| **Blocking Main Thread during Cache Purge or AI Synthesis** | Executing synchronous subprocesses (`killall Dock`, SQLite transactions, or AI synthesis) on the main Electron thread freezes the UI and triggers the macOS beachball. | Main thread blocking causes severe jank and unresponsive window controls. | All intensive operations run asynchronously in background threads in Python and communicate progress via non-blocking IPC events (`icon:progress`, `ai:generating`). |

---

## 2. Desktop Feature Architecture & Component Dependencies

### 2.1 System Architecture Diagram

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                                macOS Sequoia / Sonoma / Ventura                        │
└───────────────────────────────────────────┬────────────────────────────────────────────┘
                                            │
┌───────────────────────────────────────────▼────────────────────────────────────────────┐
│                              Electron Main Process (Node.js)                           │
│  ┌─────────────────────────┐ ┌───────────────────────────┐ ┌─────────────────────────┐  │
│  │    Main Window Setup    │ │    Lifecycle Supervisor   │ │      Native Menus       │  │
│  │ (hiddenInset, Vibrancy, │ │ (Python Sidecar Spawner,  │ │ (App Menu, Context,     │  │
│  │  WindowStateKeeper)     │ │  Healthcheck, Port Find)  │ │  Dock Bounce/Progress)  │  │
│  └────────────┬────────────┘ └─────────────┬─────────────┘ └────────────┬────────────┘  │
│               │                            │                            │               │
│  ┌────────────▼────────────────────────────▼────────────────────────────▼────────────┐  │
│  │                      Typed IPC Handler Registry (ipcMain)                         │  │
│  │   • file-handler    • theme-handler    • window-handler   • sidecar-handler       │  │
│  └─────────────────────────────────────────┬─────────────────────────────────────────┘  │
└────────────────────────────────────────────┼────────────────────────────────────────────┘
                                             │ ContextBridge IPC
┌────────────────────────────────────────────▼────────────────────────────────────────────┐
│                             Preload Context Bridge (preload.ts)                         │
│  window.App = { file, theme, window, sidecar, system }                                 │
└────────────────────────────────────────────┬────────────────────────────────────────────┘
                                             │
┌────────────────────────────────────────────▼────────────────────────────────────────────┐
│                              Renderer Process (Vite + Web UI)                          │
│  ┌────────────────────────┐ ┌────────────────────────────┐ ┌─────────────────────────┐  │
│  │ Liquid Glass UI System │ │  512x512 Squircle Studio   │ │   App Grid & Filters    │  │
│  │ (OLED Dark, Doppelrand,│ │ (Retina Canvas, Lucide SVG,│ │ (Fuzzy Search, Running, │  │
│  │  Lenis Smooth Scroll)  │ │  Live Dock Simulator)      │ │  Native Finder Drop)    │  │
│  └────────────┬───────────┘ └──────────────┬─────────────┘ └────────────┬────────────┘  │
│               │                            │                            │               │
│  ┌────────────▼────────────────────────────▼────────────────────────────▼────────────┐  │
│  │                          Renderer API & IPC Client Layer                          │  │
│  └─────────────────────────────────────────┬─────────────────────────────────────────┘  │
└────────────────────────────────────────────┼────────────────────────────────────────────┘
                                             │ HTTP REST / WebSocket (127.0.0.1:<PORT>)
┌────────────────────────────────────────────▼────────────────────────────────────────────┐
│                         Python Standalone Sidecar Engine Daemon                         │
│  ┌─────────────────────────┐ ┌───────────────────────────┐ ┌─────────────────────────┐  │
│  │   mac_icon_studio.py    │ │      core/bridge.py       │ │    core/mac_utils.py    │  │
│  │  (HTTP Server, Dynamic  │ │ (Cocoa NSWorkspace Icon   │ │ (App Scanner, Cache     │  │
│  │   Port, Healthcheck)    │ │  Extraction & Injection)  │ │  Purge, SQLite Doctor)  │  │
│  └────────────┬────────────┘ └─────────────┬─────────────┘ └────────────┬────────────┘  │
│               │                            │                            │               │
│  ┌────────────▼────────────┐ ┌─────────────▼─────────────┐ ┌────────────▼────────────┐  │
│  │    core/agy_engine.py   │ │    core/api_client.py     │ │     core/menu_bar.py    │  │
│  │ (Google Antigravity AI  │ │ (macOSIcons.com REST,     │ │ (Optional Native Cocoa  │  │
│  │  Icon Synthesis Engine) │ │  Multi-DPI ICNS Cache)    │ │  Status Bar Item)       │  │
│  └─────────────────────────┘ └───────────────────────────┘ └─────────────────────────┘  │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

### 2.2 IPC Contracts & Channels Matrix

The typed IPC bridge connects the Electron Main Process with the Renderer UI via `window.App`, maintaining strict separation of concerns and type safety:

| Channel Name | Direction | Payload | Return Value | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| `file:select-files` | Renderer ➔ Main | `{ filters?: FileFilter[], multiple?: boolean }` | `{ canceled: boolean, files: SelectedFile[] }` | Opens native macOS Finder open dialog. |
| `file:process-dropped-files`| Renderer ➔ Main | `{ filePaths: string[] }` | `{ success: boolean, files: SelectedFile[], rejected: string[] }` | Validates and ingests files dropped from OS. |
| `file:save-dropped-file` | Renderer ➔ Main | `{ fileName: string, fileData: ArrayBuffer }` | `{ success: boolean, file?: SelectedFile, error?: string }` | Saves dropped raw buffer to secure temp directory. |
| `file:copy-to-clipboard` | Renderer ➔ Main | `{ files: Array<{ tempPath: string, suggestedFileName: string }> }` | `{ success: boolean, copiedCount: number }` | Copies `.icns` / `.png` to macOS Finder clipboard. |
| `file:save-as` | Renderer ➔ Main | `{ defaultName: string, buffer: ArrayBuffer, type: 'icns'\|'png' }` | `{ success: boolean, path?: string }` | Opens native Save As dialog to export icon. |
| `window:set-size` | Renderer ➔ Main | `{ width: number, height: number }` | `{ success: boolean }` | Adjusts window bounds smoothly. |
| `window:get-size` | Renderer ➔ Main | `void` | `{ width: number, height: number }` | Reads current window dimensions. |
| `theme:get-current` | Renderer ➔ Main | `void` | `{ shouldUseDarkColors: boolean, themeSource: string }` | Retrieves macOS system theme state. |
| `theme:updated` | Main ➔ Renderer (Event) | `{ shouldUseDarkColors: boolean }` | `void` | Emitted when user toggles macOS Appearance in System Settings. |
| `sidecar:get-status` | Renderer ➔ Main | `void` | `{ running: boolean, port: number, pid: number }` | Queries Python daemon status and active port. |
| `sidecar:restart` | Renderer ➔ Main | `void` | `{ success: boolean, newPort?: number }` | Restarts the Python sidecar in case of failure. |
| `system:show-in-folder` | Renderer ➔ Main | `{ path: string }` | `{ success: boolean }` | Reveals application bundle or icon file in Finder. |

---

### 2.3 Feature Dependency Map

```
┌────────────────────────────────────────────────────────┐
│       Electron-Vite Main & Preload Infrastructure       │
│  (electron-vite.config.ts, contextBridge, window.App)  │
└───────────────────────────┬────────────────────────────┘
                            │ provides desktop shell
┌───────────────────────────▼────────────────────────────┐
│        Sidecar Process Supervisor & Daemon Bridge      │
│  (Dynamic Port, Healthcheck, Graceful Teardown)        │
└──────────────┬───────────────────────────┬─────────────┘
               │                           │
┌──────────────▼──────────────┐ ┌──────────▼─────────────┐
│ Native Desktop Enhancements │ │ Python Backend Service │
│ • Native Drag & Drop        │ │ • Cocoa NSWorkspace   │
│ • Clipboard Sync            │ │ • SQLite Doctor        │
│ • System Theme Sync         │ │ • macOSIcons API       │
│ • Traffic Light Insets      │ │ • AGY AI Synthesis     │
└──────────────┬──────────────┘ └──────────┬─────────────┘
               │                           │
               ├───────────────────────────┘
               │ exposes APIs to
┌──────────────▼─────────────────────────────────────────┐
│        Renderer UI Studio (Liquid Dark Glass)          │
│ • 512x512 Canvas Studio  • App List Grid & Search      │
│ • Live Dock Simulator    • AGY AI Generation Drawer    │
│ • Ghost Cleaner Panel    • API Playground              │
└────────────────────────────────────────────────────────┘
```

---

## 3. macOS HIG Desktop Compliance Specifications

To deliver a truly native Apple experience on macOS Sequoia and Sonoma, the application adheres to the following HIG standards:

### 3.1 Window Dimensions & Insets
- **Initial Window Size:** `1120px` width by `760px` height (ideal for viewing the 512x512 canvas and the 4-column app grid simultaneously).
- **Minimum Bounds:** `900px` width by `600px` height (prevents layout clipping on smaller MacBook Air displays).
- **Traffic Light Controls:** Top-left inset at `x: 18px`, `y: 18px`.
- **Drag Header Region:** Height of `52px` reserved at top of the window, leaving an `80px` left margin for traffic light hit-testing safety.

### 3.2 Visual Materials & Depth
- **Backdrop Vibrancy:** Uses Apple `under-window` vibrancy or dark material blur matching `#050505` OLED tone with `0.88` opacity.
- **Doppelrand Double Bezel:** Outer container `rounded-[1.75rem]` (28px) with `border: 1px solid rgba(255, 255, 255, 0.08)`, inner glass panels `rounded-[1.25rem]` (20px) with `border: 1px solid rgba(255, 255, 255, 0.05)`.
- **Continuous Squircle Geometry:** Icon preview viewports and canvas containers follow Apple's exact `0.2237` curvature ratio superellipse.

### 3.3 Typography & Hierarchy
- **System Fonts:** Primary font stack leverages Apple San Francisco (`-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text"`), falling back to `Geist` and `Plus Jakarta Sans`.
- **Font Tracking:** High-contrast header tracking (`letter-spacing: -0.025em`) for modern agency elegance.

---

## 4. Milestone v3.0 Feature Scope & Prioritization Matrix

### 4.1 Prioritization Matrix

| Feature | Category | User Value | Complexity | Priority | Target Phase |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Electron-Vite Core Architecture** | Shell | HIGH | MEDIUM | **P1 (Must-Have)** | Phase 22 |
| **Frameless / HiddenInset Native Window** | HIG | HIGH | LOW | **P1 (Must-Have)** | Phase 22 |
| **Sidecar Process Supervisor & Healthcheck** | Backend | CRITICAL | HIGH | **P1 (Must-Have)** | Phase 23 |
| **Dynamic Port Negotiation & Zero-Orphan Teardown** | Lifecycle | CRITICAL | MEDIUM | **P1 (Must-Have)** | Phase 23 |
| **Typed Electron IPC & Preload Bridge (`window.App`)** | IPC | HIGH | MEDIUM | **P1 (Must-Have)** | Phase 24 |
| **Native Drag & Drop from Finder** | Native UI | HIGH | MEDIUM | **P1 (Must-Have)** | Phase 24 |
| **Native File Dialogs & Save As (.icns / .png)** | Native UI | HIGH | LOW | **P1 (Must-Have)** | Phase 24 |
| **macOS Native Clipboard Sync (ICNS pasteboard)** | Native UI | MEDIUM | MEDIUM | **P2 (Should-Have)** | Phase 24 |
| **System Theme & Appearance Synchronization** | HIG | MEDIUM | LOW | **P1 (Must-Have)** | Phase 24 |
| **PyInstaller Standalone Executable Spec** | Packaging | CRITICAL | HIGH | **P1 (Must-Have)** | Phase 25 |
| **Electron-Builder DMG & .app Packaging** | Distribution | HIGH | MEDIUM | **P1 (Must-Have)** | Phase 25 |
| **Ad-Hoc Code Signing Script for macOS** | Security | HIGH | MEDIUM | **P1 (Must-Have)** | Phase 25 |
| **Dock Progress Bar & Completion Bounce** | HIG | MEDIUM | LOW | **P2 (Should-Have)** | Phase 24 |
| **Global Keyboard Shortcuts & Menu Accelerators** | Ergonomics | MEDIUM | LOW | **P2 (Should-Have)** | Phase 24 |

---

### 4.2 Phase Breakdown for Milestone v3.0

1. **Phase 22: Electron-Vite Architecture & Native Glass Window Scaffold**
   - Setup `electron-vite.config.ts` with main, preload, and renderer targets.
   - Configure `main-window.ts` with `titleBarStyle: 'hiddenInset'`, transparent backdrop, window bounds persistence (`electron-window-state`), and traffic light positioning.
   - Configure custom drag regions and macOS application menu (`menu.ts`).

2. **Phase 23: Background Python Sidecar Process Supervisor & Lifecycle**
   - Implement `sidecar-supervisor.ts` with dynamic port discovery, spawn management, and `/api/v1/health` polling.
   - Implement guaranteed SIGTERM/SIGINT teardown and exit handlers to guarantee zero orphaned Python processes on app quit.
   - Wire backend URL discovery dynamically into renderer API clients.

3. **Phase 24: Secure IPC Bridge, Native Dialogs & OS Drag-and-Drop**
   - Build typed IPC contracts (`IPCChannels` & `IPCEvents` in `src/shared/ipc`).
   - Implement `file-handler.ts` (Finder open dialog, drag-and-drop ingestion, clipboard sync).
   - Implement `theme-handler.ts` and `window-handler.ts`.
   - Connect renderer components (`App.vue` / `main.ts` / Studio canvas) to use native IPC when running in Electron.

4. **Phase 25: PyInstaller Standalone Binary & Electron-Builder DMG Distribution**
   - Author `launchpad_ico.spec` PyInstaller build script producing standalone binary without external Python requirement.
   - Configure `electron-builder.yml` for macOS (`dmg` and `.app` bundles for `arm64` and `x64`).
   - Implement `sign-adhoc-darwin.sh` to strip quarantine attributes and perform deep ad-hoc signing on packaged bundles.
   - Verify zero-dependency execution on clean macOS environments.

---

## 5. Technical Risk & Mitigation Log

| Risk Description | Probability | Impact | Mitigation Strategy |
| :--- | :--- | :--- | :--- |
| **Orphaned Python Processes on Crash/Quit** | MEDIUM | HIGH | 1. Sidecar supervisor passes parent PID to Python sidecar; Python sidecar monitors parent PID heartbeat and exits if parent dies.<br>2. Electron main process registers `app.on('before-quit')`, `process.on('SIGINT')`, and `process.on('uncaughtException')` to explicitly terminate the subprocess child PID. |
| **Port Conflicts on Multi-Launch or Restart** | MEDIUM | MEDIUM | Avoid hardcoded ports (e.g. 8765). Use dynamic port negotiation where Electron finds a free port or Python server binds to port 0 and writes chosen port to stdout/IPC. |
| **macOS Quarantine / Gatekeeper Blocking PyInstaller Binary** | HIGH | HIGH | Use ad-hoc codesigning script (`sign-adhoc-darwin.sh`) that executes `xattr -cr "$APP_PATH"` and `codesign --force --deep --options runtime --sign - "$APP_PATH"` across all bundled binaries and dylibs. |
| **Drag and Drop Security Restrictions in Electron** | LOW | MEDIUM | Set `webSecurity: true` in production while configuring `webPreferences: { preload: ... }` to safely transmit file paths via IPC rather than allowing arbitrary file URL protocols in renderer. |
| **PyObjC / AppKit Main Thread Conflicts** | MEDIUM | HIGH | Ensure Python sidecar runs HTTP server in background thread if AppKit event loop is initialized, or run headless sidecar (`--no-tray`) since Electron manages the native GUI and system menu. |

---

## 6. References & Cross-Project Assets

- **Reference Architecture:** `/Users/chiio/VSCode/moonvert`
  - Window creation factory: `lib/electron-app/factories/windows/create.ts`
  - Main lifecycle: `src/main/index.ts`
  - File & Drop IPC handlers: `src/main/ipc/file-handler.ts`
  - Ad-hoc signing: `scripts/sign-adhoc-darwin.sh`
  - Electron-Vite configuration: `electron.vite.config.ts`
- **Apple Developer Documentation:** Human Interface Guidelines (macOS Windows, Menus, App Icons, Drag and Drop).
- **Project Core Codebase:**
  - Launchpad Core: `core/mac_utils.py` & `core/bridge.py`
  - HTTP Server: `mac_icon_studio.py`
  - Web UI Engine: `web/src/` & `web/dist/`
