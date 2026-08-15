# Architecture Research: Milestone v3.0 Standalone Electron Desktop App

**Domain:** macOS Desktop Application & Process Architecture (Electron 39+ + electron-vite + Python Sidecar Daemon + Cocoa Bridge)  
**Reference Target:** `/Users/chiio/VSCode/moonvert`  
**Target Repository:** `/Users/chiio/VSCode/launchpad-ico`  
**Researched:** 2026-08-15  
**Confidence:** HIGH  

---

## 1. System Overview & Process Topology

Launchpad Icon Studio v3.0 evolves from a browser-dependent web server into a completely self-contained, standalone macOS desktop application. The architecture implements a **Multi-Process Isolated Model** inspired by production-grade patterns in `moonvert`:

```
┌─────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                       macOS Sequoia / Sonoma Host                                       │
└─────────────────────────────────────────────────────────────────────────────────────────────────────────┘
                                                     │
                                                     ▼
┌─────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                       ELECTRON MAIN PROCESS (Node.js)                                   │
│  src/main/                                                                                              │
│  ┌───────────────────────────┐  ┌─────────────────────────────┐  ┌───────────────────────────────────┐  │
│  │   App Setup & Lifecycle   │  │   Native Window Manager     │  │   Python Sidecar Supervisor       │  │
│  │  - Single Instance Lock   │  │  - titleBarStyle: hiddenInset│  │  - Ephemeral Port Discovery       │  │
│  │  - macOS Dock & AppMenu   │  │  - Liquid Glass Vibrancy    │  │  - Healthcheck Readiness Probe    │  │
│  │  - Window State Keeper    │  │  - Traffic Light Insets     │  │  - SIGTERM/SIGKILL Anti-Zombie    │  │
│  └─────────────┬─────────────┘  └──────────────┬──────────────┘  └─────────────────┬─────────────────┘  │
│                │                               │                                   │                    │
│                │                               ▼                                   │                    │
│                │                 ┌───────────────────────────┐                     │                    │
│                └────────────────►│    IPC Main Dispatcher    │◄────────────────────┘                    │
│                                  │  - dialog:open-file       │                                          │
│                                  │  - dialog:save-file       │                                          │
│                                  │  - system:get-backend-url │                                          │
│                                  │  - window:set-size        │                                          │
│                                  └─────────────▲─────────────┘                                          │
└────────────────────────────────────────────────┼────────────────────────────────────────────────────────┘
                                                 │
                                     Secure IPC (contextBridge)
                                                 │
┌────────────────────────────────────────────────▼────────────────────────────────────────────────────────┐
│                                      PRELOAD ISOLATION LAYER                                            │
│  src/preload/                                                                                           │
│  - contextIsolation: true | sandbox: true | nodeIntegration: false                                     │
│  - Exposes typed `window.electronAPI` to Renderer                                                       │
│  - Wraps `webUtils.getPathForFile()` for native drag-and-drop filesystem paths                          │
└────────────────────────────────────────────────┬────────────────────────────────────────────────────────┘
                                                 │
                                                 ▼
┌─────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                    ELECTRON RENDERER PROCESS (Vite UI)                                  │
│  src/renderer/ (or web/src/)                                                                            │
│  ┌───────────────────────────────────────────────────────────────────────────────────────────────────┐  │
│  │  Universal Client Adapter (`src/renderer/api/client.ts`)                                          │  │
│  │  - If `window.electronAPI` -> Dynamic Backend URL (`http://127.0.0.1:<PORT>`) + Native Dialogs     │  │
│  │  - If Standalone Browser   -> Fallback URL (`http://127.0.0.1:8999`) + HTML5 `<input>` Pickers      │  │
│  └─────────────────────────────────────────────┬─────────────────────────────────────────────────────┘  │
│  ┌─────────────────────────────────────────────┴─────────────────────────────────────────────────────┐  │
│  │  Liquid Dark Glass Presentation: CanvasStudio (512x512) | AppGrid | AGY AI Synthesis | Live Dock │  │
│  └─────────────────────────────────────────────┬─────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────┼────────────────────────────────────────────────────────┘
                                                 │
                                 Loopback HTTP REST Calls (127.0.0.1:<PORT>)
                                                 │
