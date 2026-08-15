# Stack Research: Milestone v3.0 Standalone Electron Desktop App

**Domain:** macOS Native Desktop Architecture, Electron 39+, electron-vite, electron-builder, PyInstaller Sidecar  
**Researched:** 2026-08-15  
**Reference Codebase:** `/Users/chiio/VSCode/moonvert`  
**Confidence:** HIGH  

---

## Executive Summary

For **Milestone v3.0**, Launchpad Icon Studio transitions from a browser-served local web server into a **fully self-contained, standalone macOS desktop application**. 

By adopting the battle-tested desktop architecture from `moonvert` (Electron 39+, `electron-vite` 4.x, `electron-builder` 26.x, and a PyInstaller-compiled Python sidecar daemon), the app eliminates all browser tab dependencies, provides zero-dependency execution for end-users, and unlocks native macOS capabilities (liquid glass frameless window, system file drop, native file pickers, Dock controls, and robust process lifecycle management).

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                      Launchpad Icon Studio (macOS Desktop App)                   │
│                                                                                 │
│  ┌───────────────────────────────────────────────────────────────────────────┐  │
│  │                              Electron Main Process                        │  │
│  │  - Window Management (hiddenInset titlebar, liquid glass backdrop)        │  │
│  │  - Python Sidecar Supervisor (spawn, dynamic port negotiation, auto-kill) │  │
│  │  - Native Dialogs & System IPC Handlers (file picker, clipboard, dock)    │  │
│  └─────────────────────────────────────┬─────────────────────────────────────┘  │
│                                        │                                        │
│                 ┌──────────────────────┴──────────────────────┐                 │
│                 ▼                                             ▼                 │
│  ┌───────────────────────────────┐           ┌───────────────────────────────┐  │
│  │    Renderer (Chromium / UI)   │           │    Python Sidecar Daemon      │  │
│  │  - Vite + TS + Tailwind v4    │           │  - PyInstaller binary (arm64) │  │
│  │  - Canvas Studio (512x512)    │  HTTP/WS  │  - Cocoa NSWorkspace bridge   │  │
│  │  - Nanostores + Lenis         │◄─────────►│  - SQLite 3 Launchpad repair  │  │
│  │  - Preload Context Bridge     │           │  - AGY AI Icon Synthesis      │  │
│  └───────────────────────────────┘           └───────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────────┘
```

---

## 1. Core Technology Stack & Version Matrix

| Technology | Version | Purpose | Why Recommended / Reference Alignment |
|------------|---------|---------|---------------------------------------|
| **Electron** | `^39.2.6` | Desktop runtime wrapper | Latest stable Chromium and Node.js runtime for macOS Sequoia/Sonoma. Supports native macOS `titleBarStyle: 'hiddenInset'`, transparent vibrancy materials, and hardened runtime sandbox. |
| **electron-vite** | `^4.0.1` | Unified bundler & HMR tool | Fast, unified Vite-powered build tool for Main, Preload, and Renderer processes with separate TypeScript configs and instant Hot Module Replacement (HMR). Standardized in `moonvert`. |
| **electron-builder** | `^26.0.12` | macOS App & DMG packager | Production packaging pipeline generating signed `.app` bundles, `.dmg` disk images, and `.zip` archives. Handles `extraResources` for Python binaries and hardened runtime entitlements. |
| **electron-window-state** | `^5.0.3` | Window state persistence | Automatically remembers and restores window dimensions (width, height) and screen coordinates (x, y) across launches. |
| **cross-env** | `^10.1.0` | Environment variable utility | Normalizes environment variable passing (`NODE_ENV=development`, `AD_HOC=true`, `CSC_IDENTITY_AUTO_DISCOVERY=false`) across scripts. |
| **npm-run-all** | `^4.1.5` | Sequential/Parallel script runner | Provides `run-s` (serial) and `run-p` (parallel) script chaining for clean multi-step prebuild, compilation, and signing tasks. |
| **rimraf** | `^6.1.2` | Clean script utility | Cross-platform filesystem purging for `.dev/` cache, `dist/`, and build artifacts. |
| **tsx** | `^4.21.0` | TypeScript script executor | Executes standalone TypeScript prebuild scripts (`prebuild.ts`) without requiring pre-compilation. |
| **PyInstaller** | `^6.11.0+` | Python standalone binary compiler | Compiles `mac_icon_studio.py` and its dependencies (`core.*`, PyObjC/Cocoa, SQLite3, certifi) into a single-file executable for macOS darwin (arm64 & x64). |

---

## 2. Build Toolchain & Configuration Specifications

### 2.1 Directory Structure

The project directory structure integrates the Electron Main and Preload layers while preserving the existing, tested `web/` frontend:

```
launchpad-ico/
├── src/
│   ├── main/
│   │   ├── index.ts                 # Main Electron process entry point
│   │   ├── main-env.ts              # Environment detection (dev vs prod)
│   │   ├── menu.ts                  # Native macOS Application Menu
│   │   ├── ipc/                     # Typed IPC handlers (dialogs, sidecar, system)
│   │   │   ├── dialog-handler.ts
│   │   │   ├── sidecar-handler.ts
│   │   │   └── window-handler.ts
│   │   ├── services/
│   │   │   ├── sidecar-service.ts   # Python daemon supervisor & healthcheck
│   │   │   └── port-service.ts      # Dynamic open port finder
│   │   └── windows/
│   │       └── main-window.ts       # BrowserWindow factory with macOS glass specs
│   ├── preload/
│   │   ├── index.ts                 # Preload contextBridge exposure
│   │   └── api.ts                   # Typed API contracts for renderer
│   └── shared/
│       ├── constants.ts             # Shared ports, channels, and event names
│       └── types.ts                 # Shared TypeScript interfaces
├── web/                             # Existing Frontend Engine (Vite + Tailwind v4 + Canvas)
│   ├── index.html
│   ├── src/
│   └── public/
├── core/                            # Python Backend Engine
│   ├── __init__.py
│   ├── bridge.py                    # Swift helper & NSWorkspace bridge
│   ├── mac_utils.py                 # SQLite3 Launchpad repair & cache purge
│   ├── api_client.py                # macOSIcons REST API client
│   ├── agy_engine.py                # Google AGY AI synthesis engine
│   ├── menu_bar.py                  # Status item fallback
│   └── config.py                    # Resource & cache paths
├── mac_icon_studio.py               # Python REST API server
├── scripts/
│   ├── build-python-darwin.sh       # PyInstaller build automation
│   ├── sign-adhoc-darwin.sh         # macOS ad-hoc codesigning script
│   └── prebuild.ts                  # Package.json distribution compiler
├── electron.vite.config.ts          # electron-vite unified configuration
├── electron-builder.ts              # electron-builder packaging configuration
├── entitlements.mac.plist           # Hardened runtime entitlements
├── entitlements.mac.inherit.plist   # Child process entitlements
├── pyinstaller.spec                 # PyInstaller specification for sidecar binary
└── package.json
```

---

### 2.2 `electron.vite.config.ts`

Modeled after `moonvert`, `electron.vite.config.ts` manages Main, Preload, and Renderer bundling with path aliases and dev-folder outputs:

```typescript
import { defineConfig, externalizeDepsPlugin } from 'electron-vite';
import { resolve, normalize, dirname } from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import tsconfigPathsPlugin from 'vite-tsconfig-paths';

