# Phase 8: Electron-Vite Scaffolding & Native Liquid Glass Window Architecture - Research

**Domain:** Electron 39+, electron-vite 4.x, TypeScript Multi-Target, macOS Frameless Window Architecture  
**Reference Architecture:** `/Users/chiio/VSCode/moonvert`  
**Target Codebase:** `/Users/chiio/VSCode/launchpad-ico`  
**Author:** GSD Phase Researcher  
**Date:** 2026-08-15  
**Status:** Completed & Grounded  

---

## 1. Executive Summary

Phase 8 lays the **bedrock desktop architecture** for Launchpad Icon Studio Milestone v3.0. In this phase, the application transforms from a standalone browser-based client into a **native macOS desktop application** powered by **Electron 39+** and **electron-vite 4.x**, following the architecture proven in `/Users/chiio/VSCode/moonvert`.

### Phase 8 Core Deliverables
1. **Toolchain Scaffolding (`TOOL-01`):** Complete `package.json` dependency updates, unified `electron.vite.config.ts` build configuration for Main, Preload, and Renderer targets, and desktop lifecycle npm scripts (`dev`, `predev`, `compile:app`, `clean:dev`).
2. **Multi-Target TypeScript (`TOOL-02`):** Composite `tsconfig.json` with dedicated `tsconfig.node.json` (Node/Electron Main & Preload) and `tsconfig.web.json` (Vite Renderer UI).
3. **Frontend Migration:** Clean migration of all UI code from `web/` into `src/renderer/`, preserving 100% of all existing components, Canvas Studio (512x512 retina engine), stores, styles, and ensuring all 10 unit test suites pass without regressions.
4. **Native Liquid Glass Window Shell (`WIND-01`):** Native macOS `BrowserWindow` with `titleBarStyle: 'hiddenInset'`, traffic lights positioned at `{ x: 18, y: 18 }`, `vibrancy: 'under-window'`, frameless styling, and graceful white-flash prevention.
5. **Window State Persistence (`WIND-02`):** Atomic dimensions, coordinates, and monitor mapping persistence using `electron-window-state`.
6. **Single Instance Lock & System Hooks (`WIND-03`):** `app.requestSingleInstanceLock()` focus restoration, duplicate instance suppression, and macOS `open-file` event hooks.
7. **Native macOS Application Menu & Shortcuts (`WIND-04`):** Application menu hierarchy (`Cmd+Q`, `Cmd+W`, `Cmd+,`, `Cmd+H`, `Cmd+R`), native About panel, and contextual menu support.
8. **CSS Drag Regions & Traffic Light Clearance:** 52px top header drag zone (`-webkit-app-region: drag`) with 84px traffic light safe clearance and `-webkit-app-region: no-drag` interactive button overrides.

---

## 2. Dependency Audit & `package.json` Specification

### Required Dependencies & Version Strategy
The desktop toolchain is modeled directly after `/Users/chiio/VSCode/moonvert/package.json` while maintaining existing lightweight UI dependencies (Vanilla TS + Nanostores + Tailwind CSS v4).

#### `dependencies`
| Package | Version | Purpose |
|---|---|---|
| `electron-window-state` | `^5.0.3` | Remembers and restores window dimensions, position, and maximize state |
| `nanostores` | `^0.11.4` | Lightweight atomic state management across UI components |
| `@nanostores/persistent` | `^0.10.2` | LocalStorage persistence for user preferences |
| `@phosphor-icons/core` | `^2.1.1` | Vector icon set for UI toolbars and buttons |
| `canvas-confetti` | `^1.9.4` | Export and injection celebration visual effects |
| `fuse.js` | `^7.1.0` | Client-side fuzzy search for installed apps and icon datasets |
| `lenis` | `^1.1.20` | Smooth scrolling engine for App Grid and Gallery |
| `lucide` | `^0.475.0` | Icon symbols for Canvas Studio and navigation controls |
| `@fontsource/geist-mono` | `^5.1.0` | Monospace typography for API drawer and hex codes |
| `@fontsource/geist-sans` | `^5.1.0` | Clean sans-serif typography for UI controls |
| `@fontsource/plus-jakarta-sans` | `^5.1.0` | Display typography for brand and section headings |

