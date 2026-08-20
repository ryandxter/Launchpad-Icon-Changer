# Phase 10: Preload Context Bridge, Universal Client & Native OS Integrations - Research

**Domain:** Electron 39+ Sandboxed IPC, ContextBridge Architecture, macOS Native Dialogs, Direct Clipboard Synchronization (`NSFilenamesPboardType`), Finder Drag-and-Drop (`webUtils`), Universal API Client Adapter, and macOS Dock Progress & Bounce  
**Target Codebase:** `/Users/chiio/VSCode/launchpad-ico`  
**Reference Implementations:** `/Users/chiio/VSCode/moonvert/src/preload/`, `/Users/chiio/VSCode/moonvert/src/main/ipc/`, `/Users/chiio/VSCode/launchpad-ico/src/`  
**Author:** GSD Phase Researcher  
**Date:** 2026-08-15  
**Status:** Completed & Grounded  

---

## 1. Executive Summary

Phase 10 delivers the **deep macOS native integration and secure IPC layer** for Launchpad Icon Studio Milestone v3.0. In this phase, the application establishes the bidirectional bridge between Electron's Node.js Main Process and the Chromium Web Renderer via a sandboxed Preload ContextBridge (`window.electronAPI`).

This phase unlocks first-class macOS desktop capabilities:
1. **Sandboxed Preload ContextBridge (`NIPC-01`):** Securely exposes typed OS methods to the renderer while enforcing `contextIsolation: true`, `sandbox: true`, and `nodeIntegration: false`.
2. **Native File Open & Save Sheets (`NIPC-01`):** Replaces HTML5 `<input type="file">` prompts with native macOS Cocoa file dialog sheets (`dialog.showOpenDialog`, `dialog.showSaveDialog`) with `.icns`, `.png`, `.svg`, and `.app` filters.
3. **Finder Drag-and-Drop Ingestion (`NIPC-02`):** Direct drag-and-drop of `.png`, `.icns`, or `.app` bundles from macOS Finder into the 1024×1024 Canvas Studio and App Grid using `webUtils.getPathForFile(file)`.
4. **Direct macOS Clipboard Synchronization (`NIPC-03`):** 1-Click "Copy as ICNS" writes native macOS file references directly to the system pasteboard via `NSFilenamesPboardType` XML property lists, enabling immediate `Cmd+V` file pasting into Finder, Xcode, Figma, and Keynote, alongside raw image buffer clipboard copying.
5. **Universal API Client Adapter (`NIPC-04`):** Upgrades `src/renderer/src/api/client.ts` to dynamically resolve the ephemeral Python sidecar port (`http://127.0.0.1:<PORT>`) and attach the cryptographic `X-Studio-Token` header to all outgoing HTTP requests, while preserving seamless fallback for standalone browser development (`localhost:5173`).
6. **Native macOS Dock Progress & Bounce (`NIPC-05`):** Long batch operations (batch icon auto-fetching, studio canvas multi-app injection) update the macOS Dock progress bar (`mainWindow.setProgressBar`) and trigger an informational dock bounce (`app.dock.bounce('informational')`) on completion.

---

## 2. Requirements Traceability Matrix

| Requirement ID | Requirement Description | Technical Solution & Component |
|---|---|---|
| **`NIPC-01`** | Sandboxed Preload context bridge (`window.electronAPI`) exposing native macOS file open and save dialogs (`dialog.showOpenDialog`, `dialog.showSaveDialog`) | `src/shared/ipc-config.ts` typed channels + `src/preload/index.ts` `contextBridge.exposeInMainWorld` + `src/main/ipc/dialog-handlers.ts` registered with `ipcMain.handle`. |
| **`NIPC-02`** | Native macOS Drag-and-Drop file ingestion from Finder directly into Canvas Studio and App Grid via `webUtils.getPathForFile` | `src/preload/index.ts` wrapping `webUtils.getPathForFile(file)` + drop handlers in `SquircleCanvas.ts`, `StudioWorkspace.ts`, and `AppGrid.ts`. |
| **`NIPC-03`** | Direct macOS clipboard sync (`NSFilenamesPboardType` / PNG buffer) for 1-click icon pasting into Finder, Keynote, Figma, and Xcode | `src/main/ipc/system-handlers.ts` generating `NSFilenamesPboardType` plist buffer and `nativeImage` raster writes into `clipboard`. |
| **`NIPC-04`** | Universal API client adapter with dynamic port resolution and browser fallback | `src/renderer/src/api/client.ts` querying `window.electronAPI.getSidecarInfo()` on initialization, injecting `X-Studio-Token`, and providing sync/async URL helpers with browser fallback. |
| **`NIPC-05`** | Native macOS Dock integration (dock bouncing on task completion, dock icon badge, and progress bar indicator) | `src/main/ipc/system-handlers.ts` invoking `app.dock.bounce()`, `app.dock.setBadge()`, and `BrowserWindow.setProgressBar()`. |

---

## 3. Architecture Topology & Process Isolation

