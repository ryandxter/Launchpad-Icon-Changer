# Phase 12: Electron-Builder DMG Packaging, Hardened Runtime Codesigning & Release Pipeline - Research

**Domain:** macOS Desktop Packaging, `electron-builder` 26.x, DMG Installer Distribution, Hardened Runtime Entitlements, Inside-Out Ad-Hoc Codesigning  
**Reference Architecture:** `/Users/chiio/VSCode/moonvert`  
**Target Codebase:** `/Users/chiio/VSCode/launchpad-ico`  
**Author:** GSD Phase Researcher  
**Date:** 2026-08-15  
**Status:** Completed & Grounded  

---

## 1. Executive Summary

Phase 12 delivers the **production packaging, Hardened Runtime codesigning, and DMG release pipeline** for Launchpad Icon Studio Milestone v3.0. In this final milestone phase, the compiled multi-target assets—including the Electron Main/Preload/Renderer bundles (`out/`), the standalone PyInstaller `--onedir` sidecar (`dist/python/darwin/mac_icon_studio`), and the universal precompiled Swift Mach-O helper (`dist/bin/launchpad_helper`)—are packaged into a **distributable, standalone macOS `.app` bundle, `.dmg` installer, and `.zip` archive**.

### Core Deliverables & Requirements Mapping
1. **`electron-builder.ts` Configuration (`PACK-01`):** Complete TypeScript configuration defining `appId: 'com.launchpad.iconstudio'`, `productName: 'Launchpad Icon Studio'`, category `public.app-category.developer-tools`, DMG window geometry (`540x380`), file associations (`.icns`, `.png`), and `extraResources` asset mapping.
2. **Hardened Runtime Entitlements (`PACK-01`):** Dedicated `build/entitlements.mac.plist` and `build/entitlements.mac.inherit.plist` enabling V8 JIT, unsigned executable memory for PyObjC/libffi, dynamic library validation bypass for embedded C-extensions, and user-selected file read/write access.
3. **Inside-Out Ad-Hoc Codesigning Pipeline (`PACK-02`):** Automated script `scripts/sign-adhoc-darwin.sh` stripping quarantine flags (`xattr -cr`) and recursively signing all nested Mach-O binaries, dynamic libraries, frameworks, helper apps, and the root `.app` container from innermost to outermost.
4. **Automated Release Pipeline (`PACK-03`):** Complete suite of npm scripts (`compile:app`, `compile:swift`, `build:sidecar`, `build:binaries`, `dist`, `dist:mac`, `dist:dir`, `build:adhoc`, `build:full`) orchestrating end-to-end builds from clean source to signed DMG installers.
5. **Automated Packaging Test Suite:** Vitest and Pytest test suites (`tests/unit/packaging-config.test.ts`, `tests/test_packaging.py`) validating configuration integrity, entitlements XML schema, binary path mappings, and bash script executable compliance.

```
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                           Phase 12 Release Pipeline Flow                                │
├─────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                         │
│  1. Binary Compilation:                                                                 │
│     • Swift Helper: core/swift/launchpad_helper.swift ───► dist/bin/launchpad_helper   │
│     • Python Sidecar: mac_icon_studio.py + core/ ─────► dist/python/darwin/mac_icon_... │
│                                                                                         │
│  2. Application Compilation:                                                            │
│     • electron-vite build ────────────────────────────► out/{main,preload,renderer}     │
│                                                                                         │
│  3. Asset Packaging (electron-builder):                                                 │
│     • Bundle out/ + package.json into app.asar                                          │
│     • Copy extraResources (dist/python/darwin, dist/bin) into Contents/Resources/       │
│     • Generate Launchpad Icon Studio.app & Launchpad Icon Studio.dmg                    │
│                                                                                         │
│  4. Inside-Out Ad-Hoc Signing (scripts/sign-adhoc-darwin.sh):                           │
│     • Step 1: Strip extended attributes & quarantine (xattr -cr)                        │
│     • Step 2: Sign nested binaries (launchpad_helper, mac_icon_studio, .so, .dylib)     │
│     • Step 3: Sign frameworks & helper apps (with entitlements.mac.inherit.plist)       │
│     • Step 4: Sign outer .app bundle (with entitlements.mac.plist)                      │
│     • Step 5: Strict verification (codesign --verify --deep --strict --verbose=2)       │
│                                                                                         │
└─────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. `electron-builder.ts` Configuration Architecture (`PACK-01`)

### Design & Pattern Grounding
Modeled directly on the proven architecture in `/Users/chiio/VSCode/moonvert/electron-builder.ts`, the configuration is authored in strict TypeScript (`Configuration` interface from `electron-builder`).

### Complete Target `electron-builder.ts`
```typescript
import type { Configuration } from 'electron-builder';
import { author as _author, displayName, name, version } from './package.json';

