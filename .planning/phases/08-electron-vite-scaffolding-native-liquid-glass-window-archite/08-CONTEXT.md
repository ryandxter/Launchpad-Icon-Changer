# Phase 8: Electron-Vite Scaffolding & Native Liquid Glass Window Architecture - Context

**Gathered:** 2026-08-15
**Status:** Ready for planning

<domain>
## Phase Boundary

Phase 8 delivers the foundational desktop transformation for Launchpad Icon Studio:
1. Unified `electron-vite` build pipeline supporting `src/main`, `src/preload`, and `src/renderer`.
2. Clean migration of existing frontend source from `web/` into `src/renderer/`.
3. Native macOS `BrowserWindow` with `titleBarStyle: 'hiddenInset'`, `trafficLightPosition: { x: 18, y: 18 }`, `vibrancy: 'under-window'`, and 52px drag regions with 84px traffic light safe clearance.
4. Window state persistence using `electron-window-state` (saving/restoring dimensions, coordinates, display mapping).
5. Single-instance application lock (`makeAppWithSingleInstanceLock`) with duplicate focus management and macOS `open-file` event hooks.
6. Native macOS application menus (`Cmd+Q`, `Cmd+W`, `Cmd+,`, `Cmd+H`, `Cmd+R`, `Cmd+E`) and native About panel.

</domain>

<decisions>
## Implementation Decisions

### 1. Window Framing & macOS Titlebar Style
- **D-01:** Modern macOS Hidden Inset: Use `titleBarStyle: 'hiddenInset'`, `trafficLightPosition: { x: 18, y: 18 }`, `frame: false`, and `vibrancy: 'under-window'`.
- **D-02:** Header Drag Region: Define a 52px top drag bar with `-webkit-app-region: drag` and an 84px left safe margin to prevent header buttons or logo from overlapping the macOS traffic light controls. Interactive buttons/inputs within the header use `-webkit-app-region: no-drag`.

### 2. Project Source Structure & Layout
- **D-03:** Standard Clean Source Architecture (modeled after `moonvert` and `electron-vite` best practices):
  - `src/main/` — Electron main process (`index.ts`, `windows/main-window.ts`, `menu.ts`, `services/`, `ipc/`).
  - `src/preload/` — Sandboxed preload script (`index.ts`, context bridge).
  - `src/renderer/` — Vite UI source code migrated from `web/` (`index.html`, `src/main.ts`, `src/components/`, `src/styles/`, `src/api/`).
  - `src/shared/` — Shared IPC event constants, types, and configurations.
- **D-04:** Multi-Target TypeScript Reference:
  - `tsconfig.json` (composite root).
  - `tsconfig.node.json` (for `src/main` and `src/preload`).
  - `tsconfig.web.json` (for `src/renderer`).

### 3. Pitfalls & Anti-Zombie Constraints Closure
- **D-05:** Ephemeral Port Discovery & Bearer Auth:
  - Main process binds to port 0 to obtain an ephemeral free port, eliminating port collisions.
  - Generates a 256-bit cryptographic bearer token (`X-Studio-Token`) required on all REST API endpoints.
- **D-06:** Multi-Tier Anti-Zombie Process Supervision:
  - Dual watchdogs in Python: stdin EOF pipe monitor + parent PID heartbeat polling (`os.getppid() == 1` or `os.kill(parent_pid, 0)`).
  - Main process graceful shutdown coordinator: `POST /api/shutdown` -> POSIX `SIGTERM` -> 1500ms `SIGKILL` tree cleanup on `before-quit` and `process.on('exit')`.
- **D-07:** macOS Hardened Runtime & Codesigning:
  - Inside-out recursive ad-hoc signing script (`scripts/sign-adhoc-darwin.sh`) using entitlements (`entitlements.mac.plist` with `allow-jit` and `disable-library-validation`).
- **D-08:** Cocoa Engine Headless Mode:
  - Python backend runs in headless sidecar daemon mode, delegating all UI, menus, dock, and notification management to Electron Main.

