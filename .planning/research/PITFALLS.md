# Pitfalls Research: Python Cocoa Backend & Electron Desktop App Architecture

**Domain:** macOS Desktop Utility Architecture (Electron 39+, Python 3.11+ Cocoa Sidecar, PyInstaller, AppKit/NSWorkspace, Gatekeeper, Ad-Hoc Signing)  
**Milestone:** v3.0 — Standalone Electron Desktop App & Native macOS Architecture  
**Researched:** 2026-08-15  
**Confidence:** HIGH (Grounded in macOS Sequoia API constraints, PyObjC Cocoa runtime, PyInstaller frozen mechanics, and verified Electron sidecar patterns from `moonvert`)

---

## Executive Summary

Wrapping a Python Cocoa/AppKit backend (`mac_icon_studio.py` + `core/`) inside an Electron desktop application on macOS presents unique cross-runtime architectural challenges. Unlike standard pure-Node or pure-Python applications, a hybrid **Electron-Vite + Python Sidecar** architecture spans two separate runtime environments (Chromium/Node.js and CPython/Mach-O) interacting with native macOS system APIs (`NSWorkspace`, Launchpad SQLite databases, icon services cache, and Swift helpers).

This document details the **6 critical pitfall domains**, failure modes, root causes, concrete code-level prevention strategies, and roadmap phase alignments required to ensure zero orphaned processes, leak-proof security, instantaneous startup, and flawless macOS Gatekeeper compliance.

---

## Critical Pitfalls Matrix

| Pitfall ID | Risk Domain | Severity | Primary Failure Mode | Mitigation Strategy | Phase |
|---|---|---|---|---|---|
| **PIT-01** | Process Supervision | **CRITICAL** | Orphaned Python processes lock listening ports on Electron crash or `SIGKILL`. | Dual-layer supervision: `stdin` EOF watcher + parent PID polling in Python; tree-kill in Node. | Phase 2 |
| **PIT-02** | Network & Security | **CRITICAL** | Port collision on `8999` and cross-origin hijacking via local browser tabs. | Dynamic ephemeral port assignment (`--port 0`) + cryptographic bearer token (`X-Studio-Token`). | Phase 2 |
| **PIT-03** | macOS Security & Code Signing | **HIGH** | Gatekeeper termination (`SIGKILL 137`), App Translocation, or missing JIT entitlements. | Ad-hoc signing pipeline with Hardened Runtime entitlements (`allow-jit`, `disable-library-validation`). | Phase 5 |
| **PIT-04** | Cocoa / AppKit Threading | **HIGH** | Main thread blocking in child process, `rumps` menubar conflicts, and runtime `swift` CLI prompts. | Headless sidecar mode (disable `rumps`), precompiled Swift Mach-O binary, and SQLite busy timeouts. | Phase 3 |
| **PIT-05** | Packaging & Asset Resolution | **HIGH** | `_MEIPASS` path errors, ASAR execution failure, and slow cold starts from `--onefile`. | PyInstaller `--onedir` in `extraResources` + `process.resourcesPath` dynamic resolver. | Phase 4 |
| **PIT-06** | File Permissions & TCC | **MEDIUM** | Write failures on `/Applications/*.app` and Launchpad DB lock during Dock refresh. | Pre-flight write check, graceful permission dialogs, atomic SQLite transactions, and Dock restart sequencing. | Phase 3 |

---

## Detailed Pitfall Analyses

### 1. Zombie / Orphaned Python Processes (Process Supervision)

#### What Goes Wrong
When Electron is closed normally, standard lifecycle hooks (`app.on('before-quit')`, `window.on('close')`) allow Node.js to terminate child processes. However, if Electron:
1. Crashes abruptly due to a native module error, OOM, or Chromium `SIGSEGV` / `SIGABRT`.
2. Is force-quit by the user via Activity Monitor, Force Quit dialog, or Terminal (`kill -9 <electron_pid>`).
3. Is suspended or killed during macOS OS shutdown / restart.

In these scenarios, Node.js lifecycle hooks **never execute**. The spawned Python child process is adopted by macOS `launchd` (PID 1) and continues running invisibly in the background. The orphaned Python process retains exclusive binding on the HTTP port and maintains file locks on cache directories. When the user relaunches Electron, the new instance fails with `EADDRINUSE` or binds to an alternate port while the stale daemon consumes CPU/RAM indefinitely.

