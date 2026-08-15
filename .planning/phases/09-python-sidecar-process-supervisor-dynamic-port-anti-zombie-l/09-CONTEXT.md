# Phase 9: Python Sidecar Process Supervisor, Dynamic Port & Anti-Zombie Lifecycle - Context

**Gathered:** 2026-08-15  
**Status:** Ready for planning  

<domain>
## Phase Boundary

Phase 9 establishes the process supervision and lifecycle subsystem connecting Electron's Node.js Main Process and the Python Cocoa backend (`mac_icon_studio.py` + `core/`):
1. **Dynamic Ephemeral Port Negotiation (`DAEM-01`):** Dynamic port allocation via Node.js `net.createServer({ port: 0 })`, passing assigned port to Python backend via `--port`, eliminating port collisions on static port `8999`.
2. **Readiness Probe Polling (`DAEM-01`):** Startup healthcheck polling loop targeting `http://127.0.0.1:<PORT>/api/health` with `X-Studio-Token` until HTTP 200 is confirmed before window presentation.
3. **Cryptographic Bearer Authentication (`DAEM-02`):** 256-bit entropy token (`crypto.randomBytes(32).toString('hex')`) generated on startup, passed to Python via `--auth-token`, and verified constant-time via `secrets.compare_digest` in `StudioHandler` for all `/api/*` endpoints.
4. **Dual-Watchdog Anti-Zombie Supervision in Python (`DAEM-03`):** Subsystem in `core/watchdog.py` running dual watchdog threads:
   - Thread 1: `sys.stdin.read(1)` EOF monitor thread (instant <10ms termination when parent process dies or closes pipe).
   - Thread 2: Parent PID heartbeat poller thread (`os.getppid() == 1` and `os.kill(parent_pid, 0)` checking every 1.0s).
5. **Multi-Tier Graceful Shutdown Coordinator (`DAEM-04`):** Electron lifecycle coordinator (`SidecarService.stop()`) executing 3-tier shutdown on `before-quit`, `SIGINT`, and `SIGTERM`:
   - Tier 1: HTTP `POST /api/shutdown` with `X-Studio-Token`.
   - Tier 2: Wait 400ms; if active, send POSIX `SIGTERM`.
   - Tier 3: Enforce 1500ms fail-safe timeout with `SIGKILL`.

</domain>

<decisions>
## Implementation Decisions

### 1. Dynamic Port Discovery & Binding
- **D-01:** Node Ephemeral Port Probing: `src/main/services/port-service.ts` uses `net.createServer().listen(0, '127.0.0.1')` to query an unallocated port from the OS kernel dynamic range (`49152`–`65535`), closes the test probe, and passes the allocated port to Python via `--port <PORT>`.
- **D-02:** Python Port Binding & Handshake: `mac_icon_studio.py` accepts `--port <int>`, binds `HTTPServer(('127.0.0.1', args.port), StudioHandler)`, and prints structured JSON handshake to stdout: `{"event": "ready", "port": port, "pid": pid, "auth_enabled": true}`.

### 2. Bearer Authentication & DNS Rebinding Protection
- **D-03:** 256-bit Cryptographic Bearer Token: Electron Main generates `crypto.randomBytes(32).toString('hex')` on each application boot.
- **D-04:** Token Passing Protocol: Passed via CLI argument `--auth-token <TOKEN>` and environment variable `STUDIO_AUTH_TOKEN`.
- **D-05:** Constant-Time Verification: `StudioHandler` in `mac_icon_studio.py` validates `X-Studio-Token` (or `Authorization: Bearer <TOKEN>`) on all `/api/*` endpoints using `secrets.compare_digest` to prevent side-channel timing attacks. Missing or invalid tokens return `HTTP 403 Forbidden`.
- **D-06:** DNS Rebinding Defense: `StudioHandler` validates `Host` header, strictly rejecting requests where `Host` is not `127.0.0.1:<port>` or `localhost:<port>`.

### 3. Anti-Zombie Supervision (`core/watchdog.py`)
- **D-07:** Stdin EOF Monitor (Primary, <10ms): Electron spawns Python with `stdio: ['pipe', 'pipe', 'pipe']`. In Python, a daemon thread loops on `sys.stdin.read(1)`. When Electron crashes, hangs, or is killed (`kill -9`), the kernel immediately closes the write end of the pipe, causing `sys.stdin.read(1)` to return `""` (EOF) and triggering immediate `os._exit(0)`.
- **D-08:** Parent PID Poller (Secondary, <1000ms): A secondary daemon thread sleeps 1.0s and tests `os.getppid() == 1` (adopted by macOS `launchd`) and `os.kill(parent_pid, 0)` (POSIX existence probe). If the parent process is dead, it calls `os._exit(0)`.

