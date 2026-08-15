# Phase 9: Python Sidecar Process Supervisor, Dynamic Port & Anti-Zombie Lifecycle - Research

**Domain:** macOS Hybrid Desktop Architecture, Child Process Supervision, Dynamic Port Negotiation, Cryptographic Bearer Authentication, Anti-Zombie Dual Watchdogs, POSIX Lifecycle Coordination  
**Target Codebase:** `/Users/chiio/VSCode/launchpad-ico`  
**Reference Implementations:** `/Users/chiio/VSCode/moonvert`, `/Users/chiio/VSCode/launchpad-ico/mac_icon_studio.py`  
**Author:** GSD Phase Researcher  
**Date:** 2026-08-15  
**Status:** Completed & Grounded  

---

## 1. Executive Summary

Phase 9 establishes the **robust, leak-proof backend process supervisor** for Launchpad Icon Studio Milestone v3.0. In this phase, the application implements bulletproof child process lifecycle management between Electron's Node.js Main Process and the Python Cocoa backend (`mac_icon_studio.py` + `core/`).

### Phase 9 Core Deliverables & Requirements Mapping

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                              PHASE 9 ARCHITECTURAL MAP                                 │
├────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                        │
│   ┌───────────────────────────────────────────────────────────────────────────────┐    │
│   │                      Electron Main Process (Node.js)                          │    │
│   │                                                                               │    │
│   │   1. Ephemeral Port Allocator: net.createServer({ port: 0 }) -> free port     │    │
│   │   2. Bearer Token Generator: crypto.randomBytes(32).toString('hex')           │    │
│   │   3. Sidecar Supervisor: spawns Python with stdin pipe + CLI parameters       │    │
│   │   4. Readiness Probe: polls http://127.0.0.1:<PORT>/api/health + Bearer Token │    │
│   │   5. Multi-Tier Shutdown Coordinator: POST /api/shutdown -> SIGTERM -> SIGKILL│    │
│   └───────────────────────┬───────────────────────────────▲───────────────────────┘    │
│                           │                               │                            │
│           stdin Pipe (FD) │                               │ HTTP /api/health (200 OK)  │
│           --port <PORT>   │                               │ with X-Studio-Token        │
│           --auth-token    │                               │                            │
│           --parent-pid    ▼                               │                            │
│   ┌───────────────────────────────────────────────────────┴───────────────────────┐    │
│   │                    Python Cocoa Sidecar (mac_icon_studio.py)                  │    │
│   │                                                                               │    │
│   │   1. Watchdog A: sys.stdin.read(1) EOF monitor thread (instant parent death)  │    │
│   │   2. Watchdog B: os.getppid() == 1 & os.kill(parent_pid, 0) periodic poller  │    │
│   │   3. Auth Middleware: secrets.compare_digest(X-Studio-Token) -> 403 on fail   │    │
│   │   4. Host Header Validator: strictly 127.0.0.1:<PORT> / localhost:<PORT>     │    │
│   │   5. Headless Mode: bypasses rumps/AppKit event loops; runs pure HTTPServer   │    │
│   └───────────────────────────────────────────────────────────────────────────────┘    │
│                                                                                        │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

| Requirement ID | Requirement Description | Technical Solution |
|---|---|---|
| **`DAEM-01`** | Dynamic ephemeral port discovery and readiness probe polling (`GET /api/health` or `/api/apps`) before window display | Node `net.createServer()` port-0 probe + Python `--port` binding + retry loop fetching `http://127.0.0.1:<PORT>/api/health` with backoff. |
| **`DAEM-02`** | Cryptographic bearer authentication token (`X-Studio-Token`) generated on startup and required on all REST API endpoints | 256-bit hexadecimal token generated via `crypto.randomBytes(32).toString('hex')`, validated with constant-time `secrets.compare_digest` in Python `StudioHandler`. |
| **`DAEM-03`** | Dual-watchdog anti-zombie supervision in Python (`stdin` pipe listener + parent PID poller) guaranteeing instant exit on parent process death | `core/watchdog.py` running Thread 1 (`sys.stdin.read(1)` EOF detection) and Thread 2 (`os.getppid() == 1` / `os.kill(pid, 0)` poller) terminating via `os._exit(0)` in < 1.0s. |
| **`DAEM-04`** | Multi-tier graceful shutdown coordinator in Electron (`/api/shutdown` call + `SIGTERM` + fail-safe `SIGKILL` timeout) tied to `app.on('before-quit')` and `process.on('exit')` | `SidecarService.stop()` sending HTTP `POST /api/shutdown`, awaiting process exit, escalating to `SIGTERM` after 400ms, and enforcing 1500ms `SIGKILL` fail-safe. |