#### Why It Happens
On POSIX operating systems (including macOS), child processes are not automatically reaped when their parent terminates abnormally unless explicit kernel or IPC communication mechanisms monitor the lifecycle. Spawning Python via `child_process.spawn()` without parent-death detection guarantees process leakage on abnormal termination.

#### Concrete Prevention Strategies

```
┌────────────────────────────────────────────────────────┐
│                   Electron Main Process                │
│                                                        │
│   • Spawns Python with stdio: ['pipe', 'pipe', 'pipe'] │
│   • Passes parent PID via CLI arg: --parent-pid <PID>   │
│   • On quit: sends SIGTERM -> 2s timeout -> SIGKILL    │
└───────────────────────────┬────────────────────────────┘
                            │ (stdin pipe / OS PID)
                            ▼
┌────────────────────────────────────────────────────────┐
│              Python Sidecar Daemon (mac_icon_studio)   │
│                                                        │
│   1. Watchdog Thread 1: Read sys.stdin.read(1)         │
│      -> Electron crash closes stdin -> EOF -> Exit(0)  │
│                                                        │
│   2. Watchdog Thread 2: Poll os.kill(parent_pid, 0)    │
│      -> If parent PID == 1 or throws -> Exit(0)        │
└────────────────────────────────────────────────────────┘
```

1. **Python `stdin` EOF Watchdog (Fastest Detection):**
   When Electron spawns Python with piped standard input (`stdio: ['pipe', 'pipe', 'pipe']`), the OS pipe remains open as long as the Electron process lives. If Electron dies for any reason (even `kill -9`), the kernel immediately closes the write end of the pipe, causing `sys.stdin.read(1)` to return empty string (EOF).
   ```python
   def start_stdin_death_monitor():
       def _monitor():
           try:
               while True:
                   chunk = sys.stdin.read(1)
                   if not chunk:  # EOF reached -> Parent died
                       break
           except Exception:
               pass
           finally:
               os._exit(0)
       
       thread = threading.Thread(target=_monitor, daemon=True)
       thread.start()
   ```

2. **Parent PID Polling Watchdog (Secondary Defense):**
   Pass Electron's PID via `--parent-pid <pid>` and poll every 1,000ms. If `os.getppid() == 1` (re-parented to `launchd`) or `os.kill(parent_pid, 0)` raises `ProcessLookupError` / `PermissionError`, terminate immediately.
   ```python
   def start_parent_pid_monitor(parent_pid: int):
       def _monitor():
           while True:
               time.sleep(1.0)
               if os.getppid() == 1:
                   os._exit(0)
               try:
                   os.kill(parent_pid, 0)
               except OSError:
                   os._exit(0)
       
       thread = threading.Thread(target=_monitor, daemon=True)
       thread.start()
   ```

3. **Node.js Process Tree Kill & Pre-flight Cleanup:**
   - In Electron main process, track the child process PID.
   - On startup, check if any stale daemon is occupying the port or running under the app's bundle identifier, and purge before starting a new instance.
   - On clean exit, issue HTTP `POST /api/shutdown`, wait 1,500ms, then call `treeKill(child.pid, 'SIGTERM')` with a fallback to `SIGKILL`.

**Phase to Address:** Phase 2 (Python Sidecar Process Supervisor & Secure IPC Bridge).

---

### 2. Port Collisions & CORS / Local Origin Security

#### What Goes Wrong
1. **Port Collisions:** Hardcoding `PORT = 8999` in `core/config.py` causes startup failures if another developer utility, local web server, or previous instance is running on port 8999.
2. **Localhost CSRF / Origin Hijacking:** If the Python HTTP server binds to `127.0.0.1:8999` without authentication, any malicious script executing inside a standard web browser (Safari/Chrome) visited by the user can make background `POST` requests to `http://127.0.0.1:8999/api/inject` or `/api/clean-ghost-icons`, triggering unauthorized system modifications, cache flushing, or Launchpad database tampering.

#### Why It Happens
`127.0.0.1` binds locally to all loopback consumers on the Mac. Standard browser CORS protections only prevent reading cross-origin responses unless preflighted; "simple" `POST` requests or `GET` endpoints with query parameters can still trigger side-effects on unauthenticated local servers (DNS Rebinding & Cross-Site Port Scanning).

#### Concrete Prevention Strategies

