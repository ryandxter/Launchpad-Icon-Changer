# Milestone v3.0 Requirements: Standalone Electron Desktop App & Native macOS Architecture

## Requirements

### 1. Toolchain & Multi-Target Scaffolding (`TOOL`)
- [ ] **TOOL-01**: Configure `electron.vite.config.ts`, unified build toolchain, and npm scripts (`dev`, `build`, `preview`, `build:adhoc`, `clean:dev`).
- [ ] **TOOL-02**: Establish multi-target TypeScript configurations (`tsconfig.json`, `tsconfig.node.json`, `tsconfig.web.json`) supporting Main (`src/main`), Preload (`src/preload`), and Renderer (`web/`).

### 2. Native Window Architecture & Glass Shell (`WIND`)
- [ ] **WIND-01**: Implement native macOS BrowserWindow with `titleBarStyle: 'hiddenInset'`, `trafficLightPosition: { x: 18, y: 18 }`, `vibrancy: 'under-window'`, and frameless drag header regions.
- [ ] **WIND-02**: Implement window state persistence (`electron-window-state`) storing and restoring dimensions, position, and display coordinates.
- [ ] **WIND-03**: Configure single-instance application lock (`makeAppWithSingleInstanceLock`) with re-focusing and macOS `open-file` event routing.
- [ ] **WIND-04**: Build native macOS application menu (`Cmd+Q`, `Cmd+W`, `Cmd+,`, `Cmd+H`), native About panel, and contextual right-click menus.

### 3. Python Lifecycle & Anti-Zombie Supervisor (`DAEM`)
- [ ] **DAEM-01**: Implement dynamic ephemeral port allocation and readiness probe polling (`/api/health` or `/api/apps`) before window display.
- [ ] **DAEM-02**: Implement cryptographic bearer authentication token (`X-Studio-Token`) generated on startup and required on all REST API endpoints.
- [ ] **DAEM-03**: Integrate dual-watchdog anti-zombie supervision in Python (`stdin` pipe listener + parent PID poller) guaranteeing instant exit on parent process death.
- [ ] **DAEM-04**: Build graceful shutdown coordinator in Electron (`/api/shutdown` call + `SIGTERM` + fail-safe `SIGKILL` timeout) tied to `app.on('before-quit')` and `process.on('exit')`.

### 4. IPC Bridge & Native OS Integrations (`NIPC`)
- [ ] **NIPC-01**: Implement sandboxed Preload context bridge (`window.electronAPI`) exposing native macOS file open and save dialogs (`dialog.showOpenDialog`, `dialog.showSaveDialog`).
- [ ] **NIPC-02**: Implement native macOS Drag-and-Drop file ingestion from Finder directly into Canvas Studio and App Grid via `webUtils.getPathForFile`.
- [ ] **NIPC-03**: Implement direct macOS clipboard sync (`NSFilenamesPboardType` / PNG buffer) for 1-click icon pasting into Finder, Keynote, Figma, and Xcode.
- [ ] **NIPC-04**: Update `client.ts` to dynamically resolve backend port and bearer token in Electron while maintaining transparent fallback for standalone browser dev mode.
- [ ] **NIPC-05**: Implement native macOS Dock integration (dock bouncing on task completion, dock icon badge, and progress bar indicator).

### 5. Standalone Binary Sidecar & Precompiled Helper (`SIDE`)
- [ ] **SIDE-01**: Build precompiled universal Mach-O Swift helper (`launchpad_helper`) removing runtime `swift` CLI compilation requirement.
- [ ] **SIDE-02**: Implement standalone PyInstaller build spec (`launchpad_ico.spec`) and build script (`scripts/build-python-darwin.sh`) producing `--onedir` Mach-O binary in `dist/python/darwin/`.
- [ ] **SIDE-03**: Implement sidecar binary preflight service detecting whether to spawn the precompiled PyInstaller binary (in packaged app) or virtualenv python (in local dev).

### 6. Packaging, Hardened Runtime & DMG Distribution (`PACK`)
- [ ] **PACK-01**: Configure `electron-builder.ts` with macOS metadata, `extraResources` asset mapping, and hardened runtime entitlements (`entitlements.mac.plist`).
- [ ] **PACK-02**: Create ad-hoc code signing script (`scripts/sign-adhoc-darwin.sh`) executing deep recursive signing across all nested binaries and frameworks.
- [ ] **PACK-03**: Implement automated packaging pipeline generating clean, distributable macOS DMG and `.app` bundles with zero dependency friction.

---

## Future Requirements

- **AUTO-01**: Automatic in-app background updater using `electron-updater` and GitHub Releases.
- **TRAY-01**: Native Electron Tray status item with quick actions (purge cache, launchpad doctor) when window is hidden.

---

## Out of Scope

- **Non-macOS platforms**: Windows and Linux are excluded as Cocoa NSWorkspace and Launchpad SQLite are macOS-exclusive.
- **Mandatory Cloud Accounts**: All app operations remain 100% local with optional cloud icon search APIs.
- **Heavy Frontend Frameworks**: Preserving lightweight vanilla TypeScript + Tailwind v4 + Canvas Studio without React/Vue overhead.

---

## Traceability

| Requirement ID | Phase | Plan | Status |
|---|---|---|---|
| `TOOL-01` | Phase 8 | — | Pending |
| `TOOL-02` | Phase 8 | — | Pending |
| `WIND-01` | Phase 8 | — | Pending |
| `WIND-02` | Phase 8 | — | Pending |
| `WIND-03` | Phase 8 | — | Pending |
| `WIND-04` | Phase 8 | — | Pending |
| `DAEM-01` | Phase 9 | — | Pending |
| `DAEM-02` | Phase 9 | — | Pending |
| `DAEM-03` | Phase 9 | — | Pending |
| `DAEM-04` | Phase 9 | — | Pending |
| `NIPC-01` | Phase 10 | — | Pending |
| `NIPC-02` | Phase 10 | — | Pending |
| `NIPC-03` | Phase 10 | — | Pending |
| `NIPC-04` | Phase 10 | — | Pending |
| `NIPC-05` | Phase 10 | — | Pending |
| `SIDE-01` | Phase 11 | — | Pending |
| `SIDE-02` | Phase 11 | — | Pending |
| `SIDE-03` | Phase 11 | — | Pending |
| `PACK-01` | Phase 12 | — | Pending |
| `PACK-02` | Phase 12 | — | Pending |
| `PACK-03` | Phase 12 | — | Pending |
