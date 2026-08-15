# Phase 10: Preload Context Bridge, Universal Client & Native OS Integrations - Context

**Gathered:** 2026-08-15  
**Status:** Ready for planning  

<domain>
## Phase Boundary

Phase 10 delivers the typed IPC bridge, sandboxed Preload context interface, universal REST API client adapter, and deep macOS native operating system interactions for Launchpad Icon Studio:
1. **Typed IPC Contracts (`NIPC-01`):** Definition of type-safe channels and payloads in `src/shared/ipc-config.ts` covering `dialog:open`, `dialog:save`, `clipboard:write-image`, `clipboard:write-files`, `dock:bounce`, `dock:set-progress`, `dock:set-badge`, `sidecar:get-info`, and `system:get-info`.
2. **Preload ContextBridge (`NIPC-01`):** Sandboxed `window.electronAPI` exposure in `src/preload/index.ts` enforcing `contextIsolation: true`, `sandbox: true`, and `nodeIntegration: false`, wrapping Electron's `webUtils.getPathForFile(file)`.
3. **Main Process IPC Handlers (`NIPC-01`, `NIPC-03`, `NIPC-05`):** Modules `src/main/ipc/dialog-handlers.ts` and `src/main/ipc/system-handlers.ts` registered with `ipcMain.handle`, implementing Cocoa modal sheet dialogs, `NSFilenamesPboardType` XML property list clipboard writes, and `app.dock` bounce/progress controls.
4. **Universal API Client Adapter (`NIPC-04`):** Upgrade of `src/renderer/src/api/client.ts` to dynamically resolve the ephemeral Python sidecar port (`http://127.0.0.1:<PORT>`) and attach the `X-Studio-Token` bearer authentication header, with transparent fallback for standalone browser development (`localhost:5173`).
5. **Native macOS Desktop Integrations (`NIPC-02`, `NIPC-03`, `NIPC-05`):**
   - Finder Drag-and-Drop file ingestion in Canvas Studio and App Grid via `webUtils.getPathForFile`.
   - Direct macOS pasteboard sync for 1-click icon file copying into Finder, Xcode, and Figma.
   - Live macOS Dock progress bar and completion bounce during batch auto-fetch and studio canvas batch injection.

</domain>

<decisions>
## Implementation Decisions

### 1. Typed IPC Contract Design (`src/shared/ipc-config.ts`)
- **D-01:** Channel Registry & Type Mappings: Defined via `IPCChannelMap` and `IPCEventMap` providing strict type inference for all request/response pairs.
- **D-02:** Modal Sheet Window Attachment: All `dialog.showOpenDialog` and `dialog.showSaveDialog` calls resolve the parent window via `BrowserWindow.fromWebContents(event.sender)` to ensure native sheet behavior.

### 2. Preload ContextBridge & Security Isolation (`src/preload/index.ts`)
- **D-03:** Sandboxed Exposure: `window.electronAPI` exposed via `contextBridge.exposeInMainWorld` with zero direct Node.js API leakage.
- **D-04:** Native Drag-and-Drop Resolution: `electronAPI.getPathForFile(file)` delegates to `webUtils.getPathForFile(file)`, resolving real filesystem paths for dropped `.icns`, `.png`, and `.app` bundles in compliance with Electron 30+ sandboxing.

### 3. Direct Clipboard Synchronization (`src/main/ipc/system-handlers.ts`)
- **D-05:** `NSFilenamesPboardType` XML Plist Generation: File paths copied to the clipboard are serialized into standard Apple Property List XML format and written via `clipboard.writeBuffer('NSFilenamesPboardType', Buffer.from(plistData, 'utf-8'))`, enabling native `Cmd+V` file pasting in Finder.
- **D-06:** Raster Image Clipboard Copying: PNG data URLs from the canvas are parsed into `nativeImage.createFromDataURL` and written via `clipboard.writeImage`.

### 4. Universal API Client Adapter (`src/renderer/src/api/client.ts`)
- **D-07:** Ephemeral Port & Token Discovery: The API client queries `window.electronAPI.getSidecarInfo()` on startup, caching `url` (`http://127.0.0.1:<PORT>`) and `token`.
- **D-08:** Transparent Browser Mode: If `window.electronAPI` is undefined (standalone browser mode), the client falls back to `import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8999'`.
- **D-09:** Image Tag Authentication (`?token=`): Because HTML `<img>` elements cannot send custom HTTP headers, `resolveApiUrl(path)` appends `?token=<TOKEN>` for icon previews, and Python's `_is_authenticated` in `mac_icon_studio.py` accepts the `token` query parameter.

### 5. UI Integrations (Canvas Studio, App Grid & Dock)
- **D-10:** Canvas Studio Drag & Drop: `SquircleCanvas` and `StudioWorkspace` handle `dragover`, `dragleave`, and `drop`, resolving dropped assets immediately onto the 1024×1024 canvas.
- **D-11:** App Grid Dropping & Batch Dock Feedback: Dropping a `.app` onto the App Grid selects it. Batch auto-fetch and studio canvas batch injection update `window.electronAPI.dockSetProgress(current / total)` and trigger `window.electronAPI.dockBounce('informational')` upon completion.

