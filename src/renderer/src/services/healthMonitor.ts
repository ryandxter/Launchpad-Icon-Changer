import { setBackendStatus } from '@/stores/uiStore';
import { fetchAppsApi } from '@/api/appsApi';
import { $apps, setApps } from '@/stores/appStore';

let healthTimer: ReturnType<typeof setInterval> | null = null;
let isChecking = false;

/**
 * Performs a single health check against the Python backend.
 */
export async function checkBackendHealth(): Promise<boolean> {
  if (isChecking) return false;
  isChecking = true;
  try {
    const apps = await fetchAppsApi();
    const isOk = Array.isArray(apps);
    setBackendStatus(isOk, 8999);
    if (isOk && $apps.get().length === 0 && apps.length > 0) {
      setApps(apps);
    }
    return isOk;
  } catch {
    setBackendStatus(false, 8999);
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