1. **Dynamic Ephemeral Port Discovery:**
   - Instead of static port `8999`, Electron requests port `0` (or finds an available port using `net.createServer()`).
   - Python binds with `server_address = ('127.0.0.1', 0)` and extracts the OS-assigned port:
     ```python
     server = HTTPServer(('127.0.0.1', 0), StudioHandler)
     assigned_port = server.server_address[1]
     # Print structured handshake JSON to stdout for Electron main process
     print(json.dumps({"event": "ready", "port": assigned_port, "token": auth_token}), flush=True)
     ```
   - Electron reads `stdout`, parses the JSON handshake, and routes all renderer requests to `http://127.0.0.1:${assigned_port}`.

2. **Cryptographic Bearer Token Validation:**
   - Electron generates a random 256-bit hexadecimal string via `crypto.randomBytes(32).toString('hex')`.
   - Electron passes `--auth-token <token>` to Python at spawn.
   - Python `StudioHandler` checks incoming requests:
     ```python
     auth_header = self.headers.get("X-Studio-Token")
     if not auth_header or not secrets.compare_digest(auth_header, expected_token):
         self.send_response(403)
         self.end_headers()
         self.wfile.write(b'{"error": "Unauthorized local access"}')
         return
     ```
   - The token is only known to Electron's Main and Preload contexts; external browsers cannot guess it.

3. **Strict Host Header Verification:**
   - Reject any incoming request whose `Host` header is not strictly `127.0.0.1:<port>` or `localhost:<port>` to eliminate DNS rebinding attacks.

4. **Electron webPreferences Isolation:**
   - Configure `BrowserWindow` with:
     ```typescript
     webPreferences: {
       preload: path.join(__dirname, '../preload/index.mjs'),
       contextIsolation: true,
       nodeIntegration: false,
       sandbox: true,
       webSecurity: true
     }
     ```
   - Intercept navigation and window creation (`setWindowOpenHandler`) to prevent renderer from opening untrusted external URLs in the app shell.

**Phase to Address:** Phase 2 (Python Sidecar Process Supervisor & Secure IPC Bridge).

---

### 3. macOS Gatekeeper, Permissions, App Translocation & Ad-Hoc Signing

#### What Goes Wrong
1. **Apple Silicon Crash (`SIGKILL 137`):** On macOS Apple Silicon (arm64), binaries without a valid code signature or with corrupted internal dylibs are killed immediately on launch by the macOS kernel with `SIGKILL (code 137)`.
2. **App Translocation (Quarantine Isolation):** When a user downloads a `.zip` or `.dmg` from GitHub or the web, macOS applies the `com.apple.quarantine` extended attribute. If run from `~/Downloads`, Gatekeeper executes the `.app` from a read-only randomized mount point (`/private/var/folders/.../AppTranslocation/.../`). Any attempt by Python or Electron to write to `process.resourcesPath` or local directories fails with `EROFS` / `Read-only file system`.
3. **Hardened Runtime Entitlements Conflicts:** If Hardened Runtime is enabled without specific JIT and memory flags, CPython and PyObjC dynamic libraries will crash when allocating executable memory.

#### Why It Happens
macOS Sequoia and Sonoma strictly enforce System Integrity Protection (SIP), Gatekeeper, and Hardened Runtime restrictions. Bundled binary engines (Python Mach-O, PyObjC dylibs, Swift helper) must satisfy runtime signing invariants.

#### Concrete Prevention Strategies

1. **Inside-Out Ad-Hoc Code Signing Protocol:**
   Code signing must sign nested binaries before signing the outer `.app` container bundle.
   ```bash
   # 1. Strip quarantine and extended attributes
   xattr -cr "$APP_PATH"

   # 2. Sign nested Python standalone binaries and Swift helpers
   if [ -f "$APP_PATH/Contents/Resources/python/mac_icon_studio" ]; then
       codesign --force --options runtime --entitlements "$ENTITLEMENTS" --sign - "$APP_PATH/Contents/Resources/python/mac_icon_studio"
   fi
   if [ -f "$APP_PATH/Contents/Resources/bin/launchpad_helper" ]; then
       codesign --force --options runtime --sign - "$APP_PATH/Contents/Resources/bin/launchpad_helper"
   fi

   # 3. Sign all embedded frameworks and native dylibs
   find "$APP_PATH/Contents/Frameworks" -type f \( -name "*.dylib" -o -name "*.so" -o -name "*.node" \) -exec codesign --force --options runtime --sign - {} + 2>/dev/null || true

   # 4. Sign main application bundle with hardened runtime entitlements
   codesign --force --deep --options runtime --entitlements "$ENTITLEMENTS" --sign - "$APP_PATH"

   # 5. Strict verification
   codesign --verify --deep --strict --verbose=2 "$APP_PATH"
   ```