```
┌────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                    ELECTRON MAIN PROCESS (Node.js)                                     │
│  src/main/                                                                                             │
│  ┌───────────────────────────┐  ┌─────────────────────────────┐  ┌──────────────────────────────────┐  │
│  │    Dialog IPC Handlers    │  │    System IPC Handlers      │  │     Sidecar Supervisor (Port)    │  │
│  │  - dialog:open            │  │  - clipboard:write-image    │  │  - port: dynamic ephemeral      │  │
│  │  - dialog:save            │  │  - clipboard:write-files    │  │  - token: 256-bit crypto auth   │  │
│  │  (Cocoa Sheet Attachment) │  │  - dock:bounce, dock:prog   │  │  - SidecarService.getInstance() │  │
│  └─────────────┬─────────────┘  └──────────────┬──────────────┘  └────────────────┬─────────────────┘  │
│                │                               │                                  │                    │
│                └───────────────────────────────┼──────────────────────────────────┘                    │
│                                                │ ipcMain.handle(...)                                   │
└────────────────────────────────────────────────┼───────────────────────────────────────────────────────┘
                                                 │
                                     Secure IPC (contextBridge)
                                                 │
┌────────────────────────────────────────────────▼───────────────────────────────────────────────────────┐
│                                       PRELOAD ISOLATION LAYER                                          │
│  src/preload/index.ts                                                                                  │
│  - contextIsolation: true | sandbox: true | nodeIntegration: false                                    │
│  - Exposes typed `window.electronAPI`                                                                  │
│  - webUtils.getPathForFile(file) -> resolves absolute filesystem paths from Drag & Drop                │
└────────────────────────────────────────────────┬───────────────────────────────────────────────────────┘
                                                 │
                                                 ▼
┌────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                   ELECTRON RENDERER PROCESS (Vite UI)                                  │
│  src/renderer/src/                                                                                     │
│  ┌──────────────────────────────────────────────────────────────────────────────────────────────────┐  │
│  │ Universal API Client (`src/renderer/src/api/client.ts`)                                          │  │
│  │ - Electron Mode: dynamic base URL `http://127.0.0.1:<PORT>` + `X-Studio-Token` header            │  │
│  │ - Browser Dev Mode: fallback `http://127.0.0.1:8999` + standard HTML5 file inputs                │  │
│  └─────────────────────────────────────────────┬────────────────────────────────────────────────────┘  │
│  ┌─────────────────────────────────────────────┴────────────────────────────────────────────────────┐  │
│  │ UI Interactions:                                                                                 │  │
│  │ - Canvas Studio: Finder Drag & Drop (.png, .icns, .app), Open Sheet, Save Sheet, Copy to Clip   │  │
│  │ - App Explorer: Finder Drop App to Inspect, Batch Progress -> macOS Dock Progress & Bounce       │  │
│  └──────────────────────────────────────────────────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 4. Deep Dive 1: Typed IPC Contract & Channel Specification (`src/shared/ipc-config.ts`)

To ensure compile-time type safety across Main, Preload, and Renderer without runtime boilerplate, all channels, request payloads, and response interfaces are defined in `src/shared/ipc-config.ts`.

### 4.1 Interface Definitions

```typescript
// src/shared/ipc-config.ts

export interface OpenFileDialogOptions {
  title?: string;
  defaultPath?: string;
  buttonLabel?: string;
  filters?: Array<{ name: string; extensions: string[] }>;
  properties?: Array<'openFile' | 'openDirectory' | 'multiSelections' | 'treatPackageAsDirectory'>;
}

export interface OpenFileDialogResult {
  canceled: boolean;
  filePaths: string[];
}

export interface SaveFileDialogOptions {
  title?: string;
  defaultPath?: string;
  buttonLabel?: string;
  filters?: Array<{ name: string; extensions: string[] }>;
}

export interface SaveFileDialogResult {
  canceled: boolean;
  filePath?: string;
}

export interface WriteImageToClipboardRequest {
  dataUrl: string; // Base64 data URL (data:image/png;base64,...)
}

export interface WriteFilesToClipboardRequest {
  filePaths: string[]; // Array of absolute filesystem paths
}

export interface ClipboardResult {
  success: boolean;
  copiedCount?: number;
  error?: string;
}

export interface DockBounceRequest {
  type?: 'critical' | 'informational';
}

export interface DockBounceResult {
  id: number;
}

export interface DockBadgeRequest {
  text: string;
}

export interface DockProgressRequest {
  progress: number; // 0.0 to 1.0, or -1 to clear
}

export interface SidecarInfoResult {
  port: number;
  token: string;
  url: string;
  pid?: number;
}

export interface SystemInfoResult {
  version: string;
  platform: NodeJS.Platform;
  arch: string;
  isPackaged: boolean;
}

export interface ThemeResult {
  shouldUseDarkColors: boolean;
  themeSource: 'system' | 'light' | 'dark';
}
```

### 4.2 Channel Map & Constant Registries