#### `devDependencies`
| Package | Version | Purpose |
|---|---|---|
| `electron` | `^39.2.6` | Modern Chromium + Node.js desktop runtime with macOS Sequoia `under-window` vibrancy |
| `electron-vite` | `^4.0.1` | Unified fast bundler managing Main, Preload, and Renderer targets |
| `vite` | `^6.1.0` (or `^7.x`) | Frontend dev server and bundler engine |
| `typescript` | `^5.7.3` | Type checking and composite project compiler |
| `@types/node` | `^22.13.4` | Node.js typings for Electron Main and Preload scripts |
| `@types/canvas-confetti` | `^1.9.0` | Typings for canvas-confetti library |
| `@tailwindcss/vite` | `^4.0.6` | Tailwind CSS v4 Vite integration plugin |
| `tailwindcss` | `^4.0.6` | Utility-first CSS framework |
| `vite-tsconfig-paths` | `^5.1.4` | Resolves TypeScript paths (`@/*`, `shared/*`) in Vite/electron-vite |
| `cross-env` | `^10.1.0` | Cross-platform environment variable setter (`NODE_ENV=development`) |
| `npm-run-all` | `^4.1.5` | Sequential/parallel script runner (`run-s`, `run-p`) |
| `rimraf` | `^6.1.2` | Clean script utility for purging `.dev` and `out` build caches |
| `tsx` | `^4.21.0` | Fast TypeScript execution engine for build and prebuild scripts |
| `vitest` | `^3.0.5` | Fast unit test runner |
| `happy-dom` | `^17.1.0` | DOM environment for Vitest tests |

### Complete Target `package.json` Structure
```json
{
  "name": "launchpad-icon-studio",
  "displayName": "Launchpad Icon Studio",
  "version": "3.0.0",
  "description": "Native macOS Studio for Launchpad Customization and Retina Icon Design",
  "main": "./out/main/index.js",
  "private": true,
  "type": "module",
  "scripts": {
    "start": "electron-vite preview",
    "predev": "run-s clean:dev",
    "dev": "cross-env NODE_ENV=development electron-vite dev --watch",
    "compile:app": "electron-vite build",
    "clean:dev": "rimraf ./node_modules/.dev out",
    "typecheck": "tsc --noEmit",
    "test": "vitest run",
    "test:watch": "vitest"
  },
  "dependencies": {
    "@fontsource/geist-mono": "^5.1.0",
    "@fontsource/geist-sans": "^5.1.0",
    "@fontsource/plus-jakarta-sans": "^5.1.0",
    "@nanostores/persistent": "^0.10.2",
    "@phosphor-icons/core": "^2.1.1",
    "canvas-confetti": "^1.9.4",
    "electron-window-state": "^5.0.3",
    "fuse.js": "^7.1.0",
    "lenis": "^1.1.20",
    "lucide": "^0.475.0",
    "nanostores": "^0.11.4"
  },
  "devDependencies": {
    "@tailwindcss/vite": "^4.0.6",
    "@types/canvas-confetti": "^1.9.0",
    "@types/node": "^22.13.4",
    "cross-env": "^10.1.0",
    "electron": "^39.2.6",
    "electron-vite": "^4.0.1",
    "happy-dom": "^17.1.0",
    "npm-run-all": "^4.1.5",
    "rimraf": "^6.1.2",
    "tailwindcss": "^4.0.6",
    "tsx": "^4.21.0",
    "typescript": "^5.7.3",
    "vite": "^6.1.0",
    "vite-tsconfig-paths": "^5.1.4",
    "vitest": "^3.0.5"
  }
}
```

---

## 3. `electron.vite.config.ts` Multi-Target Pipeline

The `electron.vite.config.ts` configures independent compilation targets for Main, Preload, and Renderer while sharing TypeScript aliases and path resolutions:

