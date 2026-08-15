# Phase 11: Standalone PyInstaller Sidecar & Precompiled Swift Mach-O Helper - Context

**Gathered:** 2026-08-15  
**Status:** Ready for planning  

<domain>
## Phase Boundary

Phase 11 delivers the complete standalone native Mach-O binary packaging and precompiled Swift helper infrastructure for Launchpad Icon Studio:
1. **Precompiled Universal Swift Mach-O Helper (`SIDE-01`):** Dedicated Swift source (`core/swift/launchpad_helper.swift`) compiled via `swiftc -O -target arm64-apple-macos12.0` and `x86_64-apple-macos12.0` with `lipo -create` to produce `dist/bin/launchpad_helper` (and mirrored in `bin/launchpad_helper`), eliminating runtime `swift` CLI interpreter dependencies.
2. **PyInstaller Standalone Sidecar Packaging (`SIDE-02`):** Spec configuration (`launchpad_ico.spec`) and build pipeline (`scripts/build_sidecar.py` / `scripts/build-python-darwin.sh`) compiling `mac_icon_studio.py` into an unpacked `--onedir` Mach-O distribution in `dist/python/darwin/mac_icon_studio` with `upx=False`, `strip=True`, complete Cocoa/PyObjC `hiddenimports`, and bundled CA certificates (`certifi`).
3. **Hardened Resource Path Resolution (`core/config.py`):** Path resolution and containment verification supporting frozen PyInstaller mode (`sys._MEIPASS`), Electron-Vite compiled builds (`out/renderer`), and local development mode.
4. **Sidecar Binary Preflight Service (`SIDE-03`):** Service module `src/main/services/binary-service.ts` integrated with `src/main/services/sidecar-service.ts` resolving executable paths dynamically across packaged production (`process.resourcesPath/python/darwin/mac_icon_studio`) and local dev environments (`.venv/bin/python` / `python3`).
5. **NPM Build Integration:** Scripts in `package.json` (`compile:swift`, `build:sidecar`, `build:binaries`) providing seamless automation for developer and release workflows.

</domain>

<decisions>
## Implementation Decisions

### 1. Swift Cocoa Helper Native Compilation (`SIDE-01`)
- **D-01:** Dedicated Source File: Create `core/swift/launchpad_helper.swift` containing the complete AppKit/Foundation icon extraction and injection logic.
- **D-02:** Universal Binary Compilation: Compile for both `arm64` and `x86_64` macOS 12.0+ targets using `swiftc -O` and merge using `lipo -create` to `dist/bin/launchpad_helper` and `bin/launchpad_helper`.
- **D-03:** Transparent Dynamic Fallback in `core/bridge.py`: Prioritize the precompiled Mach-O binary (`get_swift_helper_binary_path()`), falling back gracefully to runtime `ensure_swift_helper()` if the binary has not been compiled yet during development.

### 2. PyInstaller Standalone Sidecar Architecture (`SIDE-02`)
- **D-04:** `--onedir` Directory Architecture: Compile Python as an unpacked directory (`dist/python/darwin/mac_icon_studio`) rather than `--onefile` to guarantee sub-80ms startup times, eliminate `/tmp` decompression overhead, and ensure clean inside-out code signing in Phase 12.
- **D-05:** Gatekeeper & Code Signing Safety (`upx=False`): Explicitly disable UPX compression in `launchpad_ico.spec` (`upx=False`) to prevent Mach-O segment header corruption and kernel `SIGKILL 137` panics on Apple Silicon.
- **D-06:** Complete Dynamic Imports & SSL Trust Store:
  - `hiddenimports`: Include `core.*`, `AppKit`, `Foundation`, `objc`, `PyObjCTools`, `sqlite3`, `secrets`, `ssl`, `json`, `threading`, `http.server`, `certifi`, and `dotenv`.
  - `datas`: Bundle official CA certificates via `(certifi.where(), 'certifi')` to prevent SSL verification failures in frozen mode.

### 3. Resource Path Containment (`core/config.py`)
- **D-07:** Frozen Path Resolution: `get_resource_path()` checks `getattr(sys, "frozen", False)` and `sys._MEIPASS` (or `os.path.dirname(sys.executable)`), enforcing strict containment validation (`os.path.commonpath`) to prevent path traversal.
- **D-08:** Dynamic Web Asset Directory: `get_web_directory()` dynamically checks frozen `_MEIPASS/web`, Electron-Vite `out/renderer`, `web/dist`, and fallback dev paths.