import packageJSON from './package.json';

const mainPath = packageJSON.main || './node_modules/.dev/main/index.mjs';
const [nodeModules, devFolder] = normalize(dirname(mainPath)).split(/\/|\\/g);
const devPath = [nodeModules, devFolder].join('/');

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
          dir: resolve(devPath, 'main'),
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
          dir: resolve(devPath, 'preload'),
          format: 'cjs',
        },
      },
    },
  },

  renderer: {
    root: resolve(__dirname, 'web'),
    define: {
      'process.env.NODE_ENV': JSON.stringify(process.env.NODE_ENV),
      'process.platform': JSON.stringify(process.platform),
    },
    server: {
      port: 5173,
      strictPort: false,
    },
    plugins: [
      tsconfigPaths,
      tailwindcss(),
    ],
    publicDir: resolve(__dirname, 'web/public'),
    build: {
      outDir: resolve(devPath, 'renderer'),
      emptyOutDir: true,
      target: 'es2022',
      minify: 'esbuild',
      sourcemap: false,
      rollupOptions: {
        input: {
          index: resolve('web/index.html'),
        },
        output: {
          dir: resolve(devPath, 'renderer'),
        },
      },
    },
  },
});
```

---

### 2.3 `electron-builder.ts`

Defines packaging configuration for macOS Sequoia/Sonoma `.app` and `.dmg` installers:

```typescript
import type { Configuration } from 'electron-builder';
import { author as _author, displayName, main, name, version } from './package.json';
import { normalize, dirname } from 'node:path';

function getDevFolder(path: string) {
  const [nodeModules, devFolder] = normalize(dirname(path)).split(/\/|\\/g);
  return [nodeModules, devFolder].join('/');
}