const currentYear = new Date().getFullYear();
const appId = 'com.launchpad.iconstudio';

const isAdHoc = process.env.CSC_IDENTITY_AUTO_DISCOVERY === 'false' || process.env.AD_HOC === 'true';
const shouldNotarize = process.env.NOTARIZE === 'true' && Boolean(process.env.APPLE_ID && process.env.APPLE_APP_SPECIFIC_PASSWORD);

const config: Configuration = {
  appId,
  productName: displayName || 'Launchpad Icon Studio',
  copyright: `Copyright © ${currentYear} Launchpad Icon Studio Contributors`,

  directories: {
    output: 'dist/release',
    buildResources: 'build'
  },

  compression: 'maximum',

  files: [
    'out/**/*',
    'package.json'
  ],

  asar: true,
  asarUnpack: [
    '**/*.node'
  ],

  mac: {
    artifactName: '${name}-v${version}-${os}-${arch}.${ext}',
    icon: 'build/icons/icon.icns',
    category: 'public.app-category.developer-tools',
    identity: isAdHoc ? null : undefined,
    hardenedRuntime: true,
    gatekeeperAssess: false,
    entitlements: 'build/entitlements.mac.plist',
    entitlementsInherit: 'build/entitlements.mac.inherit.plist',
    notarize: shouldNotarize,
    target: [
      { target: 'dmg', arch: ['arm64', 'x64'] },
      { target: 'zip', arch: ['arm64', 'x64'] },
      { target: 'dir', arch: ['arm64', 'x64'] }
    ],
    fileAssociations: [
      {
        ext: ['icns'],
        name: 'Apple Icon Image',
        role: 'Editor',
        icon: 'build/icons/icon.icns'
      },
      {
        ext: ['png'],
        name: 'Portable Network Graphics',
        role: 'Viewer',
        icon: 'build/icons/icon.icns'
      }
    ],
    extraResources: [
      {
        from: 'dist/python/darwin/mac_icon_studio',
        to: 'python/darwin/mac_icon_studio',
        filter: ['**/*']
      },
      {
        from: 'dist/bin',
        to: 'bin',
        filter: ['**/*']
      }
    ]
  },

  dmg: {
    title: '${productName} ${version} Installer',
    icon: 'build/icons/icon.icns',
    iconSize: 96,
    format: 'UDBZ',
    window: {
      width: 540,
      height: 380
    },
    contents: [
      {
        x: 140,
        y: 190,
        type: 'file'
      },
      {
        x: 400,
        y: 190,
        type: 'link',
        path: '/Applications'
      }
    ]
  }
};

export default config;
```

### Key Configuration Elements Explained
1. **`appId: 'com.launchpad.iconstudio'`:** Matches the standard reverse-DNS bundle identifier required for macOS preferences, notification registration, and single-instance locks.
2. **`extraResources` Mapping:**
   - Copies `dist/python/darwin/mac_icon_studio` to `Contents/Resources/python/darwin/mac_icon_studio`.
   - Copies `dist/bin/launchpad_helper` to `Contents/Resources/bin/launchpad_helper`.
   - Placed outside `app.asar` so the macOS kernel can execute them directly via POSIX `spawn()`.
3. **`asar: true` & `asarUnpack: ['**/*.node']`:** Protects application code while ensuring native Node C++ bindings (if added) remain on disk for `dlopen()`.
4. **DMG Layout (`540 x 380`):**
   - Application file positioned at `x: 140, y: 190`.
   - `/Applications` folder alias positioned at `x: 400, y: 190`.
   - Clear horizontal drag-and-drop affordance conforming to Apple DMG packaging standards.

---

## 3. Hardened Runtime Entitlements (`PACK-01`)

### Security Model & Kernel Enforcements
macOS Sequoia (macOS 15) and Sonoma (macOS 14) enforce strict Hardened Runtime policies. Applications running bundled runtimes (CPython, PyObjC, Chromium V8 engine) will crash with `SIGKILL` or fail dynamic library loading unless specific capability entitlements are declared.

### 1. Main Entitlements (`build/entitlements.mac.plist`)
```xml
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <!-- Required for Chromium V8 JavaScript JIT Compilation in Electron -->
    <key>com.apple.security.cs.allow-jit</key>
    <true/>

    <!-- Required for CPython & PyObjC libffi dynamic Cocoa method dispatch -->
    <key>com.apple.security.cs.allow-unsigned-executable-memory</key>
    <true/>

    <!-- Allows loading dynamically compiled C-extensions & PyInstaller shared libraries -->
    <key>com.apple.security.cs.disable-library-validation</key>
    <true/>

    <!-- Allows dynamic loader environment variables for bundled Python dynamic libraries -->
    <key>com.apple.security.cs.allow-dyld-environment-variables</key>
    <true/>

    <!-- Enables native macOS Open/Save dialog file access for ICNS & PNG assets -->
    <key>com.apple.security.files.user-selected.read-write</key>
    <true/>