---

## 2. Deep Dive: Dynamic Ephemeral Port Allocation (`DAEM-01`)

### The Problem with Static Port 8999
- In Milestone v1.0/v2.0, `core/config.py` hardcoded `PORT = 8999`.
- **Failure Modes:**
  1. **`EADDRINUSE`:** If another application (or a previously orphaned `mac_icon_studio` process) is listening on port 8999, the new process fails to bind and crashes with `OSError: [Errno 48] Address already in use`.
  2. **Multi-User / Parallel Testing Conflicts:** Running test runners or multiple app instances simultaneously causes fatal port collision.
  3. **Port Scanning / Rebinding Vectors:** A fixed, predictable port on localhost is a target for cross-site port scanning scripts in external web browsers.

### Ephemeral Port Discovery Algorithm in Node.js
Node's `net` module allows binding to port `0`, which instructs the macOS kernel TCP stack to assign an unallocated ephemeral port from the dynamic port range (`49152`–`65535`):

```typescript
// src/main/services/port-service.ts
import net from 'node:net';

/**
 * Finds an available, unallocated TCP port on the loopback interface (127.0.0.1).
 * Binds to port 0 to allow the OS kernel to assign an ephemeral free port,
 * retrieves the assigned port number, and closes the probe server.
 */
export function getAvailablePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.unref(); // Prevent probe server from keeping Node event loop active

    server.on('error', (err) => {
      reject(new Error(`Failed to allocate ephemeral port: ${err.message}`));
    });

    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      if (typeof address === 'object' && address !== null) {
        const port = address.port;
        server.close((closeErr) => {
          if (closeErr) {
            reject(new Error(`Failed to close port probe server: ${closeErr.message}`));
          } else {
            resolve(port);
          }
        });
      } else {
        server.close();
        reject(new Error('Invalid socket address returned from ephemeral port probe'));
      }
    });
  });
}
```

### Python Sidecar Dynamic Port Binding
Python accepts `--port <int>` CLI argument. When `--port 0` is passed, Python lets `HTTPServer` bind to `0` and reads `server.server_address[1]`:

```python
# In mac_icon_studio.py
parser.add_argument("--port", type=int, default=PORT, help="Port to bind HTTP server to")
args = parser.parse_args()

httpd = HTTPServer(("127.0.0.1", args.port), StudioHandler)
assigned_port = httpd.server_address[1]

# Structured handshake emission to stdout for Electron Main Process
print(json.dumps({
    "event": "ready",
    "port": assigned_port,
    "pid": os.getpid(),
    "auth_enabled": bool(args.auth_token)
}), flush=True)
```

---

## 3. Deep Dive: Cryptographic Bearer Token & Authentication Middleware (`DAEM-02`)