### 4. Sidecar Supervisor & Graceful Shutdown (`src/main/services/sidecar-service.ts`)
- **D-09:** Singleton Sidecar Supervisor: Manages process spawning, stdio piping, readiness probing, status tracking (`idle` | `starting` | `running` | `stopping` | `stopped` | `error`), and lifecycle shutdown.
- **D-10:** Dedicated Lightweight Healthcheck: Add `GET /api/health` in `mac_icon_studio.py` returning `{"status": "ok", "version": "3.0.0", "pid": pid}` so readiness probing does not trigger expensive system app scans.
- **D-11:** 3-Tier Shutdown Coordinator:
  - Step 1: `POST /api/shutdown` with auth token.
  - Step 2: `SIGTERM` after 400ms if process has not exited.
  - Step 3: `SIGKILL` after 1500ms fail-safe timeout.
- **D-12:** Lifecycle Hook Registration: Wired into `app.on('before-quit')`, `process.on('SIGINT')`, and `process.on('SIGTERM')` in `src/main/index.ts`.

### the agent's Discretion
- Python binary resolution automatically falls back from `.venv/bin/python` to `python3` in dev mode and to `process.resourcesPath/python/mac_icon_studio` in packaged mode.
- Stderr output from Python is captured and logged with `[Sidecar stderr]` prefix in Electron Main console for fast debugging.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Project Architecture & Reference Implementation
- `mac_icon_studio.py` — Existing REST API server and Cocoa bridge.
- `core/config.py` — Server configuration and path resolvers.
- `/Users/chiio/VSCode/moonvert/src/main/services/binary-preflight-service.ts` — Production binary resolution and probing patterns.
- `/Users/chiio/VSCode/moonvert/src/main/converters/bridges/process-based/python-bridge.ts` — Child process spawning and error parsing.

### Research & Planning
- `.planning/phases/09-python-sidecar-process-supervisor-dynamic-port-anti-zombie-l/09-RESEARCH.md` — Complete Phase 9 technical research dossier.
- `.planning/research/PITFALLS.md` — Section 1 (Zombie / Orphaned Python Processes) and Section 2 (Port Collisions & Bearer Security).
- `.planning/research/SUMMARY.md` — Milestone v3.0 architecture synthesis.
- `.planning/ROADMAP.md` — Phase 9 scope and deliverables.
- `.planning/REQUIREMENTS.md` — Requirements `DAEM-01`, `DAEM-02`, `DAEM-03`, `DAEM-04`.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/main/index.ts`: Electron entry point where `sidecarService` will be initialized and shutdown hooks registered.
- `src/shared/index.ts`: Shared constants and types (`APP_NAME`, `DEFAULT_PORT`, `ApiResponse`).
- `core/config.py`: Configuration module where fallback `PORT` is defined.
- `core/bridge.py` and `core/mac_utils.py`: Native Cocoa operations invoked by `mac_icon_studio.py`.

### New Modules to Create
- `core/watchdog.py`: Dual-watchdog anti-zombie threads for Python backend.
- `src/main/services/port-service.ts`: Dynamic ephemeral port finder (`getAvailablePort`).
- `src/main/services/sidecar-service.ts`: Python process supervisor, readiness probe, and graceful shutdown coordinator.

### Integration Points
- `src/main/index.ts`: Spawns sidecar before creating main window, awaits HTTP 200 readiness, registers `before-quit` handler.
- `mac_icon_studio.py`: Adds `--port`, `--auth-token`, `--parent-pid`, `--headless` CLI flags, `X-Studio-Token` middleware, and `/api/health` endpoint.

</code_context>

<specifics>
## Specific Ideas & Edge Cases

- **Headless Mode Flag (`--headless`):** In Electron desktop app, Python must never initialize `rumps` menubar status item or AppKit run loop. Electron Main owns the UI.
- **Port Reuse Safety:** Even if port 0 probe releases the port milliseconds before spawn, macOS kernel dynamic range ensures virtually zero collision risk; structured stdout JSON confirms exact bound port.
- **Fast Zombie Reap Guarantee:** When Electron process is killed via `kill -9`, stdin pipe closes instantly, and Python exits in **< 10ms**.
- **Timing Attack Resistance:** Using `secrets.compare_digest` ensures token validation is resistant to side-channel analysis.

</specifics>

<deferred>
## Deferred Ideas

- Sidecar crash automatic restart with exponential backoff (future resilience phase if needed).
- Native Electron Tray menubar companion mode (future milestone).

</deferred>

---

*Phase: 09-Python Sidecar Process Supervisor, Dynamic Port & Anti-Zombie Lifecycle*  
*Context gathered: 2026-08-15*  