### 4. Native OS File Pickers & Dialogs
- **D-09:** Native Cocoa Dialog Sheets: Use Electron `dialog.showOpenDialog` and `dialog.showSaveDialog` attached as native macOS modal sheets to the main window.
- **D-10:** Drag-and-Drop Ingestion: Use `webUtils.getPathForFile(file)` in Preload to resolve real filesystem paths for dragged `.icns`, `.png`, and `.app` bundles directly into Canvas Studio and App Grid.

### the agent's Discretion
- Window default dimensions set to 1240x820 with a minimum size of 960x640.
- Dark theme styling automatically synchronized with macOS system appearance (`nativeTheme`).
- Smooth CSS backdrop blur transitions for liquid dark glassmorphism.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Electron Architecture & Reference Implementation
- `/Users/chiio/VSCode/moonvert/package.json` — Production package scripts and dependency architecture.
- `/Users/chiio/VSCode/moonvert/electron.vite.config.ts` — Multi-target Vite configuration for Electron.
- `/Users/chiio/VSCode/moonvert/src/main/index.ts` — Single-instance lock, window lifecycle, and macOS event hooks.
- `/Users/chiio/VSCode/moonvert/src/main/windows/main-window.ts` — Window configuration, traffic lights, and state persistence.

### Planning & Research Dossiers
- `.planning/research/SUMMARY.md` — Milestone v3.0 architecture synthesis.
- `.planning/research/STACK.md` — Dependencies, versions, and build scripts.
- `.planning/research/FEATURES.md` — macOS HIG desktop features and IPC matrix.
- `.planning/research/ARCHITECTURE.md` — Process isolation, dynamic ports, and preload context bridge.
- `.planning/research/PITFALLS.md` — Process supervision, zombie prevention, and ad-hoc signing.
- `.planning/ROADMAP.md` — Phase 8 through 12 execution plan.
- `.planning/REQUIREMENTS.md` — Scoped requirements (`TOOL-01..02`, `WIND-01..04`, `DAEM-01..04`, `NIPC-01..05`, `SIDE-01..03`, `PACK-01..03`).

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `web/src/` (to be migrated to `src/renderer/`):
  - Canvas Studio (`CanvasStudio.ts`, `SquircleEngine.ts`): 512x512 retina canvas editor with double-bezel export.
  - App Grid (`AppGrid.ts`, `AppCard.ts`): Fuzzy search and 1-click icon injection interface.
  - Navigation Island (`IslandNav.ts`): Responsive floating glass navbar.
  - Design Tokens (`styles/index.css`): Liquid Dark Glass, OLED backdrop (`#050505`), radial mesh gradient lighting.
- `mac_icon_studio.py`: REST API server and Cocoa bridge to be supervised by Electron Main.

### Established Patterns
- Liquid Dark Glass aesthetic: `rgba(18, 18, 24, 0.75)` with `backdrop-filter: blur(20px)` and double-bezel borders.
- Nanostores state management for lightweight reactive state across components.

### Integration Points
- `src/main/index.ts` will spawn `src/main/windows/main-window.ts`.
- `src/preload/index.ts` will bridge window management, file dialogs, and backend URL discovery.
- `src/renderer/src/main.ts` will bootstrap the frontend within Electron's Chromium runtime.

</code_context>

<specifics>
## Specific Ideas
- The window should feel like a native macOS Sonoma/Sequoia utility (like Linear, Raycast, or Moonvert).
- Top bar should smoothly drag the window from any non-interactive surface.
- Native traffic lights should be perfectly aligned at `{ x: 18, y: 18 }`.

</specifics>

<deferred>
## Deferred Ideas

- In-app automatic updates via `electron-updater` (future milestone).
- Native menubar tray companion mode (future milestone).

</deferred>

---

*Phase: 08-Electron-Vite Scaffolding & Native Liquid Glass Window Architecture*
*Context gathered: 2026-08-15*