┌────────────────────────────────────────────────▼────────────────────────────────────────────────────────┐
│                                    PYTHON SIDECAR DAEMON (Subprocess)                                   │
│  Dev: `python3 mac_icon_studio.py --no-tray --port <PORT>`                                              │
│  Prod: `Contents/Resources/python/launchpad_backend --no-tray --port <PORT>`                            │
│  ┌───────────────────────────┐  ┌─────────────────────────────┐  ┌───────────────────────────────────┐  │
│  │  StudioHandler REST API   │  │   Cocoa NSWorkspace Engine  │  │   SQLite Launchpad DB Doctor      │  │
│  │  - /api/apps, /api/icon   │  │  - Swift Subprocess Runner  │  │  - Ghost Icon Cleaner             │  │
│  │  - /api/inject, /restore  │  │  - AppKit Icon Invalidation │  │  - Orphaned Record Purge          │  │
│  │  - /api/health, /shutdown │  │  - Dock & Cache Invalidation│  │  - Database Vacuuming             │  │
│  └───────────────────────────┘  └─────────────────────────────┘  └───────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Process Responsibilities & Security Model

| Process | Context & Permissions | Core Responsibilities |
|---|---|---|
| **Electron Main Process** (`src/main`) | Node.js runtime, full macOS system access, unrestricted OS APIs | • Application lifecycle (`single-instance-lock`, quit coordination)<br>• Window state persistence via `electron-window-state`<br>• Native macOS Window creation (`hiddenInset` titlebar, traffic light positioning, vibrancy)<br>• Python Sidecar Supervisor (dynamic port allocation, healthcheck readiness probe, stdout/stderr logging, bulletproof SIGTERM/SIGKILL termination)<br>• Native Dialog Handlers (`dialog.showOpenDialog`, `dialog.showSaveDialog`, `shell.showItemInFolder`) |
| **Preload Bridge** (`src/preload`) | Sandboxed browser context with selective Node/Electron APIs | • Exposes typed `window.electronAPI` via `contextBridge.exposeInMainWorld`<br>• Translates native drag-and-drop files into absolute filesystem paths using `webUtils.getPathForFile(file)`<br>• Enforces strict isolation: `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true` |
| **Renderer Process** (`src/renderer`) | Chromium Web context, zero Node.js access | • High-performance UI (Vite + TypeScript + Tailwind CSS v4 + Canvas Studio + Lenis Scroll)<br>• Universal API Client (`client.ts`) that seamlessly routes REST requests to the dynamic Python port<br>• Real-time icon editing, AGY prompt generation, macOSIcons API browsing, and 1-click icon injection |
| **Python Sidecar Daemon** (`src/python`) | Standalone Python 3 / PyInstaller binary daemon on loopback `127.0.0.1` | • Native Cocoa `NSWorkspace.shared.setIcon` Swift bridge (`core/bridge.py`)<br>• macOS Launchpad SQLite database analysis and ghost icon repair (`core/mac_utils.py`)<br>• System IconServices and Dock cache purger (`core/mac_utils.py`)<br>• Google Antigravity (AGY) AI icon synthesis (`core/agy_engine.py`)<br>• macOSIcons cloud proxy and multi-DPI `.icns` manager (`core/api_client.py`) |

---

## 3. Python Lifecycle Manager & Sidecar Supervisor

### 3.1 Dynamic Free Port Discovery

To prevent port collisions with other instances or local services running on port `8999`, the Main process negotiates an ephemeral free OS port before launching the Python sidecar:

```typescript
import { createServer } from 'node:net';

export async function getAvailablePort(fallbackPort = 8999): Promise<number> {
    return new Promise((resolve) => {
        const server = createServer();
        server.unref();
        server.on('error', () => resolve(fallbackPort));
        server.listen(0, '127.0.0.1', () => {
            const address = server.address();
            const port = typeof address === 'object' && address ? address.port : fallbackPort;
            server.close(() => resolve(port));
        });
    });
}
```

### 3.2 Dual-Mode Binary Resolution

The supervisor supports running either from source Python in development or the precompiled standalone PyInstaller binary in production:

```typescript
import { app } from 'electron';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

export interface PythonRuntimeConfig {
    executable: string;
    args: string[];
    cwd: string;
}

export function resolvePythonRuntime(port: number): PythonRuntimeConfig {
    const isDev = !app.isPackaged;
    
    if (isDev) {
        // Development mode: execute python3 script directly
        const rootDir = app.getAppPath();
        const venvPython = join(rootDir, '.venv', 'bin', 'python3');
        const pythonPath = existsSync(venvPython) ? venvPython : (process.env.PYTHON_PATH || 'python3');
        const scriptPath = join(rootDir, 'mac_icon_studio.py');
        
        return {
            executable: pythonPath,
            args: [scriptPath, '--no-tray', '--port', String(port)],
            cwd: rootDir,
        };
    } else {
        // Production mode: execute standalone bundled binary
        const resourcesPath = process.resourcesPath;
        const binaryPath = join(resourcesPath, 'python', 'launchpad_backend');
        
        if (!existsSync(binaryPath)) {
            throw new Error(`Bundled Python sidecar binary not found at: ${binaryPath}`);
        }
        
        return {
            executable: binaryPath,
            args: ['--no-tray', '--port', String(port)],
            cwd: join(resourcesPath, 'python'),
        };
    }
}
```

### 3.3 Healthcheck & Readiness Probe

The main process polls the Python server before displaying the window, avoiding visual flashes or unhandled network errors:

```typescript
import http from 'node:http';

export async function waitForBackendReadiness(
    port: number,
    timeoutMs = 10000,
    intervalMs = 100
): Promise<boolean> {
    const startTime = Date.now();
    
    while (Date.now() - startTime < timeoutMs) {
        try {
            const isReady = await new Promise<boolean>((resolve) => {
                const req = http.get(`http://127.0.0.1:${port}/api/apps`, { timeout: 800 }, (res) => {
                    resolve(res.statusCode === 200 || res.statusCode === 304);
                });
                req.on('error', () => resolve(false));
                req.on('timeout', () => {
                    req.destroy();
                    resolve(false);
                });
            });
            
            if (isReady) return true;
        } catch {
            // Keep polling
        }
        await new Promise((r) => setTimeout(r, intervalMs));
    }
    
    return false;
}
```

### 3.4 Stdout/Stderr Log Aggregation & Token Masking

Logs emitted by the Python backend are piped into the Electron logging pipeline, with sensitive API credentials automatically masked:

```typescript
import type { ChildProcess } from 'node:child_process';

export function attachLogger(proc: ChildProcess, logFn: (msg: string, ...args: unknown[]) => void) {
    const sanitize = (text: string): string => {
        return text
            .replace(/MACOSICONS_API_KEY=[^\s&]+/g, 'MACOSICONS_API_KEY=***')
            .replace(/AGY_API_KEY=[^\s&]+/g, 'AGY_API_KEY=***');
    };

    proc.stdout?.on('data', (chunk: Buffer) => {
        const lines = chunk.toString('utf-8').trim().split('\n');
        for (const line of lines) {
            if (line) logFn(`[Python Sidecar:out] ${sanitize(line)}`);
        }
    });

    proc.stderr?.on('data', (chunk: Buffer) => {
        const lines = chunk.toString('utf-8').trim().split('\n');
        for (const line of lines) {
            if (line) logFn(`[Python Sidecar:err] ${sanitize(line)}`);
        }
    });
}
```

### 3.5 Bulletproof Termination & Anti-Zombie Architecture

To prevent orphan Python processes when the user quits the app, presses `Cmd+Q`, closes all windows, or encounters an unexpected crash, the supervisor employs a **Multi-Tiered Termination Strategy**:

```typescript
import { spawn, type ChildProcess } from 'node:child_process';
import http from 'node:http';

export class PythonProcessSupervisor {
    private process: ChildProcess | null = null;
    private port: number = 8999;
    private isStopping = false;

    public getPort(): number {
        return this.port;
    }

    public getUrl(): string {
        return `http://127.0.0.1:${this.port}`;
    }