### 4. Binary Preflight & Lifecycle Supervisor (`SIDE-03`)
- **D-09:** Dedicated `BinaryService`: Create `src/main/services/binary-service.ts` to encapsulate all executable and helper path resolution logic for Electron Main.
- **D-10:** Seamless Dev / Prod Switching:
  - Packaged mode (`app.isPackaged`): Spawn `join(process.resourcesPath, 'python', 'darwin', 'mac_icon_studio', 'mac_icon_studio')` or `join(process.resourcesPath, 'python', 'darwin', 'mac_icon_studio')`.
  - Dev mode (`!app.isPackaged`): Prefer `.venv/bin/python` or `python3` running `mac_icon_studio.py`.

### the agent's Discretion
- Provide cross-platform Python build script `scripts/build_sidecar.py` alongside bash scripts `scripts/compile_swift.sh` and `scripts/build-python-darwin.sh`.
- Ensure all build scripts set POSIX executable permissions (`chmod +x`) on compiled binaries.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Reference Implementations & Production Patterns
- `/Users/chiio/VSCode/moonvert/scripts/build-python-darwin.sh` — PyInstaller macOS packaging script.
- `/Users/chiio/VSCode/moonvert/scripts/build-all-binaries.sh` — Multi-binary build coordinator.
- `/Users/chiio/VSCode/moonvert/pyinstaller.spec` — Spec file structure with `hiddenimports` and `collect_all`.
- `/Users/chiio/VSCode/moonvert/package.json` — Binary compilation npm scripts.

### Target Files to Create / Modify
- `core/swift/launchpad_helper.swift` — Native Swift Cocoa AppKit helper source.
- `scripts/compile_swift.sh` — Shell script for universal Swift helper compilation.
- `scripts/build_sidecar.py` — Python cross-platform sidecar build coordinator.
- `scripts/build-python-darwin.sh` — Shell script pipeline for sidecar compilation.
- `launchpad_ico.spec` — Updated PyInstaller `--onedir` spec configuration.
- `core/config.py` — Hardened resource path resolution and SSL context loader.
- `core/bridge.py` — Precompiled Swift binary discovery with automatic dev fallback.
- `src/main/services/binary-service.ts` — Electron Main binary preflight and resolution service.
- `src/main/services/sidecar-service.ts` — Integrate `BinaryService` for sidecar spawning.
- `package.json` — Add `compile:swift`, `build:sidecar`, and `build:binaries` scripts.
- `tests/test_packaging.py` & `tests/test_bridge.py` — Pytest verification suites.

### Research & Requirements
- `.planning/phases/11-standalone-pyinstaller-sidecar-precompiled-swift-mach-o-help/11-RESEARCH.md` — Phase 11 complete research dossier.
- `.planning/ROADMAP.md` — Phase 11 milestones and criteria.
- `.planning/REQUIREMENTS.md` — Requirements `SIDE-01`, `SIDE-02`, `SIDE-03`.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `core/config.py`: Contains existing `get_resource_path()`, `get_web_directory()`, and `get_secure_ssl_context()`.
- `core/bridge.py`: Contains existing `SWIFT_HELPER_CODE` and subprocess runner `run_command()`.
- `core/watchdog.py`: Anti-zombie dual watchdog (`stdin` pipe monitor + parent PID poller).
- `mac_icon_studio.py`: Headless sidecar entry point with `--port`, `--auth-token`, and `--parent-pid` args.

### Integration Points
- `src/main/services/sidecar-service.ts`: Calls `BinaryService.getSidecarExecutable()` during `start()`.
- `scripts/build_sidecar.py`: Chained before `electron-builder` packaging in Phase 12.

</code_context>

<specifics>
## Specific Ideas & Edge Cases

- **Execution Bit Safeguard:** The build script must run `chmod +x` on both `dist/bin/launchpad_helper` and `dist/python/darwin/mac_icon_studio` to prevent `EACCES` permission errors when Electron attempts to spawn child processes.
- **Xcode CLT Independence:** On clean macOS systems without Xcode Command Line Tools, executing `dist/bin/launchpad_helper` directly succeeds immediately because it links standard dynamic macOS frameworks (`AppKit.framework`, `Foundation.framework`, `libSystem.B.dylib`).
- **Path Traversal Protection:** `core/config.py` enforces `os.path.commonpath([norm_base, target_path]) == norm_base` on every resource resolution call.

</specifics>