```typescript
import { defineConfig, externalizeDepsPlugin } from 'electron-vite';
import { resolve } from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import tsconfigPathsPlugin from 'vite-tsconfig-paths';

const tsconfigPaths = tsconfigPathsPlugin({
  projects: [resolve('tsconfig.json')],
});

export default defineConfig({
  main: {
    mode: 'es2022',
    plugins: [tsconfigPaths, externalizeDepsPlugin()],
    build: {
      rollupOptions: {
        input: {
          index: resolve('src/main/index.ts'),
        },
        output: {
          dir: resolve('out/main'),
          format: 'es',
        },
      },
    },
  },

  preload: {
    mode: 'es2022',
    plugins: [tsconfigPaths, externalizeDepsPlugin()],
    build: {
      rollupOptions: {
        input: {
          index: resolve('src/preload/index.ts'),
        },
        output: {
          dir: resolve('out/preload'),
          format: 'cjs',
        },
      },
    },
  },

  renderer: {
    root: resolve('src/renderer'),
    plugins: [
      tsconfigPaths,
      tailwindcss(),
    ],
    resolve: {
      alias: {
        '@': resolve('src/renderer/src'),
        'shared': resolve('src/shared'),
      },
    },
    publicDir: resolve('src/renderer/public'),
    build: {
      outDir: resolve('out/renderer'),
      rollupOptions: {
        input: {
          index: resolve('src/renderer/index.html'),
        },
      },
    },
  },
});
```

---

## 4. TypeScript Composite Project Architecture

To prevent ambient type leakage (e.g. Node.js `process` or `Buffer` accidentally available in the sandboxed browser renderer, or DOM `window` types polluting Main), TypeScript is partitioned into composite project references:

### Root `tsconfig.json`
```json
{
  "files": [],
  "references": [
    { "path": "./tsconfig.node.json" },
    { "path": "./tsconfig.web.json" }
  ]
}
```

### `tsconfig.node.json` (Main & Preload)
```json
{
  "compilerOptions": {
    "composite": true,
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "types": ["node"],
    "strict": true,
    "skipLibCheck": true,
    "esModuleInterop": true,
    "resolveJsonModule": true,
    "baseUrl": ".",
    "paths": {
      "shared/*": ["src/shared/*"],
      "~/*": ["./*"]
    }
  },
  "include": [
    "src/main/**/*",
    "src/preload/**/*",
    "src/shared/**/*",
    "electron.vite.config.ts"
  ],
  "exclude": ["node_modules", "out", "dist"]
}
```

### `tsconfig.web.json` (Renderer & Unit Tests)
```json
{
  "compilerOptions": {
    "composite": true,
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "strict": true,
    "skipLibCheck": true,
    "esModuleInterop": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/renderer/src/*"],
      "shared/*": ["src/shared/*"]
    }
  },
  "include": [
    "src/renderer/src/**/*",
    "src/shared/**/*",
    "tests/unit/**/*.ts"
  ],
  "exclude": ["node_modules", "out", "dist"]
}
```

---

## 5. Migration Strategy: `web/` to `src/renderer/`

### File Layout Mapping
```
web/                                ──►  src/renderer/
├── index.html                      ──►  src/renderer/index.html
├── favicon.ico                     ──►  src/renderer/public/favicon.ico
├── favicon.png                     ──►  src/renderer/public/favicon.png
├── lucide-icons.json               ──►  src/renderer/public/lucide-icons.json
├── src/                            ──►  src/renderer/src/
│   ├── api/                        ──►  src/renderer/src/api/
│   ├── components/                 ──►  src/renderer/src/components/
│   ├── services/                   ──►  src/renderer/src/services/
│   ├── stores/                     ──►  src/renderer/src/stores/
│   ├── styles/                     ──►  src/renderer/src/styles/
│   ├── types/                      ──►  src/renderer/src/types/
│   ├── utils/                      ──►  src/renderer/src/utils/
│   └── main.ts                     ──►  src/renderer/src/main.ts
```