```typescript
// Type-safe IPC Channel to Request/Response Mapping
export type IPCChannelMap = {
  // Dialogs
  'dialog:open': {
    request: OpenFileDialogOptions | undefined;
    response: OpenFileDialogResult;
  };
  'dialog:save': {
    request: SaveFileDialogOptions | undefined;
    response: SaveFileDialogResult;
  };

  // Clipboard
  'clipboard:write-image': {
    request: WriteImageToClipboardRequest;
    response: ClipboardResult;
  };
  'clipboard:write-files': {
    request: WriteFilesToClipboardRequest;
    response: ClipboardResult;
  };

  // Dock
  'dock:bounce': {
    request: DockBounceRequest | undefined;
    response: DockBounceResult;
  };
  'dock:cancel-bounce': {
    request: { id: number };
    response: { success: boolean };
  };
  'dock:set-badge': {
    request: DockBadgeRequest;
    response: { success: boolean };
  };
  'dock:set-progress': {
    request: DockProgressRequest;
    response: { success: boolean };
  };

  // System & Sidecar
  'sidecar:get-info': {
    request: void;
    response: SidecarInfoResult | null;
  };
  'system:get-info': {
    request: void;
    response: SystemInfoResult;
  };
  'system:show-item-in-folder': {
    request: { fullPath: string };
    response: { success: boolean };
  };
  'system:open-external': {
    request: { url: string };
    response: { success: boolean };
  };

  // Theme
  'theme:get-current': {
    request: void;
    response: ThemeResult;
  };
};

export type IPCEventMap = {
  'theme:updated': ThemeResult;
  'menu:action-triggered': string;
  'app:file-opened-with': string[];
};

export type IPCChannel = keyof IPCChannelMap;
export type IPCEvent = keyof IPCEventMap;

export type IPCRequest<T extends IPCChannel> = IPCChannelMap[T]['request'];
export type IPCResponse<T extends IPCChannel> = IPCChannelMap[T]['response'];
export type IPCEventData<T extends IPCEvent> = IPCEventMap[T];

export const IPCChannels = {
  dialog: {
    open: 'dialog:open',
    save: 'dialog:save',
  },
  clipboard: {
    writeImage: 'clipboard:write-image',
    writeFiles: 'clipboard:write-files',
  },
  dock: {
    bounce: 'dock:bounce',
    cancelBounce: 'dock:cancel-bounce',
    setBadge: 'dock:set-badge',
    setProgress: 'dock:set-progress',
  },
  sidecar: {
    getInfo: 'sidecar:get-info',
  },
  system: {
    getInfo: 'system:get-info',
    showItemInFolder: 'system:show-item-in-folder',
    openExternal: 'system:open-external',
  },
  theme: {
    getCurrent: 'theme:get-current',
  },
} as const satisfies Record<string, Record<string, IPCChannel>>;

export const IPCEvents = {
  theme: {
    updated: 'theme:updated',
  },
  menu: {
    actionTriggered: 'menu:action-triggered',
  },
  app: {
    fileOpenedWith: 'app:file-opened-with',
  },
} as const satisfies Record<string, Record<string, IPCEvent>>;
```

---

## 5. Deep Dive 2: Main Process IPC Handlers

The Main Process registers handlers using `ipcMain.handle` partitioned into distinct, testable modules: `src/main/ipc/dialog-handlers.ts` and `src/main/ipc/system-handlers.ts`.

### 5.1 Native Dialog Handlers (`src/main/ipc/dialog-handlers.ts`)

Native file dialogs in macOS must attach to the requesting parent window as a Cocoa modal sheet, preventing user confusion:

```typescript
// src/main/ipc/dialog-handlers.ts
import { BrowserWindow, dialog, ipcMain } from 'electron';
import {
  IPCChannels,
  type OpenFileDialogOptions,
  type OpenFileDialogResult,
  type SaveFileDialogOptions,
  type SaveFileDialogResult,
} from '../../shared/ipc-config';

export function registerDialogHandlers(): void {
  // Open File / Directory Sheet
  ipcMain.handle(
    IPCChannels.dialog.open,
    async (event, options?: OpenFileDialogOptions): Promise<OpenFileDialogResult> => {
      const window = BrowserWindow.fromWebContents(event.sender) || BrowserWindow.getFocusedWindow();
      if (!window) {
        return { canceled: true, filePaths: [] };
      }

      const defaultFilters = [
        { name: 'macOS Icons & Applications', extensions: ['icns', 'png', 'jpg', 'jpeg', 'svg', 'app'] },
        { name: 'All Files', extensions: ['*'] },
      ];

      const result = await dialog.showOpenDialog(window, {
        title: options?.title || 'Select Image or Application',
        defaultPath: options?.defaultPath,
        buttonLabel: options?.buttonLabel || 'Open',
        filters: options?.filters || defaultFilters,
        properties: options?.properties || ['openFile', 'treatPackageAsDirectory'],
      });

      return {
        canceled: result.canceled,
        filePaths: result.filePaths,
      };
    }
  );

  // Save File Sheet
  ipcMain.handle(
    IPCChannels.dialog.save,
    async (event, options?: SaveFileDialogOptions): Promise<SaveFileDialogResult> => {
      const window = BrowserWindow.fromWebContents(event.sender) || BrowserWindow.getFocusedWindow();
      if (!window) {
        return { canceled: true };
      }

      const defaultFilters = [
        { name: 'PNG Image', extensions: ['png'] },
        { name: 'Apple ICNS Icon', extensions: ['icns'] },
      ];

      const result = await dialog.showSaveDialog(window, {
        title: options?.title || 'Save Icon',
        defaultPath: options?.defaultPath || 'macos-icon.png',
        buttonLabel: options?.buttonLabel || 'Save',
        filters: options?.filters || defaultFilters,
      });

      return {
        canceled: result.canceled,
        filePath: result.filePath,
      };
    }
  );
}

export function unregisterDialogHandlers(): void {
  ipcMain.removeHandler(IPCChannels.dialog.open);
  ipcMain.removeHandler(IPCChannels.dialog.save);
}
```