const currentYear = new Date().getFullYear();
const appId = `com.launchpadico.${name}`.toLowerCase();
const isAdHoc = process.env.CSC_IDENTITY_AUTO_DISCOVERY === 'false' || process.env.AD_HOC === 'true';

export default {
  appId,
  productName: displayName || 'Launchpad Icon Studio',
  copyright: `Copyright © ${currentYear} — Launchpad Icon Studio Contributors`,

  directories: {
    app: getDevFolder(main),
    output: `dist/v${version}`,
  },

  compression: 'maximum',
  concurrency: {
    jobs: 3,
  },

  mac: {
    artifactName: `${name}-v\${version}-\${os}-\${arch}.\${ext}`,
    icon: 'app.icns',
    category: 'public.app-category.utilities',
    identity: isAdHoc ? null : undefined,
    hardenedRuntime: true,
    gatekeeperAssess: false,
    entitlements: 'entitlements.mac.plist',
    entitlementsInherit: 'entitlements.mac.inherit.plist',
    target: [
      { target: 'dmg', arch: ['arm64', 'x64'] },
      { target: 'zip', arch: ['arm64', 'x64'] },
      { target: 'dir', arch: ['arm64'] },
    ],
    asar: true,
    asarUnpack: ['**/*.node'],
    extraResources: [
      {
        from: 'dist/python/darwin',
        to: 'python',
        filter: ['**/*'],
      },
    ],
  },
} satisfies Configuration;
```

---

## 3. Python Backend Sidecar & PyInstaller Toolchain

### 3.1 PyInstaller Specification (`pyinstaller.spec`)

The Python backend `mac_icon_studio.py` and its `core/` package are compiled into a standalone binary `mac_icon_studio` without bundling web assets (since Electron handles frontend rendering):

```python
# -*- mode: python ; coding: utf-8 -*-

from PyInstaller.utils.hooks import collect_all

block_cipher = None

collect_modules = [
    'certifi',
]

all_datas = []
all_binaries = []
all_hiddenimports = [
    'core',
    'core.bridge',
    'core.mac_utils',
    'core.agy_engine',
    'core.api_client',
    'core.config',
    'core.menu_bar',
    'sqlite3',
    'plistlib',
    'ssl',
    'urllib.request',
    'urllib.parse',
    'urllib.error',
    'json',
    'hashlib',
    'dataclasses',
]

for module_name in collect_modules:
    datas, binaries, hiddenimports = collect_all(module_name)
    all_datas += datas
    all_binaries += binaries
    all_hiddenimports += hiddenimports

a = Analysis(
    ['mac_icon_studio.py'],
    pathex=[],
    binaries=all_binaries,
    datas=all_datas,
    hiddenimports=all_hiddenimports,
    hookspath=[],
    hooksconfig={},
    runtime_hooks=[],
    excludes=[
        # Test frameworks
        'pytest',
        'unittest',
        'test',
        'tests',
        '_pytest',
        # Documentation & IDE stubs
        'sphinx',
        'docutils',
        'IPython',
        'jupyter',
        # Unused scientific libraries
        'matplotlib',
        'numpy',
        'scipy',
        'pandas',
        # Packaging tools
        'setuptools',
        'pip',
        'wheel',
    ],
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
    name='mac_icon_studio',
    debug=False,
    bootloader_ignore_signals=False,
    strip=True,
    upx=False,  # UPX causes codesign invalidation on modern macOS Sonoma/Sequoia
    runtime_tmpdir=None,
    console=True,
    disable_windowed_traceback=False,
    target_arch=None,
    codesign_identity=None,
    entitlements_file=None,
)
```

---

### 3.2 Python Build Script (`scripts/build-python-darwin.sh`)

Automates virtualenv isolation, dependency installation, PyInstaller compilation, and executable permissions:

```bash
#!/bin/bash
set -e

echo "🚀 Building PyInstaller standalone executable for macOS..."

if ! command -v python3 &> /dev/null; then
    echo "❌ Error: Python 3 is not installed. Please install Python 3.10 or higher."
    exit 1
fi

echo "Python found: $(python3 --version)"

VENV_DIR=".venv-build"
if [ -d "$VENV_DIR" ]; then
    rm -rf "$VENV_DIR"
fi

echo "Creating isolated build virtualenv..."
python3 -m venv "$VENV_DIR"
source "$VENV_DIR/bin/activate"

echo "Upgrading pip and installing build dependencies..."
pip install --upgrade pip --quiet
pip install pyinstaller certifi --quiet

echo "Cleaning previous build artifacts..."
rm -rf build/ dist/python/