### HTML Entry Adjustment (`src/renderer/index.html`)
The script entry in `src/renderer/index.html` changes from `/src/main.ts` to `./src/main.ts` (relative to renderer root):
```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Launchpad Icon Studio</title>
  <link rel="icon" type="image/x-icon" href="/favicon.ico">
  <link rel="icon" type="image/png" href="/favicon.png">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet">
  <link href="https://fonts.googleapis.com/css2?family=Nunito+Sans:opsz,wght@6..12,300;6..12,400;6..12,500;6..12,600;6..12,700;6..12,800&display=swap" rel="stylesheet">
</head>
<body class="bg-background text-on-surface font-sans h-screen overflow-hidden flex flex-col relative select-none">
  <!-- Inline SVG defs for Apple HIG squircle clipping path -->
  <svg width="0" height="0" style="position:absolute; width:0; height:0; overflow:hidden;" aria-hidden="true">
    <defs>
      <clipPath id="apple-squircle-clip" clipPathUnits="objectBoundingBox">
        <path d="M 0.5,0 C 0.88,0 1,0.12 1,0.5 C 1,0.88 0.88,1 0.5,1 C 0.12,1 0,0.88 0,0.5 C 0,0.12 0.12,0 0.5,0 Z" />
      </clipPath>
    </defs>
  </svg>

  <div id="app" class="w-full h-full flex flex-col overflow-hidden relative"></div>

  <script type="module" src="./src/main.ts"></script>
</body>
</html>
```

### Vitest Continuity (`vitest.config.ts`)
Create a dedicated `vitest.config.ts` so all 10 unit test suites run flawlessly:
```typescript
import { defineConfig } from 'vitest/config';
import { resolve } from 'path';

export default defineConfig({
  test: {
    globals: true,
    environment: 'happy-dom',
    include: ['tests/unit/**/*.{test,spec}.ts'],
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src/renderer/src'),
      'shared': resolve(__dirname, 'src/shared'),
    },
  },
});
```

---

## 6. Native macOS Window Architecture & Framing

### Main Process Entry (`src/main/index.ts`)
```typescript
import { app, BrowserWindow } from 'electron';
import { createMainWindow } from './windows/main-window';
import { setupApplicationMenu } from './menu';

let mainWindow: BrowserWindow | null = null;

// Single-instance application lock
const gotTheLock = app.requestSingleInstanceLock();

if (!gotTheLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.focus();
    }
  });

  app.whenReady().then(async () => {
    if (process.platform === 'darwin') {
      setupApplicationMenu(() => mainWindow);
    }

    mainWindow = await createMainWindow();

    app.on('activate', async () => {
      if (!mainWindow || mainWindow.isDestroyed()) {
        mainWindow = await createMainWindow();
      } else {
        mainWindow.show();
        mainWindow.focus();
      }
    });
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
      app.quit();
    }
  });
}
```

### Window Factory (`src/main/windows/main-window.ts`)
```typescript
import { app, BrowserWindow, shell } from 'electron';
import { join } from 'node:path';
import windowStateKeeper from 'electron-window-state';

export async function createMainWindow(): Promise<BrowserWindow> {
  const mainWindowState = windowStateKeeper({
    defaultWidth: 1240,
    defaultHeight: 820,
  });

  const window = new BrowserWindow({
    x: mainWindowState.x,
    y: mainWindowState.y,
    width: mainWindowState.width,
    height: mainWindowState.height,
    minWidth: 960,
    minHeight: 640,
    show: false,
    autoHideMenuBar: true,
    titleBarStyle: 'hiddenInset',
    trafficLightPosition: { x: 18, y: 18 },
    frame: false,
    vibrancy: 'under-window',
    visualEffectState: 'active',
    backgroundColor: '#00000000',
    transparent: true,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
    },
  });

  mainWindowState.manage(window);

  // Prevent white flash: show only when content is ready
  window.once('ready-to-show', () => {
    window.show();
  });

  // External link security: open docs in system browser
  window.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  // Load URL depending on dev vs prod
  if (process.env.NODE_ENV === 'development' && process.env['ELECTRON_RENDERER_URL']) {
    await window.loadURL(process.env['ELECTRON_RENDERER_URL']);
  } else {
    await window.loadFile(join(__dirname, '../renderer/index.html'));
  }

  return window;
}
```