### 5.2 System, Clipboard & Dock Handlers (`src/main/ipc/system-handlers.ts`)

#### Clipboard Sync via `NSFilenamesPboardType`:
When copying a file on macOS so that Finder, Xcode, or Figma can paste the actual `.icns` or `.png` file with `Cmd+V`, the macOS Pasteboard expects `NSFilenamesPboardType` formatted as an Apple XML Property List (plist) containing an array of absolute file path strings.

```typescript
// XML Plist Serializer for macOS Filename Pasteboard
function buildFilenamesPlist(filePaths: string[]): string {
  const items = filePaths
    .map((p) => `\t<string>${escapeXml(p)}</string>`)
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<array>
${items}
</array>
</plist>`;
}

function escapeXml(unsafe: string): string {
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}
```

#### System Handler Implementation:
```typescript
// src/main/ipc/system-handlers.ts
import { app, BrowserWindow, clipboard, ipcMain, nativeImage, nativeTheme, shell } from 'electron';
import { SidecarService } from '../services/sidecar-service';
import {
  IPCChannels,
  IPCEvents,
  type ClipboardResult,
  type DockBadgeRequest,
  type DockBounceRequest,
  type DockBounceResult,
  type DockProgressRequest,
  type SidecarInfoResult,
  type SystemInfoResult,
  type ThemeResult,
  type WriteFilesToClipboardRequest,
  type WriteImageToClipboardRequest,
} from '../../shared/ipc-config';