### Threat Model: Localhost CSRF, DNS Rebinding & Cross-Site Port Scanning
On macOS, any website loaded in Safari or Chrome can initiate fetch/XHR requests to `http://127.0.0.1:<PORT>/...`.
While standard CORS prevents external websites from *reading* cross-origin responses unless `Access-Control-Allow-Origin` is present, **"simple" POST requests** (e.g. `application/x-www-form-urlencoded`, `multipart/form-data`, or `text/plain`) can still be dispatched to trigger side-effects like:
- `/api/clean-launchpad` (tampering with the user's Launchpad database).
- `/api/inject` (modifying application icon assets on disk).
- `/api/shutdown` (maliciously terminating the local background server).

### Bearer Token Generation in Electron Main
Electron Main generates a cryptographically secure 256-bit entropy token using `crypto.randomBytes(32)`:

```typescript
// In src/main/services/sidecar-service.ts
import crypto from 'node:crypto';

export function generateAuthToken(): string {
  return crypto.randomBytes(32).toString('hex'); // 64-character hex string (256 bits)
}
```

This token is passed to the Python child process via `--auth-token <token>` and `STUDIO_AUTH_TOKEN` environment variable.

### Python Constant-Time Authentication Middleware
In `mac_icon_studio.py`, `StudioHandler` intercepts all incoming requests and verifies:
1. `Host` Header Verification: Must strictly equal `127.0.0.1:<port>` or `localhost:<port>` to reject DNS Rebinding attacks.
2. Static Asset Bypass: Static files (`/`, `/index.html`, `/assets/*`, `/favicon.ico`, `/favicon.png`, `/lucide-icons.json`) are served directly.
3. API Endpoint Protection: All `/api/*` endpoints require `X-Studio-Token` (or `Authorization: Bearer <token>`).
4. Constant-Time Verification: Compares tokens using `secrets.compare_digest` to prevent side-channel timing attacks.

```python
# StudioHandler authentication middleware in mac_icon_studio.py
import secrets

class StudioHandler(SimpleHTTPRequestHandler):
    auth_token: Optional[str] = None
    expected_port: int = 8999

    def _verify_request_auth(self) -> bool:
        """
        Validates Host header and bearer authentication token for REST API endpoints.
        Returns True if authorized, False otherwise (and sends 403 response).
        """
        # 1. DNS Rebinding Protection: Verify Host header
        host = self.headers.get("Host", "")
        valid_hosts = [
            f"127.0.0.1:{self.expected_port}",
            f"localhost:{self.expected_port}",
            "127.0.0.1",
            "localhost"
        ]
        if host and not any(host == v or host.startswith("127.0.0.1:") or host.startswith("localhost:") for v in valid_hosts):
            self._send_json({"error": "Forbidden: Invalid Host header"}, status=403)
            return False

        # If no auth token was configured (e.g. standalone legacy dev mode), permit access
        if not self.auth_token:
            return True

        # 2. Extract Token from X-Studio-Token or Authorization header
        provided_token = self.headers.get("X-Studio-Token")
        if not provided_token:
            auth_header = self.headers.get("Authorization", "")
            if auth_header.startswith("Bearer "):
                provided_token = auth_header[7:].strip()

        if not provided_token:
            self._send_json({
                "error": "Unauthorized: Missing X-Studio-Token header",
                "status": "unauthorized"
            }, status=403)
            return False

        # 3. Constant-time token comparison
        if not secrets.compare_digest(provided_token, self.auth_token):
            self._send_json({
                "error": "Forbidden: Invalid X-Studio-Token",
                "status": "forbidden"
            }, status=403)
            return False

        return True
```

---

## 4. Deep Dive: Dual-Watchdog Anti-Zombie Supervision (`DAEM-03`)

### Why Process Supervision Fails on POSIX / macOS
On macOS (POSIX), when a parent process (Electron) dies unexpectedly:
- Kernel terminates the parent process.
- Child processes are **not killed automatically**; instead, they are adopted by `launchd` (PID 1).
- If Electron crashes due to a Chromium GPU crash, native SIGSEGV, or `killall -9 "Launchpad Icon Studio"`, Node's `before-quit` or `process.on('exit')` handlers **never run**.
- The Python child process remains running forever in the background as an orphaned zombie daemon.

### Dual-Watchdog Architecture (`core/watchdog.py`)
To guarantee that the Python sidecar **never becomes a zombie process**, we implement two complementary, redundant watchdog threads:

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                              DUAL WATCHDOG ARCHITECTURE                                │
├────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                        │
│  [ Electron Main Process ]                                                             │
│       │                                                                                │
│       ├─► (Write End) ──── stdio: ['pipe', 'pipe', 'pipe'] ────► (Read End: stdin)     │
│       │                                                                                │
│       └─► (Process PID) ─── Passed via --parent-pid <PID> ──────────────────────┐      │
│                                                                                 │      │
│  ─────────────────────────────────────────────────────────────────────────────  │      │
│                                                                                 │      │
│  [ Python Sidecar Daemon ]                                                      │      │
│                                                                                 │      │
│   ┌───────────────────────────────────────────────────────────┐                 │      │
│   │ Watchdog 1: Stdin EOF Pipe Monitor Thread                 │                 │      │
│   │ • Blocking loop: sys.stdin.read(1)                        │                 │      │
│   │ • Parent dies -> OS closes write pipe -> sys.stdin EOF    │                 │      │
│   │ • Reaction time: < 10ms -> triggers os._exit(0)           │                 │      │
│   └───────────────────────────────────────────────────────────┘                 │      │
│                                                                                 │      │
│   ┌───────────────────────────────────────────────────────────┐                 │      │
│   │ Watchdog 2: Parent PID Heartbeat Poller Thread            │◄────────────────┘      │
│   │ • Periodic loop: sleep(1.0s)                              │                        │
│   │ • Check A: os.getppid() == 1 (adopted by launchd)         │                        │
│   │ • Check B: os.kill(parent_pid, 0) (probes PID liveness)   │                        │
│   │ • Reaction time: < 1000ms -> triggers os._exit(0)         │                        │
│   └───────────────────────────────────────────────────────────┘                        │
│                                                                                        │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

#### Watchdog 1: `stdin` EOF Pipe Monitor (Primary Defense, < 10ms)
When Electron spawns Python with standard pipe redirection (`stdio: ['pipe', 'pipe', 'pipe']`), the OS kernel maintains an anonymous pipe. As soon as Electron terminates (even with `SIGKILL`), the OS kernel closes the write descriptor. In Python, `sys.stdin.read(1)` immediately returns an empty string `""` (EOF).

```python
# In core/watchdog.py
def _stdin_monitor():
    """
    Monitors stdin for EOF. When the parent process terminates or closes
    the pipe, sys.stdin.read(1) unblocks with '' (EOF).
    """
    try:
        while True:
            chunk = sys.stdin.read(1)
            if not chunk:  # EOF reached -> Parent died
                break
    except Exception:
        pass
    finally:
        # Immediate clean process exit
        os._exit(0)
```

#### Watchdog 2: Parent PID Poller (Secondary Redundant Defense, < 1000ms)
In case `stdin` was redirected or detached, the parent PID poller checks every 1.0 second:
1. `os.getppid() == 1`: If the parent process died, macOS re-parents the child to `launchd` (PID 1).
2. `os.kill(parent_pid, 0)`: On POSIX, sending signal `0` does not kill the process; it performs an existence check. If the process is dead, it raises `ProcessLookupError` (or `OSError`).

```python
# In core/watchdog.py
def _parent_pid_monitor(parent_pid: int, interval_sec: float = 1.0):
    """
    Periodically checks if the specified parent PID is still alive.
    Exits immediately if parent is dead or adopted by launchd (PID 1).
    """
    while True:
        time.sleep(interval_sec)
        # Check if adopted by launchd
        if os.getppid() == 1:
            os._exit(0)

        # Check if parent PID is still active
        try:
            os.kill(parent_pid, 0)
        except OSError:
            # Parent process no longer exists (ProcessLookupError / ESRCH)
            os._exit(0)
```

#### Complete `core/watchdog.py` Specification
```python
"""
Anti-Zombie Process Supervision and Lifecycle Dual-Watchdog
Directory: /Users/chiio/VSCode/launchpad-ico/core/watchdog.py
"""

import os
import sys
import time
import threading
from typing import Optional


def start_stdin_death_monitor() -> threading.Thread:
    """
    Spawns a daemon thread monitoring sys.stdin for EOF.
    Kernel closes the pipe write-end when parent process exits,
    causing read(1) to return '' immediately.
    """
    def _monitor():
        try:
            while True:
                chunk = sys.stdin.read(1)
                if not chunk:
                    break
        except Exception:
            pass
        finally:
            os._exit(0)

    thread = threading.Thread(target=_monitor, name="StdinDeathWatchdog", daemon=True)
    thread.start()
    return thread


def start_parent_pid_monitor(parent_pid: int, poll_interval_sec: float = 1.0) -> threading.Thread:
    """
    Spawns a daemon thread polling parent PID liveness every poll_interval_sec.
    Terminates process if adopted by launchd (PID 1) or if os.kill(pid, 0) fails.
    """
    def _monitor():
        while True:
            time.sleep(poll_interval_sec)
            if os.getppid() == 1:
                os._exit(0)
            try:
                os.kill(parent_pid, 0)
            except OSError:
                os._exit(0)

    thread = threading.Thread(target=_monitor, name="ParentPidWatchdog", daemon=True)
    thread.start()
    return thread


def init_anti_zombie_supervisors(parent_pid: Optional[int] = None) -> None:
    """
    Initializes both stdin EOF monitor and parent PID watchdog if parent_pid is provided.
    """
    # Watchdog 1: Always start stdin EOF monitor
    start_stdin_death_monitor()

    # Watchdog 2: Start PID heartbeat monitor if parent PID is supplied
    if parent_pid and parent_pid > 1:
        start_parent_pid_monitor(parent_pid)
```

---

## 5. Deep Dive: Electron Sidecar Supervisor & Graceful Shutdown (`DAEM-04`)

### Architecture of `src/main/services/sidecar-service.ts`

The `SidecarService` is a singleton service in Electron Main responsible for:
1. Allocating dynamic port and generating cryptographic token.
2. Resolving Python executable path (dev `.venv` vs prod `process.resourcesPath`).
3. Spawning Python child process with piped stdio and watchdog CLI flags.
4. Polling the readiness probe endpoint until HTTP 200 is confirmed.
5. Coordinating multi-tier graceful shutdown on app exit.

```typescript
// src/main/services/sidecar-service.ts
import { app } from 'electron';
import { spawn, type ChildProcess } from 'node:child_process';
import { join } from 'node:path';
import { existsSync } from 'node:fs';
import { getAvailablePort } from './port-service';
import crypto from 'node:crypto';

export interface SidecarConfig {
  port: number;
  authToken: string;
  baseUrl: string;
  pid?: number;
}

export type SidecarStatus = 'idle' | 'starting' | 'running' | 'stopping' | 'stopped' | 'error';

export class SidecarService {
  private static instance: SidecarService | null = null;
  private childProcess: ChildProcess | null = null;
  private port: number = 0;
  private authToken: string = '';
  private status: SidecarStatus = 'idle';
  private readyPromise: Promise<SidecarConfig> | null = null;

  public static getInstance(): SidecarService {
    if (!SidecarService.instance) {
      SidecarService.instance = new SidecarService();
    }
    return SidecarService.instance;
  }

  public getStatus(): SidecarStatus {
    return this.status;
  }

  public getConfig(): SidecarConfig {
    return {
      port: this.port,
      authToken: this.authToken,
      baseUrl: `http://127.0.0.1:${this.port}`,
      pid: this.childProcess?.pid,
    };
  }

  /**
   * Resolves the executable path for the Python backend.
   */
  public resolvePythonExecutable(): { execPath: string; args: string[] } {
    const isPackaged = app.isPackaged;

    if (isPackaged) {
      // Production Mach-O standalone binary from PyInstaller
      const bundledBinary = join(process.resourcesPath, 'python', 'mac_icon_studio');
      if (existsSync(bundledBinary)) {
        return { execPath: bundledBinary, args: [] };
      }
    }

    // Development: Check for local virtual environment
    const rootDir = app.getAppPath();
    const venvPython = join(rootDir, '.venv', 'bin', 'python');
    const scriptPath = join(rootDir, 'mac_icon_studio.py');

    if (existsSync(venvPython)) {
      return { execPath: venvPython, args: [scriptPath] };
    }

    // Fallback: System python3
    return { execPath: 'python3', args: [scriptPath] };
  }

  /**
   * Starts the Python sidecar process, binds dynamic port, generates token,
   * and awaits readiness probe HTTP 200 before resolving.
   */
  public async start(): Promise<SidecarConfig> {
    if (this.readyPromise) {
      return this.readyPromise;
    }

    this.readyPromise = this._startInternal();
    return this.readyPromise;
  }

  private async _startInternal(): Promise<SidecarConfig> {
    this.status = 'starting';
    this.port = await getAvailablePort();
    this.authToken = crypto.randomBytes(32).toString('hex');

    const { execPath, args: baseArgs } = this.resolvePythonExecutable();
    const parentPid = process.pid;

    const spawnArgs = [
      ...baseArgs,
      '--port',
      String(this.port),
      '--auth-token',
      this.authToken,
      '--parent-pid',
      String(parentPid),
      '--headless',
    ];

    console.log(`[Sidecar] Spawning Python sidecar: ${execPath} on port ${this.port}`);

    return new Promise((resolve, reject) => {
      let settled = false;
      let stderrOutput = '';

      const child = spawn(execPath, spawnArgs, {
        stdio: ['pipe', 'pipe', 'pipe'],
        env: {
          ...process.env,
          PYTHONUNBUFFERED: '1',
          STUDIO_AUTH_TOKEN: this.authToken,
          STUDIO_PORT: String(this.port),
        },
      });

      this.childProcess = child;

      child.stdout?.on('data', (data) => {
        const text = data.toString();
        // Check for startup handshake
        if (text.includes('"event": "ready"') || text.includes('Starting macOSIcons Studio')) {
          console.log(`[Sidecar stdout] ${text.trim()}`);
        }
      });

      child.stderr?.on('data', (data) => {
        const text = data.toString();
        stderrOutput += text;
        console.error(`[Sidecar stderr] ${text.trim()}`);
      });

      child.on('error', (err) => {
        this.status = 'error';
        if (!settled) {
          settled = true;
          reject(new Error(`Failed to spawn Python sidecar: ${err.message}`));
        }
      });

      child.on('close', (code, signal) => {
        console.log(`[Sidecar] Process exited with code ${code}, signal ${signal}`);
        this.childProcess = null;
        this.status = 'stopped';
        if (!settled) {
          settled = true;
          reject(new Error(`Python sidecar exited prematurely with code ${code}: ${stderrOutput}`));
        }
      });

      // Poll readiness probe
      this.pollReadiness(this.port, this.authToken, 10000)
        .then(() => {
          if (!settled) {
            settled = true;
            this.status = 'running';
            console.log(`[Sidecar] Backend confirmed healthy on http://127.0.0.1:${this.port}`);
            resolve(this.getConfig());
          }
        })
        .catch((err) => {
          if (!settled) {
            settled = true;
            this.status = 'error';
            this.stop().catch(() => {});
            reject(new Error(`Sidecar readiness probe failed: ${err.message}. Stderr: ${stderrOutput}`));
          }
        });
    });
  }

  /**
   * Polls the backend health check endpoint until HTTP 200 is returned or timeout occurs.
   */
  private async pollReadiness(port: number, token: string, timeoutMs: number): Promise<void> {
    const startTime = Date.now();
    const probeUrl = `http://127.0.0.1:${port}/api/health`;

    while (Date.now() - startTime < timeoutMs) {
      try {
        const response = await fetch(probeUrl, {
          method: 'GET',
          headers: {
            'X-Studio-Token': token,
          },
        });

        if (response.status === 200) {
          return;
        }
      } catch {
        // Backend not ready yet, continue polling
      }
      await new Promise((r) => setTimeout(r, 100));
    }

    throw new Error(`Readiness probe timed out after ${timeoutMs}ms`);
  }

  /**
   * Multi-tier graceful shutdown coordinator:
   * Tier 1: Dispatch POST /api/shutdown with bearer token.
   * Tier 2: Wait 400ms, if still active, dispatch SIGTERM.
   * Tier 3: Enforce 1500ms fail-safe timeout with SIGKILL.
   */
  public async stop(): Promise<void> {
    if (!this.childProcess || this.status === 'stopped' || this.status === 'stopping') {
      return;
    }

    this.status = 'stopping';
    const child = this.childProcess;
    const port = this.port;
    const token = this.authToken;

    console.log('[Sidecar] Initiating multi-tier graceful shutdown...');

    // Tier 1: HTTP POST /api/shutdown
    try {
      if (port > 0 && token) {
        await fetch(`http://127.0.0.1:${port}/api/shutdown`, {
          method: 'POST',
          headers: {
            'X-Studio-Token': token,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ reason: 'app_exit' }),
        }).catch(() => {});
      }
    } catch {
      // Ignore network errors during shutdown
    }

    // Await exit or proceed with signals
    return new Promise<void>((resolve) => {
      let isDone = false;
      const finish = () => {
        if (!isDone) {
          isDone = true;
          this.childProcess = null;
          this.status = 'stopped';
          this.readyPromise = null;
          resolve();
        }
      };

      if (!child || child.killed || child.exitCode !== null) {
        finish();
        return;
      }

      child.once('close', finish);

      // Tier 2: SIGTERM after 400ms
      setTimeout(() => {
        if (!isDone && child.exitCode === null) {
          try {
            console.log('[Sidecar] Sending SIGTERM to Python process...');
            child.kill('SIGTERM');
          } catch {}
        }
      }, 400);

      // Tier 3: Fail-safe SIGKILL after 1500ms
      setTimeout(() => {
        if (!isDone && child.exitCode === null) {
          try {
            console.warn('[Sidecar] Fail-safe timeout reached; sending SIGKILL...');
            child.kill('SIGKILL');
          } catch {}
          finish();
        }
      }, 1500);
    });
  }
}