</dict>
</plist>
```

### 2. Helper Inherited Entitlements (`build/entitlements.mac.inherit.plist`)
Helper processes (`Launchpad Icon Studio Helper`, GPU process, Renderer process) inherit a streamlined entitlement set:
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
</dict>
</plist>
```

### Technical Rationale for Each Entitlement
| Entitlement Key | Mandatory Role | Consequence if Omitted |
|---|---|---|
| `allow-jit` | Permits memory pages with `PROT_WRITE \| PROT_EXEC` for V8 JIT code generation. | Renderer / Main V8 crash on complex script execution. |
| `allow-unsigned-executable-memory` | Allows `libffi` dynamic function generation used by `PyObjC` Cocoa bridge. | Instant crash (`SIGBUS` / `EXC_BAD_ACCESS`) during Cocoa API calls. |
| `disable-library-validation` | Permits loading Mach-O binaries and `.so`/`.dylib` files that are ad-hoc signed or signed with different Team IDs. | Python sidecar fails to load `_ctypes.so`, `objc._objc.so`, or `sqlite3.so`. |
| `allow-dyld-environment-variables` | Enables PyInstaller frozen bootloader to set dynamic linker lookup paths. | `dyld: Library not loaded` runtime error in sidecar. |
| `user-selected.read-write` | Permits reading/writing files chosen by the user in `dialog.showOpenDialog` and `dialog.showSaveDialog`. | Silent write failures when exporting ICNS to user folders. |

---

## 4. Inside-Out Ad-Hoc Codesigning Pipeline (`PACK-02`)

### The Apple Silicon Codesigning Mandate
On Apple Silicon (ARM64), macOS kernel strictly requires **valid code signatures on all executable Mach-O code**. When packaging a complex hybrid application with nested binaries:
- If an outer `.app` is signed *before* its nested binaries or dylibs, the inner components remain invalid or break the outer signature.
- If extended attributes (such as `com.apple.quarantine` or `com.apple.FinderInfo`) are present on files inside the bundle, `codesign` verification fails with `resource envelope is obsolete`.

### The Inside-Out Signing Hierarchy
To guarantee 100% Gatekeeper and kernel compliance, signing must follow an **inside-out recursive sequence**:

```
┌────────────────────────────────────────────────────────────────────────┐
│                      INSIDE-OUT SIGNING ORDER                          │
├────────────────────────────────────────────────────────────────────────┤
│  Step 1: Strip extended attributes & quarantine flags (xattr -cr)      │
│  Step 2: Sign nested standalone Mach-O binaries                        │
│          • Contents/Resources/bin/launchpad_helper                     │
│          • Contents/Resources/python/darwin/mac_icon_studio/mac_icon_..│
│  Step 3: Sign all nested .dylib, .so, and .node libraries              │
│  Step 4: Sign Frameworks and Helper applications                       │
│          • Contents/Frameworks/*.framework                             │
│          • Contents/Frameworks/* Helper*.app (with inherit.plist)      │
│  Step 5: Sign root application container with entitlements.mac.plist   │
│  Step 6: Execute strict verification (codesign -vvv --deep --strict)   │
└────────────────────────────────────────────────────────────────────────┘
```