echo "Compiling mac_icon_studio binary via PyInstaller..."
pyinstaller pyinstaller.spec --clean --noconfirm

mkdir -p dist/python/darwin
cp dist/mac_icon_studio dist/python/darwin/mac_icon_studio
chmod +x dist/python/darwin/mac_icon_studio

echo "✅ Python binary build complete!"
echo "Binary: dist/python/darwin/mac_icon_studio"
echo "Size: $(du -h dist/python/darwin/mac_icon_studio | cut -f1)"

deactivate
rm -rf "$VENV_DIR"
```

---

### 3.3 Sidecar Supervisor & Lifecycle Protocol

To guarantee **zero orphaned processes** when the Electron app quits or restarts:

1. **Path Resolution:**
   - In Development (`NODE_ENV=development`): Spawns `python3 mac_icon_studio.py --port <port> --headless`.
   - In Production: Spawns `${process.resourcesPath}/python/mac_icon_studio --port <port> --headless`.
2. **Dynamic Port Discovery:**
   - Scans starting from port `8999` (or `8765`) using Node.js `net.createServer()` to find an available local port, avoiding collisions with other running services.
3. **Healthcheck Probe:**
   - Polls `http://127.0.0.1:<port>/api/apps` or `http://127.0.0.1:<port>/health` every 150ms (timeout: 5000ms) before displaying the Electron window.
4. **Guaranteed Cleanup:**
   - Main process binds to `app.on('before-quit')`, `app.on('will-quit')`, and `process.on('exit')` to send `SIGTERM` (and fallback `SIGKILL` after 1.5s) to the sidecar child process.

---

## 4. macOS Codesigning & Hardened Runtime

### 4.1 Entitlements (`entitlements.mac.plist`)

Required for macOS Hardened Runtime, allowing localhost networking, JIT execution, and child process execution:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>com.apple.security.cs.allow-jit</key>
    <true/>
    <key>com.apple.security.cs.allow-unsigned-executable-memory</key>
    <true/>
    <key>com.apple.security.cs.allow-dyld-environment-variables</key>
    <true/>
    <key>com.apple.security.cs.disable-library-validation</key>
    <true/>
    <key>com.apple.security.network.client</key>
    <true/>
    <key>com.apple.security.network.server</key>
    <true/>
    <key>com.apple.security.files.user-selected.read-write</key>
    <true/>
</dict>
</plist>
```

---

### 4.2 Ad-Hoc Codesigning Script (`scripts/sign-adhoc-darwin.sh`)

Signs external PyInstaller binaries, frameworks, and the main bundle to pass macOS Gatekeeper in local distributions:

```bash
#!/bin/bash
set -e

APP_PATH="${1:-dist/v3.0.0/mac-arm64/Launchpad Icon Studio.app}"
ENTITLEMENTS="entitlements.mac.plist"

if [ ! -d "$APP_PATH" ]; then
    echo "❌ Error: $APP_PATH not found. Please build the application first."
    exit 1
fi

echo "🔐 Performing ad-hoc code signing on: $APP_PATH"

echo "1. Stripping quarantine and extended attributes..."
xattr -cr "$APP_PATH"

echo "2. Signing external bundled Python binary..."
if [ -f "$APP_PATH/Contents/Resources/python/mac_icon_studio" ]; then
    codesign --force --options runtime --sign - "$APP_PATH/Contents/Resources/python/mac_icon_studio"
fi

echo "3. Signing frameworks and dylibs..."
find "$APP_PATH/Contents/Frameworks" -type f \( -name "*.dylib" -o -name "*.so" -o -name "*.node" \) -exec codesign --force --options runtime --sign - {} + 2>/dev/null || true
find "$APP_PATH/Contents/Frameworks" -type d \( -name "*.framework" -o -name "*.app" \) | while read -r item; do
    codesign --force --options runtime --entitlements "$ENTITLEMENTS" --sign - "$item"
done

echo "4. Signing main application bundle..."
codesign --force --deep --options runtime --entitlements "$ENTITLEMENTS" --sign - "$APP_PATH"

echo "5. Verifying signature..."
codesign --verify --deep --strict --verbose=2 "$APP_PATH"