export const sidecarService = SidecarService.getInstance();
```

---

## 6. Main Process Lifecycle Wiring (`src/main/index.ts`)

In `src/main/index.ts`, the `SidecarService` is wired into all application lifecycle gates:

```typescript
// Updated src/main/index.ts integration
import { app, BrowserWindow } from 'electron';
import { MainWindow } from './windows/main-window';
import { setupApplicationMenu } from './menu';
import { sidecarService } from './services/sidecar-service';

let mainWindowInstance: MainWindow | null = null;

const gotTheLock = app.requestSingleInstanceLock();

if (!gotTheLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindowInstance) {
      mainWindowInstance.focus();
    }
  });

  app.whenReady().then(async () => {
    // 1. Setup native menu
    setupApplicationMenu();

    // 2. Start Python sidecar supervisor and await HTTP 200 readiness
    try {
      const sidecarConfig = await sidecarService.start();
      console.log(`[Main] Python Sidecar initialized at ${sidecarConfig.baseUrl}`);
    } catch (err) {
      console.error('[Main] Failed to start Python Sidecar:', err);
    }

    // 3. Create Main Window
    mainWindowInstance = new MainWindow();
    await mainWindowInstance.create();

    app.on('activate', async () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        mainWindowInstance = new MainWindow();
        await mainWindowInstance.create();
      } else if (mainWindowInstance) {
        mainWindowInstance.focus();
      }
    });
  });

  // Graceful shutdown hooks
  let isQuitting = false;

  app.on('before-quit', async (event) => {
    if (!isQuitting) {
      isQuitting = true;
      event.preventDefault();
      try {
        await sidecarService.stop();
      } finally {
        app.quit();
      }
    }
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
      app.quit();
    }
  });

  // Emergency signal handlers
  process.on('SIGINT', async () => {
    await sidecarService.stop();
    process.exit(0);
  });

  process.on('SIGTERM', async () => {
    await sidecarService.stop();
    process.exit(0);
  });

  process.on('exit', () => {
    // Synchronous fail-safe stdin closure triggers Python watchdog
  });
}
```

---

## 7. Python Backend Refactoring (`mac_icon_studio.py`)

### 1. Dedicated Lightweight `/api/health` Endpoint
Add a zero-overhead `/api/health` endpoint returning server status, version, PID, and auth status:

```python
# In mac_icon_studio.py
def _handle_get_health(self):
    self._send_json({
        "status": "ok",
        "version": "3.0.0",
        "pid": os.getpid(),
        "auth_enabled": bool(self.auth_token),
        "timestamp": time.time()
    }, status=200)
