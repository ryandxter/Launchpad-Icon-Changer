# Phase 12: Electron-Builder DMG Packaging, Hardened Runtime Codesigning & Release Pipeline - Context

**Gathered:** 2026-08-15  
**Status:** Ready for planning  

<domain>
## Phase Boundary

Phase 12 delivers the complete production distribution packaging, Hardened Runtime codesigning, and release automation pipeline for Launchpad Icon Studio:
1. **`electron-builder.ts` Packaging Configuration (`PACK-01`):** Complete TypeScript configuration defining `appId: 'com.launchpad.iconstudio'`, `productName: 'Launchpad Icon Studio'`, category `public.app-category.developer-tools`, DMG window geometry (`540x380`), file associations (`.icns`, `.png`), and `extraResources` asset mapping.
2. **Hardened Runtime Entitlements (`PACK-01`):** Dedicated `build/entitlements.mac.plist` and `build/entitlements.mac.inherit.plist` enabling V8 JIT, unsigned executable memory for PyObjC/libffi, dynamic library validation bypass for embedded C-extensions, and user-selected file read/write access.
3. **Inside-Out Ad-Hoc Codesigning Pipeline (`PACK-02`):** Automated script `scripts/sign-adhoc-darwin.sh` stripping quarantine flags (`xattr -cr`) and recursively signing all nested Mach-O binaries (`launchpad_helper`, `mac_icon_studio`), dynamic libraries, frameworks, helper apps, and the root `.app` container from innermost to outermost.
4. **Automated Release Pipeline (`PACK-03`):** Complete suite of npm scripts (`compile:app`, `compile:swift`, `build:sidecar`, `build:binaries`, `dist`, `dist:mac`, `dist:dir`, `build:adhoc`, `build:full`) orchestrating end-to-end builds from clean source to signed DMG installers.
5. **Automated Packaging Test Suite:** Vitest and Pytest test suites (`tests/unit/packaging-config.test.ts`, `tests/test_packaging.py`) validating configuration integrity, entitlements XML schema, binary path mappings, and bash script executable compliance.

</domain>

<decisions>
## Implementation Decisions

### 1. `electron-builder.ts` Configuration (`PACK-01`)
- **D-01:** Strict TypeScript Configuration: Author `electron-builder.ts` implementing `Configuration` from `electron-builder`.
- **D-02:** App Identification & Metadata:
  - `appId`: `'com.launchpad.iconstudio'`
  - `productName`: `'Launchpad Icon Studio'`
  - `category`: `'public.app-category.developer-tools'`
  - `directories.output`: `'dist/release'`
  - `directories.buildResources`: `'build'`
- **D-03:** `extraResources` Asset Mapping:
  - Map `dist/python/darwin/mac_icon_studio` to `python/darwin/mac_icon_studio` with `filter: ['**/*']`.
  - Map `dist/bin` to `bin` with `filter: ['**/*']`.
  - Ensure binaries are placed outside `app.asar` so POSIX `spawn()` can execute them directly.
- **D-04:** DMG Installer Layout:
  - Window size: `540 x 380`.
  - Icon size: `96`.
  - Format: `'UDBZ'` (bzip2 compressed read-only DMG).
  - Coordinates: App bundle at `{ x: 140, y: 190 }`, `/Applications` symlink at `{ x: 400, y: 190 }`.

### 2. Hardened Runtime Entitlements (`PACK-01`)
- **D-05:** Main Entitlements (`build/entitlements.mac.plist`):
  - `com.apple.security.cs.allow-jit: true` (V8 JIT compilation).
  - `com.apple.security.cs.allow-unsigned-executable-memory: true` (PyObjC / libffi dynamic dispatch).
  - `com.apple.security.cs.disable-library-validation: true` (Ad-hoc compiled Python C-extensions).
  - `com.apple.security.cs.allow-dyld-environment-variables: true` (PyInstaller frozen dynamic loader).
  - `com.apple.security.files.user-selected.read-write: true` (Native open/save file dialog access).
- **D-06:** Helper Inherited Entitlements (`build/entitlements.mac.inherit.plist`):
  - Streamlined entitlements for Electron helper processes (`allow-jit`, `allow-unsigned-executable-memory`, `allow-dyld-environment-variables`).

### 3. Inside-Out Ad-Hoc Codesigning (`PACK-02`)
- **D-07:** Recursive Inside-Out Signing (`scripts/sign-adhoc-darwin.sh`):
  - Step 1: Strip extended attributes (`xattr -cr "$APP_PATH"`).
  - Step 2: Sign nested standalone Mach-O binaries (`launchpad_helper`, `mac_icon_studio`, embedded `.so`/`.dylib`).
  - Step 3: Sign Frameworks and Helper applications with `entitlements.mac.inherit.plist`.
  - Step 4: Sign root application container with `entitlements.mac.plist`.
  - Step 5: Execute strict verification (`codesign --verify --deep --strict --verbose=2 "$APP_PATH"`).