export function registerSystemHandlers(): void {
  // Sidecar Daemon Connection Info
  ipcMain.handle(IPCChannels.sidecar.getInfo, async (): Promise<SidecarInfoResult | null> => {
    const sidecar = SidecarService.getInstance();
    const info = sidecar.getSidecarInfo();
    if (!info) return null;
    return {
      port: info.port,
      token: info.token,
      url: info.url,
      pid: info.pid,
    };
  });

  // System Environment Info
  ipcMain.handle(IPCChannels.system.getInfo, async (): Promise<SystemInfoResult> => {
    return {
      version: app.getVersion(),
      platform: process.platform,
      arch: process.arch,
      isPackaged: app.isPackaged,
    };
  });

  // Reveal Item in Finder
  ipcMain.handle(
    IPCChannels.system.showItemInFolder,
    async (_event, { fullPath }: { fullPath: string }): Promise<{ success: boolean }> => {
      try {
        shell.showItemInFolder(fullPath);
        return { success: true };
      } catch {
        return { success: false };
      }
    }
  );

  // Open External URL in Default Browser
  ipcMain.handle(
    IPCChannels.system.openExternal,
    async (_event, { url }: { url: string }): Promise<{ success: boolean }> => {
      try {
        if (url.startsWith('https://') || url.startsWith('http://')) {
          await shell.openExternal(url);
          return { success: true };
        }
        return { success: false };
      } catch {
        return { success: false };
      }
    }
  );

  // Clipboard: Write Raster Image Buffer
  ipcMain.handle(
    IPCChannels.clipboard.writeImage,
    async (_event, { dataUrl }: WriteImageToClipboardRequest): Promise<ClipboardResult> => {
      try {
        const image = nativeImage.createFromDataURL(dataUrl);
        if (image.isEmpty()) {
          return { success: false, error: 'Empty or invalid image data URL provided' };
        }
        clipboard.writeImage(image);
        return { success: true, copiedCount: 1 };
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Clipboard write failed';
        return { success: false, error: msg };
      }
    }
  );

  // Clipboard: Write File References (NSFilenamesPboardType for macOS Finder Paste)
  ipcMain.handle(
    IPCChannels.clipboard.writeFiles,
    async (_event, { filePaths }: WriteFilesToClipboardRequest): Promise<ClipboardResult> => {
      try {
        if (process.platform === 'darwin') {
          const plistData = buildFilenamesPlist(filePaths);
          clipboard.writeBuffer('NSFilenamesPboardType', Buffer.from(plistData, 'utf-8'));
          return { success: true, copiedCount: filePaths.length };
        } else {
          return { success: false, error: 'File clipboard sync is macOS-exclusive' };
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Clipboard file copy failed';
        return { success: false, error: msg };
      }
    }
  );

  // Dock: Bounce Notification
  ipcMain.handle(
    IPCChannels.dock.bounce,
    async (_event, request?: DockBounceRequest): Promise<DockBounceResult> => {
      if (process.platform === 'darwin' && app.dock) {
        const bounceType = request?.type || 'informational';
        const id = app.dock.bounce(bounceType);
        return { id };
      }
      return { id: -1 };
    }
  );

  // Dock: Cancel Bounce
  ipcMain.handle(
    IPCChannels.dock.cancelBounce,
    async (_event, { id }: { id: number }): Promise<{ success: boolean }> => {
      if (process.platform === 'darwin' && app.dock && id >= 0) {
        app.dock.cancelBounce(id);
        return { success: true };
      }
      return { success: false };
    }
  );

  // Dock: Set Badge Count / Text
  ipcMain.handle(
    IPCChannels.dock.setBadge,
    async (_event, { text }: DockBadgeRequest): Promise<{ success: boolean }> => {
      if (process.platform === 'darwin' && app.dock) {
        app.dock.setBadge(text);
        return { success: true };
      }
      return { success: false };
    }
  );

  // Dock & Window Progress Bar
  ipcMain.handle(
    IPCChannels.dock.setProgress,
    async (event, { progress }: DockProgressRequest): Promise<{ success: boolean }> => {
      const window = BrowserWindow.fromWebContents(event.sender) || BrowserWindow.getFocusedWindow();
      if (window) {
        // Range: 0.0 to 1.0. Numbers outside this range (or -1) remove the progress bar.
        window.setProgressBar(progress);
        return { success: true };
      }
      return { success: false };
    }
  );

  // System Theme Synchronizer
  ipcMain.handle(IPCChannels.theme.getCurrent, async (): Promise<ThemeResult> => {
    return {
      shouldUseDarkColors: nativeTheme.shouldUseDarkColors,
      themeSource: nativeTheme.themeSource,
    };
  });

  nativeTheme.on('updated', () => {
    const themeState: ThemeResult = {
      shouldUseDarkColors: nativeTheme.shouldUseDarkColors,
      themeSource: nativeTheme.themeSource,
    };
    for (const win of BrowserWindow.getAllWindows()) {
      win.webContents.send(IPCEvents.theme.updated, themeState);
    }
  });
}
```

---

## 6. Deep Dive 3: Preload ContextBridge Implementation (`src/preload/index.ts`)

The preload script runs in an isolated context and exposes a clean, typed `window.electronAPI` object.

```typescript
// src/preload/index.ts
import { contextBridge, ipcRenderer, webUtils } from 'electron';
import {
  IPCChannels,
  IPCEvents,
  type ClipboardResult,
  type DockBounceRequest,
  type DockBounceResult,
  type OpenFileDialogOptions,
  type OpenFileDialogResult,
  type SaveFileDialogOptions,
  type SaveFileDialogResult,
  type SidecarInfoResult,
  type SystemInfoResult,
  type ThemeResult,
  type WriteFilesToClipboardRequest,
  type WriteImageToClipboardRequest,
} from '../shared/ipc-config';

export const electronAPI = {
  // Platform flag
  isElectron: true,
  platform: process.platform,
  version: process.versions.electron || '',

  // Drag-and-Drop Path Resolution via webUtils (Electron 30+ Standard)
  getPathForFile: (file: File): string => {
    try {
      return webUtils.getPathForFile(file);
    } catch {
      return '';
    }
  },

  // Native Cocoa Dialogs
  openFileDialog: (options?: OpenFileDialogOptions): Promise<OpenFileDialogResult> => {
    return ipcRenderer.invoke(IPCChannels.dialog.open, options);
  },

  saveFileDialog: (options?: SaveFileDialogOptions): Promise<SaveFileDialogResult> => {
    return ipcRenderer.invoke(IPCChannels.dialog.save, options);
  },

  // System Clipboard Sync
  copyImageToClipboard: (dataUrl: string): Promise<ClipboardResult> => {
    const req: WriteImageToClipboardRequest = { dataUrl };
    return ipcRenderer.invoke(IPCChannels.clipboard.writeImage, req);
  },

  copyFilesToClipboard: (filePaths: string[]): Promise<ClipboardResult> => {
    const req: WriteFilesToClipboardRequest = { filePaths };
    return ipcRenderer.invoke(IPCChannels.clipboard.writeFiles, req);
  },

  // macOS Dock Integration
  dockBounce: (type?: 'critical' | 'informational'): Promise<DockBounceResult> => {
    const req: DockBounceRequest = { type };
    return ipcRenderer.invoke(IPCChannels.dock.bounce, req);
  },

  dockCancelBounce: (id: number): Promise<{ success: boolean }> => {
    return ipcRenderer.invoke(IPCChannels.dock.cancelBounce, { id });
  },

  dockSetBadge: (text: string): Promise<{ success: boolean }> => {
    return ipcRenderer.invoke(IPCChannels.dock.setBadge, { text });
  },

  dockSetProgress: (progress: number): Promise<{ success: boolean }> => {
    return ipcRenderer.invoke(IPCChannels.dock.setProgress, { progress });
  },

  // Sidecar & System Info
  getSidecarInfo: (): Promise<SidecarInfoResult | null> => {
    return ipcRenderer.invoke(IPCChannels.sidecar.getInfo);
  },

  getSystemInfo: (): Promise<SystemInfoResult> => {
    return ipcRenderer.invoke(IPCChannels.system.getInfo);
  },

  showItemInFolder: (fullPath: string): Promise<{ success: boolean }> => {
    return ipcRenderer.invoke(IPCChannels.system.showItemInFolder, { fullPath });
  },

  openExternal: (url: string): Promise<{ success: boolean }> => {
    return ipcRenderer.invoke(IPCChannels.system.openExternal, { url });
  },

  getTheme: (): Promise<ThemeResult> => {
    return ipcRenderer.invoke(IPCChannels.theme.getCurrent);
  },

  // Event Subscriptions with Auto-Cleanup
  onThemeUpdated: (callback: (theme: ThemeResult) => void) => {
    const listener = (_: unknown, theme: ThemeResult) => callback(theme);
    ipcRenderer.on(IPCEvents.theme.updated, listener);
    return () => ipcRenderer.removeListener(IPCEvents.theme.updated, listener);
  },

  onMenuAction: (callback: (action: string) => void) => {
    const listener = (_: unknown, action: string) => callback(action);
    ipcRenderer.on(IPCEvents.menu.actionTriggered, listener);
    return () => ipcRenderer.removeListener(IPCEvents.menu.actionTriggered, listener);
  },

  onFileOpenedWith: (callback: (filePaths: string[]) => void) => {
    const listener = (_: unknown, paths: string[]) => callback(paths);
    ipcRenderer.on(IPCEvents.app.fileOpenedWith, listener);
    return () => ipcRenderer.removeListener(IPCEvents.app.fileOpenedWith, listener);
  },
};

export type ElectronAPI = typeof electronAPI;

try {
  contextBridge.exposeInMainWorld('electronAPI', electronAPI);
} catch (error) {
  console.error('[Preload] Failed to expose electronAPI context bridge:', error);
}

declare global {
  interface Window {
    electronAPI?: ElectronAPI;
  }
}
```

---

## 7. Deep Dive 4: Universal API Client Adapter (`src/renderer/src/api/client.ts`)

The universal client adapter transparently handles runtime execution differences between packaged Electron desktop execution and browser development mode:

### 7.1 Key Technical Capabilities
1. **Dynamic Ephemeral Base URL Resolution:** Automatically queries `window.electronAPI.getSidecarInfo()` on first request and caches the dynamic port URL (`http://127.0.0.1:<PORT>`).
2. **Bearer Token Injection (`X-Studio-Token`):** Attaches `X-Studio-Token: <token>` to all HTTP requests when running in Electron.
3. **Browser Fallback:** In standalone Vite development (`window.electronAPI` is undefined), falls back to `import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8999'`.
4. **Synchronous & Asynchronous URL Builders for Image Tags:** Standard `<img src="...">` tags cannot send custom HTTP headers; the client provides `getAppIconUrl(appPath)` appending `?token=<TOKEN>` so Python's `StudioHandler` authenticates image requests seamlessly.

```typescript
// src/renderer/src/api/client.ts
import type { SidecarInfoResult } from '@/../../shared/ipc-config';

export class ApiError extends Error {
  public status: number;
  public data?: unknown;

  constructor(message: string, status: number, data?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

export interface RequestOptions extends RequestInit {
  timeoutMs?: number;
}

export const isElectron = typeof window !== 'undefined' && Boolean(window.electronAPI?.isElectron);

let cachedSidecarInfo: SidecarInfoResult | null = null;
let initPromise: Promise<void> | null = null;

/**
 * Ensures sidecar connection info (dynamic port and bearer token) is resolved.
 */
export async function ensureApiClientInitialized(): Promise<void> {
  if (cachedSidecarInfo) return;
  if (!initPromise) {
    initPromise = (async () => {
      if (isElectron && window.electronAPI?.getSidecarInfo) {
        try {
          cachedSidecarInfo = await window.electronAPI.getSidecarInfo();
        } catch (err) {
          console.warn('[ApiClient] Failed to query sidecar info from electronAPI:', err);
        }
      }
    })();
  }
  await initPromise;
}

/**
 * Returns the active base URL for backend REST API calls.
 */
export function getBackendBaseUrl(): string {
  if (cachedSidecarInfo?.url) {
    return cachedSidecarInfo.url;
  }
  return import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8999';
}

/**
 * Returns the active authentication token (if in Electron).
 */
export function getAuthToken(): string | null {
  return cachedSidecarInfo?.token || null;
}

/**
 * Resolves a full, authenticated URL for an endpoint or asset (e.g. icon previews).
 */
export function resolveApiUrl(endpoint: string): string {
  const baseUrl = getBackendBaseUrl();
  const token = getAuthToken();
  const separator = endpoint.startsWith('/') ? '' : '/';
  const rawUrl = endpoint.startsWith('http://') || endpoint.startsWith('https://')
    ? endpoint
    : `${baseUrl}${separator}${endpoint}`;

  if (!token) return rawUrl;

  const urlObj = new URL(rawUrl, baseUrl);
  if (!urlObj.searchParams.has('token')) {
    urlObj.searchParams.set('token', token);
  }
  return urlObj.toString();
}

/**
 * Universal type-safe fetch request wrapper.
 */
export async function request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  await ensureApiClientInitialized();

  const { timeoutMs = 15000, headers, ...restOptions } = options;
  const baseUrl = getBackendBaseUrl();
  const token = getAuthToken();

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  const mergedHeaders: Record<string, string> = {
    Accept: 'application/json',
    ...(token ? { 'X-Studio-Token': token } : {}),
    ...(headers as Record<string, string>),
  };

  if (restOptions.body && typeof restOptions.body === 'string') {
    mergedHeaders['Content-Type'] = 'application/json';
  }

  const url = endpoint.startsWith('http://') || endpoint.startsWith('https://')
    ? endpoint
    : `${baseUrl}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;

  try {
    const response = await fetch(url, {
      ...restOptions,
      headers: mergedHeaders,
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    const contentType = response.headers.get('Content-Type') || '';
    let parsedData: unknown = null;

    if (contentType.includes('application/json')) {
      parsedData = await response.json();
    } else {
      parsedData = await response.text();
    }

    if (!response.ok) {
      const errMsg =
        typeof parsedData === 'object' && parsedData !== null && 'error' in parsedData
          ? String((parsedData as { error: unknown }).error)
          : `HTTP ${response.status}: ${response.statusText}`;

      throw new ApiError(errMsg, response.status, parsedData);
    }

    return parsedData as T;
  } catch (error: unknown) {
    clearTimeout(timeoutId);
    if (error instanceof ApiError) {
      throw error;
    }
    if (error instanceof Error && error.name === 'AbortError') {
      throw new ApiError(`Request timeout after ${timeoutMs}ms`, 408);
    }
    const message = error instanceof Error ? error.message : 'Network error or backend unreachable';
    throw new ApiError(message, 0);
  }
}
```

---

## 8. Deep Dive 5: Finder Drag & Drop, Native Dialogs & Dock Integration

### 8.1 Finder Drag-and-Drop Ingestion in Canvas Studio & App Grid

In Chromium, when a user drops a file from macOS Finder, the `dragEvent.dataTransfer.files` contains standard HTML5 `File` objects. In Electron 30+ with sandboxing enabled, accessing `file.path` is deprecated/blocked.
Using `window.electronAPI.getPathForFile(file)` securely returns the absolute path on disk:

```typescript
// Canvas Studio Drag-and-Drop Ingestion Pattern
export function setupCanvasDropTarget(element: HTMLElement, onFileResolved: (info: { path?: string; dataUrl?: string; name: string }) => void) {
  element.addEventListener('dragover', (e) => {
    e.preventDefault();
    e.stopPropagation();
    element.classList.add('ring-2', 'ring-primary', 'bg-primary/5');
  });

  element.addEventListener('dragleave', (e) => {
    e.preventDefault();
    e.stopPropagation();
    element.classList.remove('ring-2', 'ring-primary', 'bg-primary/5');
  });

  element.addEventListener('drop', async (e) => {
    e.preventDefault();
    e.stopPropagation();
    element.classList.remove('ring-2', 'ring-primary', 'bg-primary/5');

    const file = e.dataTransfer?.files?.[0];
    if (!file) return;

    if (window.electronAPI?.getPathForFile) {
      const realPath = window.electronAPI.getPathForFile(file);
      if (realPath) {
        onFileResolved({ path: realPath, name: file.name });
        return;
      }
    }

    // Fallback: Read file in browser via FileReader
    const reader = new FileReader();
    reader.onload = () => {
      onFileResolved({ dataUrl: reader.result as string, name: file.name });
    };
    reader.readAsDataURL(file);
  });
}
```

### 8.2 Studio Export & 1-Click Clipboard Synchronization

In `src/renderer/src/components/Studio/CanvasToolbar.ts` and `src/renderer/src/services/exportService.ts`:
1. **"Copy PNG to Clipboard":** Generates 1024×1024 data URL from canvas and calls `window.electronAPI.copyImageToClipboard(dataUrl)`.
2. **"Copy as ICNS":** Invokes `window.electronAPI.copyFilesToClipboard([cachedIcnsPath])` enabling instant paste into Finder or Figma.
3. **"Save Image Sheet":** Calls `window.electronAPI.saveFileDialog()` allowing users to select destination and filename natively.

### 8.3 Dock Progress & Completion Bounce in Batch Operations

In `AppGrid.ts` during `runBatchAutoFetch` and `runBatchCanvasInject`:
```typescript
// Updating Dock progress during batch loop:
const progressFraction = (currentStep + 1) / totalSteps;
await window.electronAPI?.dockSetProgress(progressFraction);

// On batch completion:
await window.electronAPI?.dockSetProgress(-1); // Clear progress bar
await window.electronAPI?.dockBounce('informational'); // Trigger gentle macOS Dock bounce
```

---

## 9. Critical Pitfalls & Mitigation Strategies

| ID | Pitfall Domain | Risk / Failure Mode | Root Cause | Concrete Mitigation Strategy |
|---|---|---|---|---|
| **PIT-01** | **File Drag & Drop** | `file.path` is empty or undefined when dropping files from Finder in renderer. | Electron 30+ sandbox deprecates `File.path` on the web `File` object for security reasons. | **Use `webUtils.getPathForFile`:** Always route through Preload `electronAPI.getPathForFile(file)` which delegates to Electron's native `webUtils`. |
| **PIT-02** | **Clipboard Paste in Finder** | `Cmd+V` in Finder does nothing after clicking "Copy Icon". | macOS Finder only recognizes file pastes if the pasteboard contains `NSFilenamesPboardType` formatted as Apple XML Property List (plist). | **XML Plist Formatting:** Construct valid XML plist string containing file paths and write with `clipboard.writeBuffer('NSFilenamesPboardType', Buffer.from(plistData))`. |
| **PIT-03** | **Image Tag Authentication** | `<img src="/api/icon?path=...">` fails with HTTP 403 Forbidden in Electron mode. | HTML `<img>` elements cannot send custom HTTP headers like `X-Studio-Token`. | **Query Token Param Support:** Update Python backend `_is_authenticated(query_token)` to accept `?token=<TOKEN>` from `resolveApiUrl()` in `client.ts`. |
| **PIT-04** | **Window Modal Parent Deadlocks** | File dialog appears behind main window or hangs the process. | Calling `dialog.showOpenDialog` without specifying the parent `BrowserWindow` allows sheets to detach or spawn behind existing windows. | **Pass WebContents Sender:** In IPC handlers, resolve `BrowserWindow.fromWebContents(event.sender)` and pass it as the first argument to `dialog.showOpenDialog(window, ...)`. |
| **PIT-05** | **Dock API on Non-macOS** | Calling `app.dock` crashes the app on non-macOS platforms. | `app.dock` is undefined on Windows/Linux environments. | **Platform Guard:** Always wrap all `app.dock` calls with `if (process.platform === 'darwin' && app.dock)`. |

---

## 10. Phase Plan Sequencing & Work Breakdown

Phase 10 is organized into **3 sequential plans**:

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                                 PHASE 10 PLAN OVERVIEW                                 │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ Plan 10-01: Shared IPC Contracts, Preload ContextBridge & Main IPC Handlers            │
│ - Create src/shared/ipc-config.ts with full TypeScript channel & event definitions     │
│ - Create src/main/ipc/dialog-handlers.ts (showOpenDialog, showSaveDialog)              │
│ - Create src/main/ipc/system-handlers.ts (clipboard plist, dock bounce, progress)      │
│ - Update src/preload/index.ts exposing typed window.electronAPI with webUtils          │
│ - Register all IPC handlers in src/main/index.ts                                       │
│                                                                                        │
│ Plan 10-02: Universal API Client Adapter & Sidecar Token Handshake                     │
│ - Update src/renderer/src/api/client.ts with dynamic port discovery & token injection │
│ - Update src/renderer/src/api/appsApi.ts with resolveApiUrl for icon previews          │
│ - Update mac_icon_studio.py to validate ?token= query parameter on GET /api/icon       │
│ - Add comprehensive unit tests for client.ts and IPC contract types                    │
│                                                                                        │
│ Plan 10-03: Native UI Integrations: Finder Drag-Drop, Dialogs, Clipboard & Dock        │
│ - Integrate Finder Drag & Drop into SquircleCanvas, StudioWorkspace, and AppGrid       │
│ - Add native Open / Save Dialog buttons and Copy Image / ICNS to CanvasToolbar         │
│ - Wire Dock progress bar and completion bounce into AppGrid batch operations           │
│ - End-to-end verification across test suite and desktop app runner                     │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 11. Validation Matrix & Acceptance Criteria

| Test Domain | Verification Procedure | Acceptance Criteria |
|---|---|---|
| **Typed IPC Channels** | Run unit tests on `src/shared/ipc-config.ts`. | All channel mappings, request/response types compile with zero type errors. |
| **Native Dialogs** | Click "Open Image" or "Save ICNS" in Studio Canvas. | macOS Cocoa modal sheet slides down from titlebar with correct extension filters. |
| **Finder Drag & Drop** | Drag `.png`, `.icns`, or `.app` from Finder into Canvas Studio. | `webUtils.getPathForFile` resolves path; image is rendered onto 1024×1024 canvas immediately. |
| **Direct Clipboard Paste** | Click "Copy ICNS", switch to Finder folder, press `Cmd+V`. | Finder instantly pastes the `.icns` file into the active directory. |
| **Dynamic Port & Token Auth** | Spawns sidecar on dynamic port; inspect REST request headers. | All requests automatically include `X-Studio-Token`; `/api/*` returns HTTP 200. |
| **Dock Progress & Bounce** | Trigger Batch Auto-Fetch on 3 selected apps. | Dock icon displays live progress bar; bounces once on finish. |
| **Browser Mode Fallback** | Launch in standalone browser (`npm run preview` / vite). | App falls back to `http://127.0.0.1:8999` and HTML5 file pickers without runtime errors. |

---
*End of Phase 10 Research Dossier.*
