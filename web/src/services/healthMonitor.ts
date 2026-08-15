import { setBackendStatus } from '@/stores/uiStore';
import { request, getSidecarConnection } from '@/api/client';
import { $apps, loadApps } from '@/stores/appStore';

let healthTimer: ReturnType<typeof setInterval> | null = null;
let isChecking = false;

/**
 * Performs a single lightweight health check against the Python backend.
 */
export async function checkBackendHealth(): Promise<boolean> {
  if (isChecking) return false;
  isChecking = true;
  let port = 8999;
  try {
    const connection = await getSidecarConnection();
    if (connection.url) {
      try {
        const parsed = new URL(connection.url);
        port = parseInt(parsed.port, 10) || 8999;
      } catch {
        const m = connection.url.match(/:(\d+)/);
        if (m) port = parseInt(m[1], 10);
      }
    }

    const health = await request<{ status?: string }>('/api/health', { timeoutMs: 3000 });
    const isOk = health?.status === 'ok';
    setBackendStatus(isOk, port);

    if (isOk && $apps.get().length === 0) {
      loadApps().catch(() => {});
    }
    return isOk;
  } catch {
    setBackendStatus(false, port);
    return false;
  } finally {
    isChecking = false;
  }
}

/**
 * Starts periodic background health checks for live Island Navbar connection status.
 */
export function startHealthMonitoring(intervalMs: number = 3000): void {
  stopHealthMonitoring();
  // Initial check
  checkBackendHealth();
  healthTimer = setInterval(() => {
    checkBackendHealth();
  }, intervalMs);
}

/**
 * Stops background health polling.
 */
export function stopHealthMonitoring(): void {
  if (healthTimer !== null) {
    clearInterval(healthTimer);
    healthTimer = null;
  }
}