### Complete Implementation: `scripts/sign-adhoc-darwin.sh`
```bash
#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"

# Resolve target app bundle
APP_PATH="${1:-${ROOT_DIR}/dist/release/mac-arm64/Launchpad Icon Studio.app}"
if [ ! -d "$APP_PATH" ]; then
    APP_PATH="${ROOT_DIR}/dist/release/mac/Launchpad Icon Studio.app"
fi

ENTITLEMENTS="${ROOT_DIR}/build/entitlements.mac.plist"
ENTITLEMENTS_INHERIT="${ROOT_DIR}/build/entitlements.mac.inherit.plist"

if [ ! -d "$APP_PATH" ]; then
    echo "❌ Error: App bundle not found at '$APP_PATH'."
    echo "Please build the application first (e.g. npm run dist:dir)."
    exit 1
fi

echo "🔐 Starting Inside-Out Ad-Hoc Codesigning on: $APP_PATH"

# 1. Strip extended attributes and quarantine flags
echo "🧹 [1/5] Stripping extended attributes and quarantine flags..."
xattr -cr "$APP_PATH"

# 2. Sign nested bundled Mach-O binaries in Resources
echo "🔨 [2/5] Signing nested Mach-O executables in Resources..."
SWIFT_BIN="$APP_PATH/Contents/Resources/bin/launchpad_helper"
if [ -f "$SWIFT_BIN" ]; then
    chmod +x "$SWIFT_BIN"
    codesign --force --options runtime --sign - "$SWIFT_BIN"
    echo "  ✓ Signed Swift helper binary: $SWIFT_BIN"
fi

PYTHON_DIR="$APP_PATH/Contents/Resources/python/darwin/mac_icon_studio"
if [ -d "$PYTHON_DIR" ]; then
    find "$PYTHON_DIR" -type f \( -name "*.dylib" -o -name "*.so" \) -exec codesign --force --options runtime --sign - {} + 2>/dev/null || true
    PYTHON_EXE="$PYTHON_DIR/mac_icon_studio"
    if [ -f "$PYTHON_EXE" ]; then
        chmod +x "$PYTHON_EXE"
        codesign --force --options runtime --entitlements "$ENTITLEMENTS" --sign - "$PYTHON_EXE"
        echo "  ✓ Signed Python sidecar executable: $PYTHON_EXE"
    fi
fi

# 3. Sign dynamic libraries and node native modules in Frameworks
echo "📚 [3/5] Signing dynamic libraries, .so, and .node modules..."
find "$APP_PATH/Contents/Frameworks" -type f \( -name "*.dylib" -o -name "*.so" -o -name "*.node" \) -exec codesign --force --options runtime --sign - {} + 2>/dev/null || true

# 4. Sign helper frameworks and helper apps
echo "📦 [4/5] Signing embedded frameworks and helper apps..."
find "$APP_PATH/Contents/Frameworks" -maxdepth 1 -type d -name "*.framework" | while read -r framework; do
    codesign --force --options runtime --sign - "$framework"
done

find "$APP_PATH/Contents/Frameworks" -maxdepth 1 -type d -name "*.app" | while read -r helper_app; do
    codesign --force --options runtime --entitlements "$ENTITLEMENTS_INHERIT" --sign - "$helper_app"
    echo "  ✓ Signed helper app: $helper_app"
done

# 5. Sign root application bundle and verify
echo "🛡️ [5/5] Signing main application bundle..."
codesign --force --deep --options runtime --entitlements "$ENTITLEMENTS" --sign - "$APP_PATH"

echo "🔍 Verifying code signature..."
codesign --verify --deep --strict --verbose=2 "$APP_PATH"

echo "✅ Inside-out ad-hoc codesigning completed successfully!"
```

---

## 5. Sandbox & App Translocation Persistence

### App Translocation Defense
When users download an application archive (DMG or ZIP) and execute `Launchpad Icon Studio.app` directly from `~/Downloads` without moving it to `/Applications`, macOS Gatekeeper mounts the app inside a randomized, read-only temporary mount point:
```
/private/var/folders/xx/xxxx/T/AppTranslocation/d4f2a.../d/Launchpad Icon Studio.app
```

Under App Translocation:
- Any write attempt inside `process.resourcesPath`, `__dirname`, or `./` triggers POSIX error `EROFS` (`Read-only file system`).
- Python sidecars attempting to create temporary databases or icon caches in the application directory crash immediately.