### the agent's Discretion
- Provide unified TypeScript helper functions (`isElectronApp()`, `getBackendBaseUrl()`, `resolveApiUrl()`) in `client.ts` to keep UI components free of conditional environment checks.
- Keep XML plist serialization dependency-free using pure string template formatting in `system-handlers.ts`.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Reference Implementations & Production Patterns
- `/Users/chiio/VSCode/moonvert/src/shared/ipc/ipc-config.ts` — Type-safe IPC channels and event mapping matrix.
- `/Users/chiio/VSCode/moonvert/src/preload/file.ts` & `index.ts` — Sandboxed `contextBridge` and `webUtils.getPathForFile` wrapping.
- `/Users/chiio/VSCode/moonvert/src/main/ipc/file-handler.ts` — Native dialog sheets, `NSFilenamesPboardType` plist buffer writing.
- `/Users/chiio/VSCode/moonvert/src/main/ipc/theme-handler.ts` — Native theme synchronizer.

### Target Files to Create / Modify
- `src/shared/ipc-config.ts` — Shared IPC channel definitions, request/response types.
- `src/main/ipc/dialog-handlers.ts` — Native file open/save dialog handlers.
- `src/main/ipc/system-handlers.ts` — System clipboard, dock bounce, dock progress, theme handlers.
- `src/main/index.ts` — Handler registration during application startup.
- `src/preload/index.ts` — Expose typed `window.electronAPI` with `webUtils`.
- `src/renderer/src/api/client.ts` — Dynamic port/token resolution and browser fallback.
- `src/renderer/src/api/appsApi.ts` — Icon URL resolution using dynamic base URL.
- `mac_icon_studio.py` — Support for `?token=` query parameter in `_is_authenticated`.
- `src/renderer/src/components/Studio/SquircleCanvas.ts` & `CanvasToolbar.ts` — Finder Drag & Drop and Clipboard sync buttons.
- `src/renderer/src/components/Explorer/AppGrid.ts` — Finder app bundle drop and Dock progress/bounce integration.

### Research & Requirements
- `.planning/phases/10-preload-context-bridge-universal-client-native-os-integratio/10-RESEARCH.md` — Complete Phase 10 research dossier.
- `.planning/ROADMAP.md` — Phase 10 milestones and criteria.
- `.planning/REQUIREMENTS.md` — Requirements `NIPC-01`, `NIPC-02`, `NIPC-03`, `NIPC-04`, `NIPC-05`.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/main/services/sidecar-service.ts`: Exposes `getSidecarInfo()` providing the dynamic port and auth token.
- `src/renderer/src/services/exportService.ts`: Exports 1024×1024 Retina PNGs, multi-resolution bundles, and data URLs.
- `src/renderer/src/stores/appStore.ts`: Manages application state, batch progress (`$batchProgress`), and selection.
- `src/renderer/src/stores/canvasStore.ts`: Holds reactive canvas state (`$canvasState`).

### Integration Points
- `src/main/index.ts`: Register `registerDialogHandlers()` and `registerSystemHandlers()` inside `app.whenReady()`.
- `src/renderer/src/main.ts`: Initialize API client adapter on app bootstrap.
- `src/renderer/src/components/Studio/CanvasToolbar.ts`: Add "Open Image...", "Save As...", "Copy PNG", and "Copy ICNS" native action buttons.

</code_context>

<specifics>
## Specific Ideas & Edge Cases

- **`webUtils.getPathForFile` Guarantee:** Standard `file.path` is empty in sandboxed Chromium. `webUtils.getPathForFile(file)` must always be used.
- **XML Plist Formatting for `NSFilenamesPboardType`:** Special characters (`&`, `<`, `>`, `"`) in file paths must be XML-escaped in plist builder.
- **Query Param Token in `mac_icon_studio.py`:** Add `_is_authenticated(query_token=params.get('token', [''])[0])` so icon thumbnail previews in `<img>` tags load without 403 errors.
- **Dock Progress Range:** Normal progress is `0.0` to `1.0`. Passing `-1` removes the progress bar cleanly when batch operations complete or fail.
- **Non-macOS Platform Guards:** Wrap all `app.dock` calls with `if (process.platform === 'darwin' && app.dock)` to prevent crashes during cross-platform testing.

</specifics>

<deferred>
## Deferred Ideas

- Dragging generated `.icns` directly *out* of the app into Finder via `webContents.startDrag()` (can be added as an enhancement in future UI polishing).
- Native touchbar shortcuts for MacBook Pro models.

</deferred>

---

*Phase: 10-Preload Context Bridge, Universal Client & Native OS Integrations*  
*Context gathered: 2026-08-15*  