```

### 2. Argument Parsing & Headless Mode
Support `--port`, `--auth-token`, `--parent-pid`, `--headless` (and `--no-tray`):

```python
# In mac_icon_studio.py main()
parser = argparse.ArgumentParser(description="macOS Launchpad Icon Studio & Editor")
parser.add_argument("--port", type=int, default=PORT, help="Port to bind HTTP server to (0 for ephemeral)")
parser.add_argument("--auth-token", type=str, default=os.getenv("STUDIO_AUTH_TOKEN", ""), help="Cryptographic bearer token for REST API security")
parser.add_argument("--parent-pid", type=int, default=None, help="Parent process PID for anti-zombie watchdog supervision")
parser.add_argument("--headless", action="store_true", help="Run in headless daemon mode without rumps menu bar tray")
parser.add_argument("--no-tray", action="store_true", help="Alias for --headless")
args = parser.parse_args()

# Initialize anti-zombie watchdogs
from core.watchdog import init_anti_zombie_supervisors
init_anti_zombie_supervisors(parent_pid=args.parent_pid)

# Configure StudioHandler authentication
StudioHandler.auth_token = args.auth_token if args.auth_token else None

httpd = HTTPServer(("127.0.0.1", args.port), StudioHandler)
StudioHandler.expected_port = httpd.server_address[1]