### Persistence Routing Strategy
To guarantee zero `EROFS` errors regardless of launch location:
1. **Electron Main & Preload:** Direct all persistent configuration and window states to `app.getPath('userData')` (`~/Library/Application Support/Launchpad Icon Studio/`).
2. **Python Cocoa Sidecar:** All icon caching, database vacuuming, and download staging are directed to `~/.mac_icon_cache` or the user data folder passed via `--cache-dir` / `--user-data-dir`.
3. **Preflight Validation:** `BinaryService.resolveSidecarExecutable()` reads purely from `process.resourcesPath` (read-only safe) and passes dynamic write locations as CLI arguments.

---

## 6. Release Pipeline & NPM Scripts Specification (`PACK-03`)

### Dependency Additions in `package.json`
To support TypeScript packaging with `electron-builder`:
```json
{
  "devDependencies": {
    "electron-builder": "^26.0.12"
  }
}
```

### Complete NPM Scripts Workflow
```json
{
  "scripts": {
    "start": "electron-vite preview",
    "predev": "run-s clean:dev",
    "dev": "cross-env NODE_ENV=development electron-vite dev --watch",
    "compile:app": "electron-vite build",
    "compile:swift": "bash scripts/compile_swift.sh",
    "build:sidecar": "python3 scripts/build_sidecar.py",
    "build:binaries": "run-s compile:swift build:sidecar",
    "prebuild": "run-s clean:dev compile:app",
    "dist": "electron-builder --publish never",
    "dist:mac": "cross-env CSC_IDENTITY_AUTO_DISCOVERY=false AD_HOC=true electron-builder --mac dmg zip --publish never",
    "dist:dir": "cross-env CSC_IDENTITY_AUTO_DISCOVERY=false AD_HOC=true electron-builder --mac dir --publish never",
    "sign:adhoc": "bash scripts/sign-adhoc-darwin.sh",
    "build:adhoc": "run-s build:binaries prebuild dist:dir sign:adhoc",
    "build:full": "run-s build:binaries prebuild dist:mac",
    "clean:dev": "rimraf ./node_modules/.dev out dist/release",
    "typecheck": "tsc --noEmit",
    "test": "vitest run",
    "test:watch": "vitest"
  }
}
```

### Pipeline Execution Matrix
| Command | Workflow Steps | Output Artifact |
|---|---|---|
| `npm run build:binaries` | 1. `compile:swift`<br>2. `build:sidecar` | `dist/bin/launchpad_helper`, `dist/python/darwin/mac_icon_studio/` |
| `npm run compile:app` | `electron-vite build` | `out/main/`, `out/preload/`, `out/renderer/` |
| `npm run dist:dir` | Unpacked `.app` packaging via `electron-builder` | `dist/release/mac-arm64/Launchpad Icon Studio.app` |
| `npm run sign:adhoc` | Inside-out signing & verification script | Signed `.app` bundle with valid Mach-O signatures |
| `npm run build:adhoc` | Full binary build + app compile + unpacked dir + ad-hoc sign | Ready-to-test `.app` bundle |
| `npm run dist:mac` / `build:full` | Full binary build + app compile + DMG & ZIP packaging | `dist/release/Launchpad Icon Studio-v3.0.0-mac-arm64.dmg`, `.zip` |

---

## 7. Automated Verification Test Suite

### 1. Vitest Packaging Configuration Suite (`tests/unit/packaging-config.test.ts`)
Validates:
- `electron-builder.ts` default export: `appId`, `productName`, `mac.category`, `mac.hardenedRuntime`, `mac.extraResources`, `dmg.window`, `dmg.contents`.
- `build/entitlements.mac.plist`: XML syntax and required boolean keys (`allow-jit`, `allow-unsigned-executable-memory`, `disable-library-validation`, `files.user-selected.read-write`).
- `build/entitlements.mac.inherit.plist`: Inherited entitlements structure.
- `scripts/sign-adhoc-darwin.sh`: File existence, executable bit permissions, and `bash -n` syntax check.

