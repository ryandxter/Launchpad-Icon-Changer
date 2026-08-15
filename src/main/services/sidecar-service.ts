import { ChildProcess, spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { join } from 'node:path';
import { app } from 'electron';
import { getAvailablePort } from './port-service';

export interface SidecarInfo {
  port: number;
  token: string;
  url: string;
  pid: number | undefined;
}

export class SidecarService {
  private static instance: SidecarService | null = null;
  private process: ChildProcess | null = null;
  private info: SidecarInfo | null = null;
  private isShuttingDown = false;

  private constructor() {}

  public static getInstance(): SidecarService {
    if (!SidecarService.instance) {
      SidecarService.instance = new SidecarService();
    }
    return SidecarService.instance;
  }

  public getSidecarInfo(): SidecarInfo | null {
    return this.info;
  }

  /**
   * Starts the Python sidecar backend on an ephemeral port with a secure bearer token.
   */
  public async start(): Promise<SidecarInfo> {
    if (this.info && this.process && !this.process.killed) {
      return this.info;
    }

    const port = await getAvailablePort(0);
    const token = randomBytes(32).toString('hex');
    const parentPid = process.pid;

    const isPackaged = app.isPackaged;
    let executable: string;
    let args: string[];

    if (isPackaged) {
      executable = join(process.resourcesPath, 'python/darwin/mac_icon_studio');
      args = [
        '--port',
        port.toString(),
        '--auth-token',
        token,
        '--parent-pid',
        parentPid.toString(),
        '--headless'
      ];
    } else {
      executable = 'python3';
      const scriptPath = join(app.getAppPath(), 'mac_icon_studio.py');
      args = [
        scriptPath,
        '--port',
        port.toString(),
        '--auth-token',
        token,
        '--parent-pid',
        parentPid.toString(),
        '--headless'
      ];
    }

    console.log(`[Sidecar] Spawning backend daemon: ${executable} on port ${port}...`);

    this.process = spawn(executable, args, {
      stdio: ['pipe', 'pipe', 'pipe'],
      env: {
        ...process.env,
        STUDIO_AUTH_TOKEN: token,
        PYTHONUNBUFFERED: '1'
      }
    });

    this.process.stdout?.on('data', (data: Buffer) => {
      const line = data.toString().trim();
      console.log(`[Python Sidecar] ${line}`);
    });

    this.process.stderr?.on('data', (data: Buffer) => {
      console.error(`[Python Sidecar ERR] ${data.toString().trim()}`);
    });

    this.process.on('exit', (code, signal) => {
      console.log(`[Sidecar] Python process exited with code ${code}, signal ${signal}`);
      this.process = null;
      this.info = null;
    });

    this.info = {
      port,
      token,
      url: `http://127.0.0.1:${port}`,
      pid: this.process.pid
    };

    // Await readiness probe
    await this.waitForReady(this.info, 10000);

    return this.info;
  }

  /**
   * Polls /api/health until HTTP 200 is confirmed.
   */
  private async waitForReady(info: SidecarInfo, timeoutMs = 10000): Promise<void> {
    const startTime = Date.now();
    const healthUrl = `${info.url}/api/health`;

    while (Date.now() - startTime < timeoutMs) {
      try {
        const response = await fetch(healthUrl, {
          headers: {
            'X-Studio-Token': info.token
          }
        });

        if (response.ok) {
          const body = (await response.json()) as { status?: string };
          if (body.status === 'ok') {
            console.log(`[Sidecar] Backend verified ready at ${info.url}`);
            return;
          }
        }
      } catch {
        // Backend not ready yet, wait and retry
      }

      await new Promise((resolve) => setTimeout(resolve, 200));
    }

    throw new Error(`Sidecar readiness probe timed out after ${timeoutMs}ms at ${healthUrl}`);
  }

  /**
   * Multi-tier graceful shutdown coordinator:
   * 1. Dispatch POST /api/shutdown with bearer token
   * 2. Send POSIX SIGTERM
   * 3. Fallback to SIGKILL on 1500ms timeout
   */
  public async shutdown(): Promise<void> {
    if (this.isShuttingDown || !this.process || this.process.killed) {
      return;
    }

    this.isShuttingDown = true;
    const proc = this.process;
    const info = this.info;

    console.log('[Sidecar] Initiating graceful shutdown of Python daemon...');

    // Tier 1: Attempt HTTP shutdown trigger
    if (info) {
      try {
        await fetch(`${info.url}/api/shutdown`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Studio-Token': info.token
          },
          body: JSON.stringify({ reason: 'app_exit' }),
          signal: AbortSignal.timeout(600)
        });
      } catch {
        // Process may have already begun shutting down
      }
    }

    // Tier 2: POSIX SIGTERM
    try {
      if (proc && !proc.killed) {
        proc.kill('SIGTERM');
      }
    } catch {
      // Process already terminated
    }

    // Tier 3: 1500ms fail-safe SIGKILL
    await new Promise<void>((resolve) => {
      const timer = setTimeout(() => {
        try {
          if (proc && !proc.killed) {
            console.warn('[Sidecar] Graceful shutdown timeout exceeded. Enforcing SIGKILL...');
            proc.kill('SIGKILL');
          }
        } catch {
          // Ignored
        }
        resolve();
      }, 1500);

      proc.once('exit', () => {
        clearTimeout(timer);
        resolve();
      });
    });

    this.process = null;
    this.info = null;
    this.isShuttingDown = false;
    console.log('[Sidecar] Python daemon shutdown complete.');
  }
}