    public async start(): Promise<void> {
        this.port = await getAvailablePort(8999);
        const config = resolvePythonRuntime(this.port);

        this.process = spawn(config.executable, config.args, {
            cwd: config.cwd,
            env: {
                ...process.env,
                PYTHONUNBUFFERED: '1',
                LAUNCHPAD_PORT: String(this.port),
            },
            stdio: ['pipe', 'pipe', 'pipe'],
            detached: false, // Ensure child is tied to parent group
        });

        attachLogger(this.process, console.log);

        this.process.on('exit', (code, signal) => {
            console.log(`[Python Supervisor] Process exited with code ${code}, signal ${signal}`);
            this.process = null;
        });

        const ready = await waitForBackendReadiness(this.port, 12000);
        if (!ready) {
            this.stop();
            throw new Error(`Python backend failed to respond on port ${this.port} within timeout.`);
        }
    }

    public async stop(): Promise<void> {
        if (this.isStopping || !this.process) return;
        this.isStopping = true;

        const pid = this.process.pid;
        console.log(`[Python Supervisor] Gracefully stopping backend (PID: ${pid})...`);

        // Step 1: Send graceful HTTP shutdown signal
        try {
            const req = http.request({
                hostname: '127.0.0.1',
                port: this.port,
                path: '/api/shutdown',
                method: 'POST',
                timeout: 500,
            });
            req.on('error', () => {});
            req.end();
        } catch {}

        // Step 2: Send SIGTERM to process
        if (pid) {
            try {
                process.kill(pid, 'SIGTERM');
            } catch {}
        }

        // Step 3: Watchdog timer for SIGKILL fallback after 1500ms
        await new Promise<void>((resolve) => {
            const timer = setTimeout(() => {
                if (pid) {
                    try {
                        process.kill(pid, 'SIGKILL');
                        console.log(`[Python Supervisor] Process ${pid} killed via SIGKILL watchdog.`);
                    } catch {}
                }
                resolve();
            }, 1500);

            if (this.process) {
                this.process.once('exit', () => {
                    clearTimeout(timer);
                    resolve();
                });
            } else {
                clearTimeout(timer);
                resolve();
            }
        });

        this.process = null;
        this.isStopping = false;
    }
}
```

---

## 4. Preload & IPC Contract Specification

### 4.1 Type-Safe IPC Channels

`src/shared/ipc/ipc-config.ts` acts as the single source of truth for all IPC messages:

```typescript
export const IPCChannels = {
    dialog: {
        openFile: 'dialog:open-file',
        saveFile: 'dialog:save-file',
    },
    system: {
        getBackendUrl: 'system:get-backend-url',
        getAppVersion: 'system:get-app-version',
        showItemInFolder: 'system:show-item-in-folder',
        openExternal: 'system:open-external',
    },
    window: {
        minimize: 'window:minimize',
        maximize: 'window:maximize',
        close: 'window:close',
        getSize: 'window:get-size',
        setSize: 'window:set-size',
    },
} as const;

export const IPCEvents = {
    menu: {
        actionTriggered: 'menu:action-triggered',
    },
    app: {
        fileOpenedWith: 'app:file-opened-with',
    },
} as const;

export interface OpenFileDialogOptions {
    title?: string;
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
    filters?: Array<{ name: string; extensions: string[] }>;
}

export interface SaveFileDialogResult {
    canceled: boolean;
    filePath?: string;
}

export interface SystemInfoResult {
    version: string;
    backendUrl: string;
    backendPort: number;
    platform: 'darwin';
    arch: string;
    isPackaged: boolean;
}
```

### 4.2 Preload Context Bridge (`src/preload/index.ts`)

```typescript
import { contextBridge, ipcRenderer, webUtils } from 'electron';
import { IPCChannels, IPCEvents, type OpenFileDialogOptions, type OpenFileDialogResult, type SaveFileDialogOptions, type SaveFileDialogResult, type SystemInfoResult } from '../shared/ipc/ipc-config';