2. **Required Entitlements Configuration (`entitlements.mac.plist`):**
   ```xml
   <?xml version="1.0" encoding="UTF-8"?>
   <!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
   <plist version="1.0">
   <dict>
       <key>com.apple.security.cs.allow-jit</key>
       <true/>
       <key>com.apple.security.cs.allow-unsigned-executable-memory</key>
       <true/>
       <key>com.apple.security.cs.disable-library-validation</key>
       <true/>
       <key>com.apple.security.cs.allow-dyld-environment-variables</key>
       <true/>
   </dict>
   </plist>
   ```

3. **Storage Relocation Strategy (Defeating App Translocation):**
   - Direct all dynamic writes, icon caches, and logs to `app.getPath('userData')` (e.g. `~/Library/Application Support/Launchpad Icon Studio/`) or `~/.mac_icon_cache`.
   - Never write to `process.resourcesPath`, `__dirname`, or the application bundle root.

**Phase to Address:** Phase 5 (Electron-Builder Packaging, Hardened Runtime & Distribution).

---

### 4. Cocoa / AppKit Threading Issues & Python Child Process Execution

#### What Goes Wrong
1. **AppKit Main Thread Violation:** Cocoa UI components (`NSApplication`, `NSMenu`, `rumps` menubar status item) must be initialized and pumped strictly on the OS main thread (thread 0). In a hybrid app, Electron's Main Process already owns macOS thread 0 and manages the native window, dock icon, and menubar. If the spawned Python sidecar also attempts to run `rumps.App.run()` or `NSApplication.sharedApplication().run()`, the processes collide, create duplicate dock icons, or throw `NSInternalInconsistencyException`.
2. **Swift Helper Runtime Compilation Failure:** Currently, `core/bridge.py` writes Swift code to `/tmp/launchpad_icon_helper.swift` and invokes `swift /tmp/...` using `subprocess.run(["swift", ...])`. On end-user Macs that do not have Xcode or Xcode Command Line Tools installed, running the `swift` interpreter command fails with error `command not found: swift` or triggers a disruptive macOS popup prompting the user to install developer tools.
3. **Launchpad SQLite Database Locks:** `core/mac_utils.py` directly queries and modifies `com.apple.dock.launchpad/db/db`. If macOS Dock is simultaneously updating or reading the database, SQLite raises `sqlite3.OperationalError: database is locked`.

#### Why It Happens
`mac_icon_studio.py` was originally structured for standalone CLI / menubar usage where Python owned the menubar. In an Electron desktop app, Electron is the parent GUI host. Additionally, interpreted Swift scripting relies on the developer toolchain, which is not present on standard consumer Macs.

#### Concrete Prevention Strategies

1. **Headless Python Sidecar Mode (`--headless`):**
   Add a `--headless` / `--sidecar` CLI flag to `mac_icon_studio.py`. When launched by Electron:
   - Completely bypass `core.menu_bar.run_menu_bar_app()`.
   - Do not initialize `rumps` or `PyObjCTools.AppHelper.runEventLoop()`.
   - Run only the lightweight `HTTPServer` on a background worker thread or main thread with clean signal handlers.
   - Electron Main Process provides the native macOS Menubar Tray (`new Tray(...)`) and Dock menu using native Electron APIs.

2. **Precompiled Swift Mach-O Binary (`launchpad_helper`):**
   - Replace on-the-fly Swift script execution with a pre-compiled native Mach-O binary compiled during build time:
     ```bash
     swiftc -O -target arm64-apple-macos12.0 -o dist/bin/darwin-arm64/launchpad_helper core/swift/launchpad_icon_helper.swift
     swiftc -O -target x86_64-apple-macos12.0 -o dist/bin/darwin-x64/launchpad_helper core/swift/launchpad_icon_helper.swift
     lipo -create -output dist/bin/launchpad_helper dist/bin/darwin-arm64/launchpad_helper dist/bin/darwin-x64/launchpad_helper
     ```
   - `core/bridge.py` executes the compiled binary directly (`dist/bin/launchpad_helper get_icon ...`), eliminating the runtime `swift` CLI dependency.