### 4. Release Pipeline Scripts (`PACK-03`)
- **D-08:** `package.json` Dependencies & Scripts:
  - Add `electron-builder: "^26.0.12"` to `devDependencies`.
  - Add scripts: `dist`, `dist:mac`, `dist:dir`, `sign:adhoc`, `build:adhoc`, `build:full`.
- **D-09:** Sandbox & App Translocation Defense:
  - Enforce persistent storage routing in `userData` (`~/Library/Application Support/Launchpad Icon Studio/`) and `~/.mac_icon_cache`, eliminating `EROFS` read-only errors when run from `~/Downloads`.

### 5. Automated Verification Strategy
- **D-10:** Automated Configuration Tests (`tests/unit/packaging-config.test.ts`):
  - Validate `electron-builder.ts` export structure and properties.
  - Validate `build/entitlements.mac.plist` XML schema and boolean keys.
  - Validate `scripts/sign-adhoc-darwin.sh` executable bit permissions and `bash -n` syntax check.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Reference Implementations & Production Patterns
- `/Users/chiio/VSCode/moonvert/electron-builder.ts` — Production TypeScript `electron-builder` configuration.
- `/Users/chiio/VSCode/moonvert/scripts/sign-adhoc-darwin.sh` — Inside-out recursive ad-hoc signing script.
- `/Users/chiio/VSCode/moonvert/package.json` — Desktop build and packaging npm scripts.

### Target Files to Create / Modify
- `electron-builder.ts` — Desktop packaging configuration.
- `build/entitlements.mac.plist` — Main Hardened Runtime entitlements plist.
- `build/entitlements.mac.inherit.plist` — Helper inherited entitlements plist.
- `build/icons/icon.icns` — Staged macOS application icon bundle.
- `scripts/sign-adhoc-darwin.sh` — Inside-out recursive ad-hoc codesigning script.
- `package.json` — Add `electron-builder` dependency and packaging npm scripts.
- `tests/unit/packaging-config.test.ts` — Packaging configuration and entitlements test suite.
- `tests/test_packaging.py` — Python resource path containment and frozen resolution test suite.

### Research & Requirements
- `.planning/phases/12-electron-builder-dmg-packaging-hardened-runtime-codesigning/12-RESEARCH.md` — Complete Phase 12 research dossier.
- `.planning/ROADMAP.md` — Milestone v3.0 Phase 12 objectives and success criteria.
- `.planning/REQUIREMENTS.md` — Requirements `PACK-01`, `PACK-02`, `PACK-03`.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `app.icns`: High-resolution multi-DPI macOS application icon ready to copy to `build/icons/icon.icns`.
- `src/main/services/binary-service.ts`: Resolves `process.resourcesPath/python/darwin/mac_icon_studio` and `process.resourcesPath/bin/launchpad_helper`.
- `scripts/compile_swift.sh`: Compiles `dist/bin/launchpad_helper`.
- `scripts/build_sidecar.py`: Compiles `dist/python/darwin/mac_icon_studio`.
- `core/config.py`: Hardened resource path resolver with path containment verification.

### Integration Points
- `electron-builder.ts` links `dist/python/darwin/mac_icon_studio` and `dist/bin` via `extraResources`.
- `scripts/sign-adhoc-darwin.sh` integrates with `build/entitlements.mac.plist` and `build/entitlements.mac.inherit.plist`.
- `package.json` `build:adhoc` and `build:full` chain all binary builds, app compilation, packaging, and codesigning.

</code_context>

<specifics>
## Specific Ideas & Edge Cases

- **Quarantine Attribute Stripping:** macOS Gatekeeper flags downloaded bundles with `com.apple.quarantine`. `scripts/sign-adhoc-darwin.sh` must execute `xattr -cr "$APP_PATH"` before any `codesign` calls.
- **Apple Silicon Kernel Mandate (`SIGKILL 137`):** Unsigned Mach-O binaries will cause immediate kernel crash. All nested `.dylib`, `.so`, and helper binaries must be signed with `--options runtime`.
- **Zero Xcode CLT Dependency:** Precompiled Mach-O binary assets (`dist/bin/launchpad_helper` and `dist/python/darwin/mac_icon_studio`) run without developer tools on clean macOS installations.
- **App Translocation Defense:** Persistent writes are directed strictly to `app.getPath('userData')` rather than the application directory.
</specifics>