---

## 7. CSS Drag Regions & Traffic Light Clearance

### macOS HIG Rules for Inset Headers
1. **Drag Zone:** The top header container (`#top-navbar` / `IslandNav`) must have `-webkit-app-region: drag;` and `user-select: none;`.
2. **Safe Clearance:** The left-hand section of the header must reserve **`84px`** minimum margin/padding on macOS to ensure the window controls (Close, Minimize, Zoom) are completely unblocked and visually balanced.
3. **Interactive Exclusions:** Every button, tab, search box, slider, and link inside the drag zone must have `-webkit-app-region: no-drag;` to receive click, hover, and drag events without dragging the window.

### CSS Tokens (`src/renderer/src/styles/tokens.css`)
```css
/* macOS Drag Regions & Titlebar Clearance */
.app-drag-region {
  -webkit-app-region: drag;
  user-select: none;
}

.app-no-drag {
  -webkit-app-region: no-drag;
}

/* Safe margin for traffic light buttons at { x: 18, y: 18 } */
.traffic-light-clearance {
  padding-left: 84px;
}
```

### Updated `IslandNav` Render Structure (`src/renderer/src/components/Navigation/IslandNav.ts`)
```typescript
public render(): HTMLElement {
  const nav = document.createElement('nav');
  nav.id = 'top-navbar';
  nav.className =
    'app-drag-region bg-glass-bg backdrop-blur-[50px] w-full h-[52px] sticky top-0 border-b border-glass-border shadow-sm flex justify-between items-center px-4 md:px-6 z-40 select-none traffic-light-clearance';

  // Left: Brand & Tabs (Interactive elements must have app-no-drag)
  const leftSection = document.createElement('div');
  leftSection.className = 'flex items-center gap-6 lg:gap-8';

  const brand = document.createElement('div');
  brand.className = 'app-no-drag flex items-center gap-2.5 cursor-pointer';
  brand.innerHTML = `
    <h1 class="font-display text-xl font-extrabold tracking-tight text-primary">Icon Studio</h1>
  `;
  brand.addEventListener('click', () => setActiveTab('studio'));

  const tabList = document.createElement('ul');
  tabList.className = 'app-no-drag hidden md:flex items-center gap-6';
  // ... tab items
  
  // Right: Quick Actions & Status (Must have app-no-drag)
  const rightSection = document.createElement('div');
  rightSection.className = 'app-no-drag flex items-center gap-3 md:gap-4';
  
  nav.appendChild(leftSection);
  nav.appendChild(rightSection);
  return nav;
}
```

---

## 8. Native macOS Application Menu (`src/main/menu.ts`)

```typescript
import { app, Menu, shell, type BrowserWindow } from 'electron';

export function setupApplicationMenu(getMainWindow: () => BrowserWindow | null): void {
  app.setName('Launchpad Icon Studio');

  app.setAboutPanelOptions({
    applicationName: 'Launchpad Icon Studio',
    applicationVersion: '3.0.0',
    version: 'Milestone v3.0 (Native Desktop)',
    copyright: '© 2026 Launchpad Icon Changer Team',
    website: 'https://github.com/ryandxter/Launchpad-Icon-Changer',
    credits: 'Native macOS Launchpad Icon Customization and Retina Canvas Studio.',
  });

  const template: Electron.MenuItemConstructorOptions[] = [
    {
      label: app.name,
      submenu: [
        { role: 'about' },
        { type: 'separator' },
        {
          label: 'Preferences...',
          accelerator: 'CmdOrCtrl+,',
          click: () => {
            const win = getMainWindow();
            if (win) {
              win.webContents.send('open-maintenance-hub');
            }
          },
        },
        { type: 'separator' },
        { role: 'services' },
        { type: 'separator' },
        { role: 'hide' },
        { role: 'hideOthers' },
        { role: 'unhide' },
        { type: 'separator' },
        { role: 'quit' },
      ],
    },
    {
      role: 'editMenu',
    },
    {
      label: 'View',
      submenu: [
        { role: 'reload' },
        { role: 'forceReload' },
        { role: 'toggleDevTools' },
        { type: 'separator' },
        { role: 'resetZoom' },
        { role: 'zoomIn' },
        { role: 'zoomOut' },
        { type: 'separator' },
        { role: 'togglefullscreen' },
      ],
    },
    {
      role: 'windowMenu',
    },
    {
      label: 'Help',
      submenu: [
        {
          label: 'Documentation & Guide',
          click: () => shell.openExternal('https://github.com/ryandxter/Launchpad-Icon-Changer#readme'),
        },
        {
          label: 'GitHub Repository',
          click: () => shell.openExternal('https://github.com/ryandxter/Launchpad-Icon-Changer'),
        },
      ],
    },
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}
```