3. **SQLite Busy Handler & WAL Awareness:**
   - Configure SQLite connections in `core/mac_utils.py` with explicit timeout and pragmas:
     ```python
     conn = sqlite3.connect(db_path, timeout=10.0)
     conn.execute("PRAGMA busy_timeout = 10000;")
     conn.execute("PRAGMA journal_mode = WAL;")
     ```
   - Perform Launchpad repairs in atomic transactions (`BEGIN IMMEDIATE`) and issue `killall Dock` after closing database connections to trigger Dock's clean cache rebuild.

**Phase to Address:** Phase 3 (Native Swift Mach-O Helper & Headless Cocoa Engine).

---

### 5. Packaging Gotchas: PyInstaller Bundling & Electron-Builder Resource Paths

#### What Goes Wrong
1. **`_MEIPASS` vs `__dirname` Resolution Failures:** PyInstaller extracts its runtime files into a temporary directory (`sys._MEIPASS` under `/tmp/_MEIxxxxxx`), whereas Electron's main process runs from an ASAR package (`app.asar`) or `process.resourcesPath`. Code referencing `os.path.dirname(__file__)` or relative paths fails in frozen production mode.
2. **ASAR Archive Binary Execution Failure:** Node.js cannot directly `spawn()` executable binaries that are packaged inside `app.asar` because the macOS kernel cannot execute binaries directly from within a virtual archive format.
3. **Slow Cold Starts with PyInstaller `--onefile`:** Compiling `mac_icon_studio` with `--onefile` compresses the Python interpreter, standard library, and PyObjC dylibs into a single binary. On every application launch, PyInstaller decompresses ~60MB of libraries to `/tmp/`, causing a 2 to 4 second startup delay and leaving temporary directories if killed.
4. **Missing PyObjC / SSL Hidden Imports:** Dynamic C extensions (`_ctypes`, `objc._objc`, `AppKit`, `certifi`) are often missed by PyInstaller's static dependency analysis, leading to runtime `ImportError` or `ssl.SSLCertVerificationError` when contacting the macOSIcons API.

#### Why It Happens
PyInstaller's `--onefile` extraction mechanics and Electron's ASAR virtual filesystem require explicit path abstraction layers and build configuration rules.

#### Concrete Prevention Strategies

1. **PyInstaller `--onedir` Directory Compilation:**
   - Use PyInstaller `--onedir` (matching `moonvert/pyinstaller.spec` architecture) instead of `--onefile`.
   - Produces an unpacked executable directory (`dist/python/darwin/mac_icon_studio`) that starts in < 80ms with zero extraction overhead.

2. **Electron-Builder `extraResources` & ASAR Unpack:**
   - Configure `electron-builder.ts` to place the Python binary in `extraResources` outside `app.asar`:
     ```typescript
     extraResources: [
       {
         from: 'dist/python/darwin',
         to: 'python',
         filter: ['**/*']
       },
       {
         from: 'dist/bin',
         to: 'bin',
         filter: ['**/*']
       }
     ]
     ```

3. **Dual-Mode Binary Path Resolver:**
   Implement a path resolution helper in Electron Main (`src/main/services/binary-service.ts`):
   ```typescript
   import { app } from 'electron';
   import path from 'node:path';

   export function getPythonBinaryPath(): { execPath: string; isBundled: boolean } {
     if (app.isPackaged) {
       return {
         execPath: path.join(process.resourcesPath, 'python', 'mac_icon_studio'),
         isBundled: true
       };
     }
     // In development: use local virtualenv python
     return {
       execPath: path.join(app.getAppPath(), '.venv', 'bin', 'python'),
       isBundled: false
     };
   }
   ```

4. **PyInstaller Explicit `hiddenimports` & SSL Certifi Hook:**
   Configure `launchpad_ico.spec` with full hidden imports:
   ```python
   hiddenimports = [
       'core',
       'core.bridge',
       'core.mac_utils',
       'core.agy_engine',
       'core.api_client',
       'core.config',
       'AppKit',
       'Foundation',
       'objc',
       'sqlite3',
       'certifi',
       'dotenv',
       'secrets',
   ]
   # Include certifi CA bundle in datas to ensure SSL verification succeeds
   import certifi
   datas = [
       (certifi.where(), 'certifi')
   ]
   ```

**Phase to Address:** Phase 4 (Standalone PyInstaller Compilation & Bundle Pipeline).

---

### 6. File Permissions, TCC & System Protection Guardrails