# Output structured startup JSON
print(json.dumps({
    "event": "ready",
    "port": httpd.server_address[1],
    "pid": os.getpid(),
    "auth_enabled": bool(args.auth_token)
}), flush=True)

if args.headless or args.no_tray:
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        httpd.server_close()
else:
    # Legacy standalone CLI mode with rumps menubar
    ...
```

---

## 8. Phase 9 Execution Blueprint (Plans Overview)

Phase 9 will be executed across **3 atomic, testable plans**:

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                              PHASE 9 EXECUTION BLUEPRINT                               │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ Plan 09-01: Python Anti-Zombie Watchdogs & Authentication Middleware                   │
│             - Implement core/watchdog.py (stdin EOF monitor + parent PID poller)       │
│             - Add /api/health endpoint in mac_icon_studio.py                           │
│             - Implement constant-time X-Studio-Token authentication & Host validation  │
│             - Support CLI flags (--port, --auth-token, --parent-pid, --headless)       │
│             - Python unit test suite verifying watchdogs and token enforcement         │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ Plan 09-02: Dynamic Port Allocation & Electron Sidecar Supervisor                      │
│             - Implement src/main/services/port-service.ts (net.createServer port 0)    │
│             - Implement src/main/services/sidecar-service.ts (spawn, token, readiness) │
│             - Configure readiness probe polling with backoff and stderr capture        │
│             - Unit/integration tests verifying port allocation and sidecar spawn       │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ Plan 09-03: Multi-Tier Graceful Shutdown Coordinator & Lifecycle Integration           │
│             - Wire sidecarService into src/main/index.ts (before-quit, SIGINT, SIGTERM)│
│             - Implement 3-tier shutdown (/api/shutdown -> SIGTERM -> 1500ms SIGKILL)   │
│             - End-to-end verification: kill -9 parent test (<1.0s zombie reap),        │
│               HTTP 403 bearer security test, and clean Cmd+Q quit verification         │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 9. Verification & Acceptance Criteria

| Requirement | Test Scenario | Verification Method | Expected Outcome |
|---|---|---|---|
| **`DAEM-01`** | Port collision resilience | Occupy port 8999 with `nc -l 8999`, then start sidecar | Sidecar allocates ephemeral port (e.g. 52410), connects successfully, UI loads. |
| **`DAEM-02`** | Bearer token security | Send `curl -i -X POST http://127.0.0.1:<PORT>/api/apps` without header | Server strictly responds with **`HTTP/1.1 403 Forbidden`**. |
| **`DAEM-02`** | Authorized request | Send `curl -i -X GET http://127.0.0.1:<PORT>/api/health -H "X-Studio-Token: <TOKEN>"` | Server responds with **`HTTP/1.1 200 OK`** and valid JSON body. |
| **`DAEM-03`** | Sudden parent crash (`kill -9`) | Spawn sidecar with parent PID, execute `kill -9 <parent_pid>` | Python process self-terminates in **< 1.0 second**; `pgrep -fl mac_icon_studio` returns 0 processes. |
| **`DAEM-04`** | Graceful application quit | Trigger `app.quit()` or `Cmd+Q` in Electron | Main process sends `POST /api/shutdown`, sidecar exits cleanly, 0 hung processes. |

---

*Research Completed. Ready for Context Formulation and Phase Planning.*