```typescript
import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync, accessSync, constants } from 'node:fs';
import { resolve } from 'node:path';
import { execSync } from 'node:child_process';
import config from '../../electron-builder';

describe('Phase 12: Packaging Configuration & Entitlements', () => {
  const rootDir = resolve(__dirname, '../..');

  it('should have valid electron-builder configuration options', () => {
    expect(config.appId).toBe('com.launchpad.iconstudio');
    expect(config.productName).toBe('Launchpad Icon Studio');
    expect(config.mac?.category).toBe('public.app-category.developer-tools');
    expect(config.mac?.hardenedRuntime).toBe(true);
    expect(config.mac?.gatekeeperAssess).toBe(false);
    expect(config.mac?.entitlements).toBe('build/entitlements.mac.plist');
    expect(config.mac?.entitlementsInherit).toBe('build/entitlements.mac.inherit.plist');
    expect(config.asar).toBe(true);
  });

  it('should map sidecar and binary extraResources correctly', () => {
    const extraResources = config.mac?.extraResources as any[];
    expect(extraResources).toBeDefined();
    expect(extraResources.length).toBeGreaterThanOrEqual(2);

    const pythonResource = extraResources.find(r => r.to === 'python/darwin/mac_icon_studio');
    expect(pythonResource).toBeDefined();
    expect(pythonResource.from).toBe('dist/python/darwin/mac_icon_studio');

    const binResource = extraResources.find(r => r.to === 'bin');
    expect(binResource).toBeDefined();
    expect(binResource.from).toBe('dist/bin');
  });

  it('should configure DMG installer window size and contents layout', () => {
    expect(config.dmg).toBeDefined();
    expect(config.dmg?.window?.width).toBe(540);
    expect(config.dmg?.window?.height).toBe(380);
    expect(config.dmg?.contents).toEqual([
      { x: 140, y: 190, type: 'file' },
      { x: 400, y: 190, type: 'link', path: '/Applications' }
    ]);
  });

  it('should validate Hardened Runtime entitlements plist files', () => {
    const mainPlistPath = resolve(rootDir, 'build/entitlements.mac.plist');
    expect(existsSync(mainPlistPath)).toBe(true);
    const mainPlistContent = readFileSync(mainPlistPath, 'utf-8');

    expect(mainPlistContent).toContain('com.apple.security.cs.allow-jit');
    expect(mainPlistContent).toContain('com.apple.security.cs.allow-unsigned-executable-memory');
    expect(mainPlistContent).toContain('com.apple.security.cs.disable-library-validation');
    expect(mainPlistContent).toContain('com.apple.security.files.user-selected.read-write');

    const inheritPlistPath = resolve(rootDir, 'build/entitlements.mac.inherit.plist');
    expect(existsSync(inheritPlistPath)).toBe(true);
    const inheritPlistContent = readFileSync(inheritPlistPath, 'utf-8');
    expect(inheritPlistContent).toContain('com.apple.security.cs.allow-jit');
  });

  it('should verify ad-hoc codesigning script integrity and executable permissions', () => {
    const scriptPath = resolve(rootDir, 'scripts/sign-adhoc-darwin.sh');
    expect(existsSync(scriptPath)).toBe(true);
    expect(() => accessSync(scriptPath, constants.X_OK)).not.toThrow();

    // Verify bash syntax check
    expect(() => execSync(`bash -n "${scriptPath}"`)).not.toThrow();
  });
});
```

---

## 8. Plan & Execution Wave Breakdown

### Plan 12-01: Build Resources, Hardened Runtime Entitlements & Electron-Builder Configuration (`PACK-01`)
- Install `electron-builder` (`^26.0.12`) in `package.json`.
- Create `build/` directory and stage `build/icons/icon.icns` (copied from `app.icns`).
- Create `build/entitlements.mac.plist` and `build/entitlements.mac.inherit.plist`.
- Create `electron-builder.ts` with complete Mac, DMG, and `extraResources` definitions.
- Add packaging TypeScript configuration references if needed.

### Plan 12-02: Inside-Out Ad-Hoc Codesigning & Release Pipeline Scripts (`PACK-02`, `PACK-03`)
- Create `scripts/sign-adhoc-darwin.sh` with inside-out recursive signing logic and `chmod +x`.
- Update `package.json` with standard release pipeline scripts (`compile:app`, `compile:swift`, `build:sidecar`, `build:binaries`, `dist`, `dist:mac`, `dist:dir`, `build:adhoc`, `build:full`, `sign:adhoc`).
- Verify binary preflight resolver compatibility (`src/main/services/binary-service.ts`).

### Plan 12-03: Automated Packaging Test Suite & Distribution Verification (`PACK-01`, `PACK-02`, `PACK-03`)
- Create `tests/unit/packaging-config.test.ts` verifying all configuration parameters, entitlements plists, and signing scripts.
- Run complete test suite (`npm test`) ensuring 100% pass rate.
- Run build dry-run (`npm run compile:app` and config validation).
- Verify packaging artifacts and document completion in `12-VERIFICATION.md`.

---
*End of Phase 12 Research. Proceed to context specification.*