#### What Goes Wrong
1. **System Protected Paths (SIP):** Users attempting to customize icons for Apple built-in apps (e.g. `/System/Applications/Safari.app`, `/System/Applications/Notes.app`) will fail because macOS System Integrity Protection (SIP) locks the system volume as cryptographically sealed snapshot (`APFS Sealed System Volume`). Modifying these icons results in `Operation not permitted` (errno 1) and can crash the backend if unhandled.
2. **Permission Escalation Lockups:** Non-system third-party applications in `/Applications` owned by `root:admin` (e.g. installed via installer packages) require write permission. Attempting `chmod u+w` on an unowned app fails silently or triggers permission errors.

#### Concrete Prevention Strategies

1. **Pre-flight System Protection Checks:**
   - `core/mac_utils.py` already includes `SYSTEM_PROTECTED_PREFIXES` check.
   - Electron UI must visually disable or flag system apps with a clear badge: *"System Protected (macOS SIP)* and inform the user why system apps cannot be directly customized.

2. **Graceful Permission Error Handling:**
   - If an application bundle is not writable, `core/mac_utils.py` attempts safe `os.access(path, os.W_OK)`.
   - If write access is denied, return a structured JSON error response (`{"error": "PERMISSION_DENIED", "path": app_path}`) rather than raising an uncaught exception, allowing the Electron UI to show an actionable toast explaining how to grant permissions.

**Phase to Address:** Phase 3 (Native Swift Mach-O Helper & Headless Cocoa Engine).

---

## Roadmap Phase Alignment & Prevention Schedule

```
┌────────────────────────────────────────────────────────────────────────────┐
│                    Milestone v3.0 Prevention Schedule                      │
├────────────────────────────────────────────────────────────────────────────┤
│ Phase 1: Electron-Vite Desktop Scaffold & Native Glass Architecture       │
│   • Eliminate ASAR path conflicts & webPreferences security misconfig       │
│   • Prevent GPU compositor layer explosion in Electron webContents          │
├────────────────────────────────────────────────────────────────────────────┤
│ Phase 2: Python Sidecar Process Supervisor & Secure IPC Bridge             │
│   • Implement Dual-Watchdog (stdin EOF + PID polling) -> Zero Zombies      │
│   • Implement Dynamic Port (port 0) + Cryptographic Bearer Auth Token       │
├────────────────────────────────────────────────────────────────────────────┤
│ Phase 3: Native Swift Mach-O Helper & Headless Cocoa Engine                │
│   • Precompile universal Mach-O binary (eliminate runtime swift CLI)        │
│   • Run Python in headless daemon mode (eliminate rumps/AppKit conflicts)  │
│   • SQLite WAL mode & busy handler (eliminate database lockups)             │
├────────────────────────────────────────────────────────────────────────────┤
│ Phase 4: Standalone PyInstaller Compilation & Bundle Pipeline              │
│   • PyInstaller --onedir build (sub-100ms startup, zero /tmp extraction)   │
│   • Bundled certifi SSL certificates & PyObjC hidden imports                │
├────────────────────────────────────────────────────────────────────────────┤
│ Phase 5: Electron-Builder Packaging, Hardened Runtime & Distribution       │
│   • Inside-out ad-hoc signing with Hardened Runtime entitlements            │
│   • ExtraResources bundling & DMG/ZIP packaging (Gatekeeper compliant)      │
└────────────────────────────────────────────────────────────────────────────┘
```

---

## Validation & Health Checklist

Before certifying the v3.0 Electron desktop migration:

- [ ] **Zombie Test:** Launch the app, trigger `killall -9 "Launchpad Icon Studio"`, and verify with `pgrep -fl mac_icon_studio` that the Python backend terminates within 1.5 seconds.
- [ ] **Port Collision Test:** Start a dummy HTTP server on port `8999`, launch the Electron app, and verify that the dynamic port discovery negotiates a free port seamlessly.
- [ ] **CORS / Security Test:** Attempt to send a `fetch('http://127.0.0.1:<port>/api/apps')` request from Safari/Chrome without the `X-Studio-Token` header and verify that HTTP 403 Forbidden is returned.
- [ ] **Gatekeeper Test:** Build the DMG installer, move `Launchpad Icon Studio.app` to `/Applications`, and run `codesign --verify --deep --strict --verbose=2` to ensure zero signature invalidations.
- [ ] **Xcode CLT Independence Test:** Test the standalone application on a clean macOS environment without Xcode Command Line Tools installed to verify that icon injection functions without triggering developer prompts.
- [ ] **App Translocation Test:** Launch the app directly from `~/Downloads` without moving to `/Applications`, and verify that cache writes and icon exports operate normally via `~/Library/Application Support/` or `~/.mac_icon_cache`.