echo "✅ Ad-hoc signing completed successfully!"
```

---

## 5. Complete Package.json Manifest & Dependency Specification

### 5.1 Recommended `package.json`

```json
{
  "displayName": "Launchpad Icon Studio",
  "name": "launchpad-icon-studio",
  "description": "Standalone macOS desktop studio for Big Sur/Sequoia squircle icon design, cache refresh, and Launchpad repair.",
  "version": "3.0.0",
  "private": true,
  "main": "./node_modules/.dev/main/index.mjs",
  "type": "module",
  "author": {
    "name": "Launchpad Icon Studio Contributors",
    "slug": "launchpadico"
  },
  "license": "MIT",
  "scripts": {
    "start": "electron-vite preview",
    "predev": "run-s clean:dev",
    "dev": "cross-env NODE_ENV=development electron-vite dev --watch",
    "compile:app": "electron-vite build",
    "compile:packageJSON": "tsx ./scripts/prebuild.ts",
    "prebuild": "run-s clean:dev compile:app compile:packageJSON",
    "build": "electron-builder --publish never",
    "build:adhoc-pack": "cross-env CSC_IDENTITY_AUTO_DISCOVERY=false AD_HOC=true electron-builder --publish never",
    "build:adhoc": "run-s prebuild build:adhoc-pack sign:adhoc",
    "sign:adhoc": "bash scripts/sign-adhoc-darwin.sh",
    "python:build": "bash scripts/build-python-darwin.sh",
    "build:full": "run-s python:build prebuild build:adhoc",
    "clean:dev": "rimraf ./node_modules/.dev",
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
    "@types/electron-window-state": "^5.0.0",
    "@types/node": "^22.13.4",
    "cross-env": "^10.1.0",
    "dotenv": "^16.4.7",
    "electron": "^39.2.6",
    "electron-builder": "^26.0.12",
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

## 6. What NOT to Add (Anti-Bloat Guidelines)

To maintain Launchpad Icon Studio's speed, lightness, and clean architecture:

| Library / Tool | Why to AVOID | Better Alternative |
|----------------|--------------|-------------------|
| **React / Vue / Svelte** | Unnecessary runtime bloat (>150 KB overhead). The current vanilla TS + Nanostores + HTML canvas engine is blazing fast (<85 KB), modular, and fully tested (149 unit/integration tests). | Keep vanilla TypeScript with Nanostores reactive stores. |
| **Electron-Forge / Boilerplates** | Clunky CLI abstractions and configuration conflicts with Tailwind CSS v4 and `electron-vite`. | Use `electron-vite` + `electron-builder` as configured in `moonvert`. |
| **better-sqlite3 (Node native module)** | Requires node-gyp native compilation and architecture rebuilding (`electron-rebuild`). The Python sidecar already possesses full SQLite3 Launchpad database repair logic. | Python `mac_utils.py` handles SQLite3 repair via REST/IPC. |
| **Electron multi-window managers** | Launchpad Icon Studio is designed as a single focused macOS utility window. | Simple `MainWindow` factory with `electron-window-state`. |
| **UPX Compression on macOS** | UPX binary compression breaks Apple Mach-O binary headers, fails ad-hoc codesigning, and causes Gatekeeper execution rejections on macOS 14/15. | Set `upx=False` in `pyinstaller.spec` and use standard `maximum` zip/dmg compression in `electron-builder`. |
| **Bundling Python virtualenvs directly** | A raw virtual environment can exceed 200MB+ and contains non-relocatable symlinks and paths. | Compile via PyInstaller to a single standalone binary (~25MB). |

---

## 7. Migration & Execution Checklist

- [ ] **Phase 1: Toolchain & Scaffolding**
  - Install Electron devDependencies (`electron`, `electron-vite`, `electron-builder`, `cross-env`, `npm-run-all`, `rimraf`, `tsx`, `vite-tsconfig-paths`).
  - Create `electron.vite.config.ts` and `electron-builder.ts`.
  - Update `package.json` scripts and entries.
- [ ] **Phase 2: Electron Main & Preload Implementation**
  - Implement `src/main/index.ts`, `src/main/windows/main-window.ts` (Liquid glass, `titleBarStyle: 'hiddenInset'`).
  - Implement `src/main/services/sidecar-service.ts` for Python lifecycle & healthchecks.
  - Implement `src/preload/index.ts` with secure `contextBridge`.
- [ ] **Phase 3: PyInstaller Sidecar Automation**
  - Configure `pyinstaller.spec` for `mac_icon_studio.py`.
  - Write `scripts/build-python-darwin.sh`.
  - Verify compiled binary runs headless with `--port <port>`.
- [ ] **Phase 4: Codesigning & Packaging**
  - Create `entitlements.mac.plist` and `entitlements.mac.inherit.plist`.
  - Write `scripts/sign-adhoc-darwin.sh`.
  - Test `npm run build:adhoc` to generate valid `.app` and `.dmg`.
- [ ] **Phase 5: Verification & Quality Gate**
  - Validate clean boot, instant UI render, full icon injection workflow, and zero orphaned Python processes on app quit.