---

## 9. Preload Scaffold (`src/preload/index.ts`)

For Phase 8, the preload script establishes the initial context bridge shell:

```typescript
import { contextBridge } from 'electron';

const electronAPI = {
  platform: process.platform,
  version: process.versions.electron,
  isElectron: true,
};

contextBridge.exposeInMainWorld('electronAPI', electronAPI);

export type ElectronAPI = typeof electronAPI;
```

---

## 10. Phase 8 Execution Blueprint (Plans Overview)

Phase 8 will be executed across **4 atomic, testable plans**:

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                              PHASE 8 EXECUTION BLUEPRINT                               │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ Plan 08-01: Toolchain Scaffolding & Multi-Target TypeScript Reference Config           │
│             - Update package.json scripts & dependencies                               │
│             - Configure electron.vite.config.ts                                        │
│             - Configure tsconfig.json, tsconfig.node.json, tsconfig.web.json           │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ Plan 08-02: Source Migration & Unit Test Continuity                                    │
│             - Move web/src/* -> src/renderer/src/*                                     │
│             - Move web/index.html & public assets -> src/renderer/                     │
│             - Configure vitest.config.ts with @ alias -> src/renderer/src              │
│             - Run & verify all 10 unit test suites (149 assertions passing)            │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ Plan 08-03: Electron Main Process, Window Factory & Application Menu                   │
│             - Implement src/main/index.ts with single-instance lock                    │
│             - Implement src/main/windows/main-window.ts with hiddenInset & vibrancy    │
│             - Implement src/main/menu.ts with standard macOS accelerators              │
│             - Implement src/preload/index.ts context bridge scaffold                   │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ Plan 08-04: Liquid Glass Drag Regions & Traffic Light Clearance                        │
│             - Update CSS tokens in src/renderer/src/styles/ for drag & safe padding    │
│             - Update IslandNav.ts with 52px drag bar & 84px traffic light inset        │
│             - Verify dev build launch (`npm run dev`) and production compile           │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 11. Verification & Acceptance Criteria

| Checkpoint | Target / Command | Verification Criteria |
|---|---|---|
| **Compilation** | `npm run clean:dev && npm run compile:app` | Produces `out/main/index.js`, `out/preload/index.js`, and `out/renderer/` without TypeScript or bundler errors. |
| **Unit Test Continuity** | `npm run test` | All 10 unit test files (`aiStore`, `appStore`, `canvasStore`, `fuzzySearch`, `macosiconsApi`, `motionEngine`, `playground`, `squircleMath`, `themeStore`, `toastStore`) pass with 0 failures. |
| **Type Checking** | `npm run typecheck` | Zero type errors across Node and Web composite targets. |
| **Window Framing** | Launch app (`npm run dev`) | Window displays authentic macOS liquid glass with `hiddenInset` traffic lights at (18, 18), 52px drag header, and smooth resize persistence. |
| **Single Instance** | Launch second process | Suppresses duplicate window, brings original window to front. |

---

*Research Completed. Ready for GSD Plan Generation.*