export const electronAPI = {
    // Native File Handling
    getPathForFile: (file: File): string => {
        return webUtils.getPathForFile(file);
    },

    openFileDialog: (options?: OpenFileDialogOptions): Promise<OpenFileDialogResult> => {
        return ipcRenderer.invoke(IPCChannels.dialog.openFile, options);
    },

    saveFileDialog: (options?: SaveFileDialogOptions): Promise<SaveFileDialogResult> => {
        return ipcRenderer.invoke(IPCChannels.dialog.saveFile, options);
    },

    showItemInFolder: (fullPath: string): Promise<void> => {
        return ipcRenderer.invoke(IPCChannels.system.showItemInFolder, fullPath);
    },

    openExternal: (url: string): Promise<void> => {
        return ipcRenderer.invoke(IPCChannels.system.openExternal, url);
    },

    // System & Backend Info
    getSystemInfo: (): Promise<SystemInfoResult> => {
        return ipcRenderer.invoke(IPCChannels.system.getBackendUrl);
    },

    getAppVersion: (): Promise<string> => {
        return ipcRenderer.invoke(IPCChannels.system.getAppVersion);
    },

    // Window Controls
    minimizeWindow: (): Promise<void> => ipcRenderer.invoke(IPCChannels.window.minimize),
    maximizeWindow: (): Promise<void> => ipcRenderer.invoke(IPCChannels.window.maximize),
    closeWindow: (): Promise<void> => ipcRenderer.invoke(IPCChannels.window.close),

    // Subscriptions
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

contextBridge.exposeInMainWorld('electronAPI', electronAPI);

export type ElectronAPI = typeof electronAPI;

declare global {
    interface Window {
        electronAPI?: ElectronAPI;
    }
}
```

---

## 5. Universal Dual-Mode Architecture

The web renderer must operate without code modifications whether run inside the packaged Electron app or in a standard browser during local development (`vite dev`).

### 5.1 Dynamic API Routing (`src/renderer/api/client.ts`)

```typescript
/**
 * Universal Fetch Client with dynamic backend URL discovery
 */

export const isElectron = typeof window !== 'undefined' && Boolean(window.electronAPI);

let cachedBaseUrl: string | null = null;

export async function getBackendBaseUrl(): Promise<string> {
    if (cachedBaseUrl) return cachedBaseUrl;

    if (isElectron && window.electronAPI) {
        try {
            const info = await window.electronAPI.getSystemInfo();
            cachedBaseUrl = info.backendUrl;
            return cachedBaseUrl;
        } catch {
            // Fallback if IPC fails
        }
    }

    // Default fallback in standalone browser mode
    cachedBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8999';
    return cachedBaseUrl;
}

export async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const baseUrl = await getBackendBaseUrl();
    const url = endpoint.startsWith('http') ? endpoint : `${baseUrl}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;

    const headers: Record<string, string> = {
        Accept: 'application/json',
        ...(options.headers as Record<string, string>),
    };

    if (options.body && typeof options.body === 'string') {
        headers['Content-Type'] = 'application/json';
    }

    const response = await fetch(url, {
        ...options,
        headers,
    });

    if (!response.ok) {
        let errMsg = `HTTP ${response.status}: ${response.statusText}`;
        try {
            const data = await response.json();
            if (data && data.error) errMsg = data.error;
        } catch {}
        throw new Error(errMsg);
    }

    const contentType = response.headers.get('Content-Type') || '';
    if (contentType.includes('application/json')) {
        return response.json() as Promise<T>;
    }
    return response.text() as unknown as Promise<T>;
}
```

### 5.2 Native vs Browser Dialogs & Drag-and-Drop Fallbacks

```typescript
export async function pickIconFile(): Promise<{ path?: string; blob?: Blob; name: string } | null> {
    if (isElectron && window.electronAPI) {
        // Native macOS Open Dialog
        const result = await window.electronAPI.openFileDialog({
            title: 'Select Application or Icon',
            filters: [
                { name: 'macOS Icons & Applications', extensions: ['icns', 'png', 'svg', 'app'] },
            ],
            properties: ['openFile', 'treatPackageAsDirectory'],
        });

        if (result.canceled || result.filePaths.length === 0) return null;
        const selectedPath = result.filePaths[0];
        const name = selectedPath.split('/').pop() || 'icon';
        return { path: selectedPath, name };
    } else {
        // Standard Web File Input Fallback
        return new Promise((resolve) => {
            const input = document.createElement('input');
            input.type = 'file';
            input.accept = '.icns,.png,.svg,.app';
            input.onchange = () => {
                const file = input.files?.[0];
                if (!file) return resolve(null);
                resolve({ blob: file, name: file.name });
            };
            input.click();
        });
    }
}
```

---

## 6. macOS Native Window Styling & Liquid Glass HIG

The main window configuration adheres to modern macOS Sequoia Human Interface Guidelines:

```typescript
// src/main/windows/main-window.ts
import { app, BrowserWindow, shell, type BrowserWindowConstructorOptions } from 'electron';
import { join } from 'node:path';

export function createMainWindow(options: BrowserWindowConstructorOptions = {}): BrowserWindow {
    const isDev = !app.isPackaged;

    const window = new BrowserWindow({
        title: 'Launchpad Icon Studio',
        width: 1240,
        height: 820,
        minWidth: 1040,
        minHeight: 680,
        show: false,
        center: true,
        frame: false,
        titleBarStyle: 'hiddenInset',
        trafficLightPosition: { x: 18, y: 18 },
        transparent: true,
        vibrancy: 'under-window',
        visualEffectState: 'active',
        backgroundColor: '#00000000',
        webPreferences: {
            preload: join(__dirname, '../preload/index.js'),
            sandbox: true,
            contextIsolation: true,
            nodeIntegration: false,
            webSecurity: !isDev,
        },
        ...options,
    });

    window.webContents.on('did-finish-load', () => {
        window.show();
        if (isDev) {
            window.webContents.openDevTools({ mode: 'detach' });
        }
    });

    window.webContents.setWindowOpenHandler(({ url }) => {
        shell.openExternal(url);
        return { action: 'deny' };
    });

    return window;
}
```

### 6.1 Drag Regions & Traffic Light Padding

In CSS (`src/renderer/styles/index.css`), the top navigation bar designates non-interactive draggable zones while allowing button clicks:

```css
/* Drag region for custom hiddenInset titlebar */
.mac-titlebar-drag-region {
    -webkit-app-region: drag;
    user-select: none;
}

/* Interactive elements inside titlebar must disable drag */
.mac-titlebar-no-drag {
    -webkit-app-region: no-drag;
}

/* Traffic light inset clearance (left margin 80px) */
.mac-traffic-light-clearance {
    padding-left: 84px;
}
```

---

## 7. Standalone Binary Packaging & Build Pipeline

### 7.1 PyInstaller Spec Optimization (`pyinstaller.spec`)

A dedicated standalone build spec packages the Python backend, Cocoa bridges, SQLite utilities, and certifi bundles into a single self-contained Darwin executable:

```python
# -*- mode: python ; coding: utf-8 -*-
import os
import certifi

block_cipher = None

a = Analysis(
    ['mac_icon_studio.py'],
    pathex=[],
    binaries=[],
    datas=[
        (certifi.where(), 'certifi'),
    ],
    hiddenimports=[
        'core',
        'core.bridge',
        'core.mac_utils',
        'core.agy_engine',
        'core.api_client',
        'core.config',
        'core.menu_bar',
        'AppKit',
        'Foundation',
        'objc',
        'sqlite3',
        'urllib.request',
        'json',
        'certifi',
    ],
    hookspath=[],
    hooksconfig={},
    runtime_hooks=[],
    excludes=['tkinter', 'matplotlib', 'numpy', 'scipy', 'pandas', 'IPython'],
    win_no_prefer_redirects=False,
    win_private_assemblies=False,
    cipher=block_cipher,
    noarchive=False,
)

pyz = PYZ(a.pure, a.zipped_data, cipher=block_cipher)

exe = EXE(
    pyz,
    a.scripts,
    a.binaries,
    a.zipfiles,
    a.datas,
    [],
    name='launchpad_backend',
    debug=False,
    bootloader_ignore_signals=False,
    strip=True,
    upx=True,
    console=True,
    target_arch='arm64',  # or universal2
    codesign_identity=None,
    entitlements_file=None,
)
```

### 7.2 Binary Build Script (`scripts/build-python-darwin.sh`)

```bash
#!/bin/bash
set -e

echo "🔨 Compiling standalone Python sidecar executable for macOS..."

if ! command -v python3 &> /dev/null; then
    echo "❌ Error: Python 3 not found."
    exit 1
fi

# Set up isolated build venv
VENV_DIR=".venv-build"
rm -rf "$VENV_DIR"
python3 -m venv "$VENV_DIR"
source "$VENV_DIR/bin/activate"

pip install --upgrade pip --quiet
pip install pyobjc certifi pyinstaller --quiet

rm -rf build dist/python/
pyinstaller pyinstaller.spec

mkdir -p dist/python/darwin
cp dist/launchpad_backend dist/python/darwin/launchpad_backend
chmod +x dist/python/darwin/launchpad_backend

echo "✅ Python sidecar binary compiled at: dist/python/darwin/launchpad_backend"
echo "📦 Binary size: $(du -h dist/python/darwin/launchpad_backend | cut -f1)"
```

### 7.3 `electron.vite.config.ts`

```typescript
import { defineConfig, externalizeDepsPlugin } from 'electron-vite';
import { resolve } from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import tsconfigPathsPlugin from 'vite-tsconfig-paths';

export default defineConfig({
    main: {
        plugins: [tsconfigPathsPlugin(), externalizeDepsPlugin()],
        build: {
            rollupOptions: {
                input: {
                    index: resolve('src/main/index.ts'),
                },
                output: {
                    dir: resolve('dist/main'),
                    format: 'es',
                },
            },
        },
    },
    preload: {
        plugins: [tsconfigPathsPlugin(), externalizeDepsPlugin()],
        build: {
            rollupOptions: {
                input: {
                    index: resolve('src/preload/index.ts'),
                },
                output: {
                    dir: resolve('dist/preload'),
                    format: 'es',
                },
            },
        },
    },
    renderer: {
        plugins: [tsconfigPathsPlugin(), tailwindcss()],
        root: resolve('web'),
        build: {
            outDir: resolve('dist/renderer'),
            rollupOptions: {
                input: {
                    index: resolve('web/index.html'),
                },
            },
        },
    },
});
```

### 7.4 `electron-builder.ts` Packaging Configuration

```typescript
import type { Configuration } from 'electron-builder';

const isAdHoc = process.env.CSC_IDENTITY_AUTO_DISCOVERY === 'false' || process.env.AD_HOC === 'true';

export default {
    appId: 'com.launchpadico.studio',
    productName: 'Launchpad Icon Studio',
    directories: {
        output: 'dist/bundle',
        app: 'dist',
    },
    mac: {
        category: 'public.app-category.utilities',
        icon: 'app.icns',
        target: [
            { target: 'dmg', arch: ['arm64'] },
            { target: 'zip', arch: ['arm64'] },
        ],
        hardenedRuntime: true,
        gatekeeperAssess: false,
        identity: isAdHoc ? null : undefined,
        entitlements: 'entitlements.plist',
        entitlementsInherit: 'entitlements.plist',
        extraResources: [
            {
                from: 'dist/python/darwin',
                to: 'python',
                filter: ['**/*'],
            },
        ],
    },
    dmg: {
        title: 'Launchpad Icon Studio Installer',
        icon: 'app.icns',
        iconSize: 100,
        contents: [
            { x: 140, y: 220, type: 'file' },
            { x: 420, y: 220, type: 'link', path: '/Applications' },
        ],
        window: { width: 560, height: 400 },
    },
} satisfies Configuration;
```

### 7.5 Ad-Hoc Code Signing (`scripts/sign-adhoc-darwin.sh`)

```bash
#!/bin/bash
set -e

APP_PATH="${1:-dist/bundle/mac-arm64/Launchpad Icon Studio.app}"
ENTITLEMENTS="entitlements.plist"

if [ ! -d "$APP_PATH" ]; then
    echo "❌ Error: App bundle not found at $APP_PATH"
    exit 1
fi

echo "🔐 Ad-hoc code signing: $APP_PATH"
xattr -cr "$APP_PATH"

if [ -f "$APP_PATH/Contents/Resources/python/launchpad_backend" ]; then
    codesign --force --options runtime --sign - "$APP_PATH/Contents/Resources/python/launchpad_backend"
fi

find "$APP_PATH/Contents/Frameworks" -type f \( -name "*.dylib" -o -name "*.so" -o -name "*.node" \) -exec codesign --force --options runtime --sign - {} + 2>/dev/null || true
find "$APP_PATH/Contents/Frameworks" -type d \( -name "*.framework" -o -name "*.app" \) | while read -r item; do
    codesign --force --options runtime --entitlements "$ENTITLEMENTS" --sign - "$item"
done

codesign --force --deep --options runtime --entitlements "$ENTITLEMENTS" --sign - "$APP_PATH"
codesign --verify --deep --strict --verbose=2 "$APP_PATH"

echo "✅ Ad-hoc code signing completed successfully!"
```

---

## 8. Suggested Build & Phase Execution Order

To execute Milestone v3.0 safely and methodically under OpenGSD, the following **5-Phase Execution Plan** is recommended:

```
┌────────────────────────────────────────────────────────────────────────┐
│  Phase 1: Electron-Vite Foundation & Native Glass Window Architecture  │
│  - Setup electron-vite, tsconfig, package scripts                      │
│  - Main process, hiddenInset titlebar, traffic light insets            │
│  - Window state persistence & DevTools integration                     │
└──────────────────────────────────┬─────────────────────────────────────┘
                                   │
                                   ▼
┌────────────────────────────────────────────────────────────────────────┐
│  Phase 2: Python Process Supervisor & Anti-Zombie Lifecycle            │
│  - Ephemeral port negotiation & argument propagation                   │
│  - Readiness probe polling before BrowserWindow.show()                 │
│  - Fail-safe SIGTERM/SIGKILL termination hooks on app quit             │
└──────────────────────────────────┬─────────────────────────────────────┘
                                   │
                                   ▼
┌────────────────────────────────────────────────────────────────────────┐
│  Phase 3: PyInstaller Standalone Sidecar & Preflight Service           │
│  - Optimized pyinstaller.spec with Cocoa/AppKit hidden imports         │
│  - `scripts/build-python-darwin.sh` automated binary compiler          │
│  - Binary preflight validation in Main process                         │
└──────────────────────────────────┬─────────────────────────────────────┘
                                   │
                                   ▼
┌────────────────────────────────────────────────────────────────────────┐
│  Phase 4: Preload Context Bridge & Universal Dual-Mode Client          │
│  - Type-safe IPC channels and `window.electronAPI` bridge              │
│  - `client.ts` dynamic URL routing & native dialogs fallback           │
│  - Drag-and-drop filesystem path resolution via `webUtils`             │
└──────────────────────────────────┬─────────────────────────────────────┘
                                   │
                                   ▼
┌────────────────────────────────────────────────────────────────────────┐
│  Phase 5: Electron-Builder DMG Packaging & Ad-Hoc Signing Pipeline     │
│  - `electron-builder.ts` DMG installer geometry & extraResources       │
│  - `scripts/sign-adhoc-darwin.sh` runtime codesign script              │
│  - End-to-end DMG creation, installer verification, and test suite     │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 9. Architectural Decision Records (ADR)

| ADR ID | Topic | Decision | Justification |
|---|---|---|---|
| **ADR-01** | Process Model | Child Process Sidecar Daemon (HTTP REST over loopback) | Decouples complex Cocoa / PyObjC / SQLite code from Electron Main while preserving 100% of tested Python logic (`core/bridge.py`, `mac_utils.py`, `agy_engine.py`). |
| **ADR-02** | IPC Architecture | Context Bridge with `contextIsolation: true` & typed `window.electronAPI` | Hardens application security against remote code execution and XSS while exposing native macOS dialogs and drag-and-drop path resolution. |
| **ADR-03** | Port Allocation | Ephemeral Port 0 Discovery with Fallback | Prevents port collisions if port 8999 is occupied by an older server, Docker container, or development process. |
| **ADR-04** | Backend Bundling | Standalone PyInstaller Binary in `Contents/Resources/python` | Guarantees zero runtime dependencies on user systems (works out of the box without system Python or Homebrew). |
| **ADR-05** | Native Styling | `titleBarStyle: 'hiddenInset'` + Vibrancy | Creates seamless macOS Sequoia aesthetic matching Apple native applications with traffic lights positioned neatly inside the glass navigation bar. |
| **ADR-06** | Dual-Mode Client | Transparent URL discovery in `client.ts` | Allows developers to use fast Vite HMR in browser (`localhost:5173`) while running seamlessly inside Electron without conditional branching in UI components. |
